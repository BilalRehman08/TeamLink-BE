import { NestFactory } from '@nestjs/core';
import { ValidationError, ValidationPipe, BadRequestException } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { HttpAdapterHost } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ThrottlerBehindProxyGuard } from './common/guards/throttler-behind-proxy.guard';
import { Config } from './common/interfaces/config.interface';
import * as compression from 'compression';
import helmet from 'helmet';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { convertDocumentationToYaml } from './config/swagger/swagger-doc-generator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get<ConfigService<Config, true>>(ConfigService);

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

  const swaggerDocument = YAML.parse(convertDocumentationToYaml());
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  app.enableCors({
    origin: configService.get('cors.origin', { infer: true }),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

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
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  const httpAdapter = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));

  app.useGlobalGuards(app.get(ThrottlerBehindProxyGuard));

  const port = configService.get('port');
  await app.listen(port);
}
bootstrap();