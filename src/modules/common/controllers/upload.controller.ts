import {
   Controller,
   Post,
   Delete,
   Get,
   Param,
   Query,
   UseInterceptors,
   UploadedFile,
   BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiResponse } from '@nestjs/swagger';
import { S3Service, UploadResult, FileInfo } from '../services/s3.service';

@ApiTags('upload')
@Controller('upload')
export class UploadController {
   constructor(private readonly s3Service: S3Service) { }

   @Post('file')
   @ApiOperation({ summary: 'Upload a file to S3' })
   @ApiConsumes('multipart/form-data')
   @ApiResponse({ status: 201, description: 'File uploaded successfully' })
   @UseInterceptors(FileInterceptor('file'))
   async uploadFile(
      @UploadedFile() file: Express.Multer.File,
      @Query('folder') folder?: string,
   ): Promise<UploadResult> {
      if (!file) {
         throw new BadRequestException('No file provided');
      }

      const timestamp = Date.now();
      const key = folder
         ? `${folder}/${timestamp}-${file.originalname}`
         : `${timestamp}-${file.originalname}`;

      return this.s3Service.uploadFile(
         file.buffer,
         key,
         file.mimetype,
         {
            originalName: file.originalname,
            uploadedAt: new Date().toISOString(),
         },
      );
   }

   @Get('presigned-upload')
   @ApiOperation({ summary: 'Get presigned URL for file upload' })
   @ApiResponse({ status: 200, description: 'Presigned URL generated' })
   async getPresignedUploadUrl(
      @Query('key') key: string,
      @Query('contentType') contentType?: string,
   ): Promise<{ uploadUrl: string }> {
      if (!key) {
         throw new BadRequestException('Key is required');
      }

      const uploadUrl = await this.s3Service.getPresignedUploadUrl(key, contentType);
      return { uploadUrl };
   }

   @Get('presigned-download/:key')
   @ApiOperation({ summary: 'Get presigned URL for file download' })
   @ApiResponse({ status: 200, description: 'Presigned URL generated' })
   async getPresignedDownloadUrl(
      @Param('key') key: string,
   ): Promise<{ downloadUrl: string }> {
      const downloadUrl = await this.s3Service.getPresignedDownloadUrl(key);
      return { downloadUrl };
   }

   @Delete(':key')
   @ApiOperation({ summary: 'Delete a file from S3' })
   @ApiResponse({ status: 200, description: 'File deleted successfully' })
   async deleteFile(@Param('key') key: string): Promise<{ message: string }> {
      await this.s3Service.deleteFile(key);
      return { message: 'File deleted successfully' };
   }

   @Get('files')
   @ApiOperation({ summary: 'List files in S3' })
   @ApiResponse({ status: 200, description: 'Files listed successfully' })
   async listFiles(
      @Query('prefix') prefix?: string,
      @Query('maxKeys') maxKeys?: number,
   ): Promise<FileInfo[]> {
      return this.s3Service.listFiles(prefix, maxKeys);
   }

   @Get('metadata/:key')
   @ApiOperation({ summary: 'Get file metadata' })
   @ApiResponse({ status: 200, description: 'File metadata retrieved' })
   async getFileMetadata(@Param('key') key: string): Promise<any> {
      return this.s3Service.getFileMetadata(key);
   }

   @Get('cloudfront-url/:key')
   @ApiOperation({ summary: 'Get CloudFront URL for a file' })
   @ApiResponse({ status: 200, description: 'CloudFront URL generated' })
   async getCloudFrontUrl(@Param('key') key: string): Promise<{ cloudFrontUrl: string }> {
      const cloudFrontUrl = this.s3Service.generateCloudFrontUrl(key);
      return { cloudFrontUrl };
   }
} 