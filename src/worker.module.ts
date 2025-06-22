
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WinstonModule } from 'nest-winston';
import configuration from './config/configuration';
import { loggerConfig } from './config/logger.config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DiscoveryModule } from '@nestjs/core';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
   imports: [
      ConfigModule.forRoot({
         isGlobal: true,
         load: [configuration],
      }),
      TypeOrmModule.forRootAsync({
         imports: [ConfigModule],
         useFactory: (configService: ConfigService) => ({
            type: 'postgres',
            url: configService.get('DATABASE_URL'),
            entities: [__dirname + '/**/*.entity{.ts,.js}'],
            synchronize: false,
            ssl: {
               rejectUnauthorized: false,
            },
            logging: ['error']
         }),
         inject: [ConfigService],
      }),
      TypeOrmModule.forFeature([]),
      BullModule.forRoot({
         redis: {
            host: 'localhost',
            port: 6379,
         },
         defaultJobOptions: {
            removeOnComplete: true,
            removeOnFail: true,
         },
      }),
      BullModule.registerQueue(
         { name: 'asset-generation' },
         { name: 'retouch-jobs' },
      ),
      DiscoveryModule,
      WinstonModule.forRoot(loggerConfig),
      ThrottlerModule.forRoot([{
         ttl: 60,
         limit: 10,
      }]),
      ScheduleModule.forRoot(),
   ],
   providers: [],
})
export class WorkerModule { }
