import { Module } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { S3Service } from './services/s3.service';
import { RedisService } from './services/redis.service';
import { UploadController } from './controllers/upload.controller';

@Module({
   controllers: [UploadController],
   providers: [EmailService, S3Service, RedisService],
   exports: [EmailService, S3Service, RedisService],
})
export class CommonModule { } 