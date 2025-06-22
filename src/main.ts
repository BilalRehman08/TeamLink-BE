import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationError, ValidationPipe, BadRequestException, ClassSerializerInterceptor, INestApplication } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { HttpAdapterHost } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as compression from 'compression';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ThrottlerBehindProxyGuard } from './common/guards/throttler-behind-proxy.guard';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { Config } from './common/interfaces/config.interface';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { AuthExceptionFilter } from './common/filters/auth-exception.filter';
import * as express from 'express';

import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import { RequestLoggingInterceptor } from './common/interceptors/request-logging.interceptor';

import * as bodyParser from 'body-parser';

async function bootstrap() {
  const logger = WinstonModule.createLogger({
    transports: [
      new winston.transports.Console({
        level: 'debug',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.ms(),
          winston.format.colorize(),
          winston.format.printf(({ context, level, timestamp, message, ...meta }) => {
            const contextName = typeof context === 'object' ?
              (context.constructor?.name || 'Unknown') :
              context;
            const contextStr = contextName ? `[${contextName}] ` : '';
            const metaStr = Object.keys(meta).length ?
              ` ${JSON.stringify(meta, null, 2)}` :
              '';
            return `${timestamp} ${contextStr}${level}: ${message}${metaStr}`;
          }),
        ),
      }),
    ],
    level: 'debug',
    defaultMeta: {
      service: 'backend-api'
    },
  });

  const app = await NestFactory.create(AppModule, {
    logger: logger,
    bufferLogs: true,
  });

  app.use('/billing/webhook', bodyParser.raw({ type: 'application/json' }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  const configService = app.get<ConfigService<Config, true>>(ConfigService);

  // Security
  setupSecurity(app, configService);

  // Global pipes and interceptors
  setupGlobalPipesAndInterceptors(app);

  // Logging and error handling
  setupLoggingAndErrorHandling(app);

  // Websocket setup
  app.useWebSocketAdapter(new IoAdapter(app));

  // Swagger documentation
  setupSwagger(app);

  app.useLogger(logger);

  app.useGlobalInterceptors(new RequestLoggingInterceptor(app.get(Reflector)));

  const port = configService.get('port');
  await app.listen(port);

  app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)));
}

function setupSecurity(app: INestApplication<any>, configService: ConfigService<Config, true>) {
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "validator.swagger.io"],
        scriptSrc: ["'self'", "https: 'unsafe-inline'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
  }));

  app.use(compression());

  app.enableCors({
    origin: "*",
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.useGlobalGuards(app.get(ThrottlerBehindProxyGuard));
}

function setupGlobalPipesAndInterceptors(app: INestApplication<any>) {
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.useGlobalPipes(new ValidationPipe({
    exceptionFactory: (validationErrors: ValidationError[] = []) => {
      const errors = validationErrors.map(error =>
        Object.values(error.constraints || {}).map(message =>
          `${error.property}: ${message}`
        )
      ).flat();
      return new BadRequestException(errors);
    },
  }));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new TransformInterceptor());
}

function setupLoggingAndErrorHandling(app: INestApplication<any>) {
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  app.useGlobalFilters(
    new AllExceptionsFilter(app.get(HttpAdapterHost)),
    new AuthExceptionFilter()
  );
}

function setupSwagger(app: INestApplication<any>) {
  const options = new DocumentBuilder()
    .setTitle('NestJS Backend API')
    .setDescription('API documentation for the NestJS Backend')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Enter your JWT token',
    })
    .build();

  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}

bootstrap();