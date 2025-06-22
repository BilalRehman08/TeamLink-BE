import { Module } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { S3Service } from './services/s3.service';
import { UploadController } from './controllers/upload.controller';

@Module({
   controllers: [UploadController],
   providers: [EmailService, S3Service],
   exports: [EmailService, S3Service],
})
export class CommonModule { } 