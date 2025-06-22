import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
   S3Client,
   PutObjectCommand,
   DeleteObjectCommand,
   GetObjectCommand,
   ListObjectsV2Command,
   HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export interface UploadResult {
   key: string;
   url: string;
   cloudFrontUrl?: string;
}

export interface FileInfo {
   key: string;
   size: number;
   lastModified: Date;
   etag: string;
}

@Injectable()
export class S3Service {
   private readonly logger = new Logger(S3Service.name);
   private readonly s3Client: S3Client;
   private readonly bucketName: string;
   private readonly cloudFrontDomain: string;

   constructor(private configService: ConfigService) {
      this.s3Client = new S3Client({
         region: this.configService.get<string>('AWS_REGION'),
         credentials: {
            accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
            secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
         },
      });

      this.bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
      this.cloudFrontDomain = this.configService.get<string>('AWS_CLOUDFRONT_DOMAIN');
   }

   async uploadFile(
      file: Buffer,
      key: string,
      contentType?: string,
      metadata?: Record<string, string>
   ): Promise<UploadResult> {
      try {
         const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: file,
            ContentType: contentType,
            Metadata: metadata,
         });

         await this.s3Client.send(command);

         const url = `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${key}`;
         const cloudFrontUrl = this.cloudFrontDomain ? `https://${this.cloudFrontDomain}/${key}` : undefined;

         this.logger.log(`File uploaded successfully: ${key}`);

         return {
            key,
            url,
            cloudFrontUrl,
         };
      } catch (error) {
         this.logger.error(`Failed to upload file: ${key}`, error);
         throw new Error(`Failed to upload file: ${error.message}`);
      }
   }

   async deleteFile(key: string): Promise<void> {
      try {
         const command = new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
         });

         await this.s3Client.send(command);
         this.logger.log(`File deleted successfully: ${key}`);
      } catch (error) {
         this.logger.error(`Failed to delete file: ${key}`, error);
         throw new Error(`Failed to delete file: ${error.message}`);
      }
   }

   async getPresignedUploadUrl(
      key: string,
      contentType?: string,
      expiresIn = 3600
   ): Promise<string> {
      try {
         const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            ContentType: contentType,
         });

         const url = await getSignedUrl(this.s3Client, command, { expiresIn });
         this.logger.log(`Generated presigned upload URL for: ${key}`);
         return url;
      } catch (error) {
         this.logger.error(`Failed to generate presigned upload URL: ${key}`, error);
         throw new Error(`Failed to generate presigned upload URL: ${error.message}`);
      }
   }

   async getPresignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
      try {
         const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
         });

         const url = await getSignedUrl(this.s3Client, command, { expiresIn });
         this.logger.log(`Generated presigned download URL for: ${key}`);
         return url;
      } catch (error) {
         this.logger.error(`Failed to generate presigned download URL: ${key}`, error);
         throw new Error(`Failed to generate presigned download URL: ${error.message}`);
      }
   }

   async listFiles(prefix?: string, maxKeys = 1000): Promise<FileInfo[]> {
      try {
         const command = new ListObjectsV2Command({
            Bucket: this.bucketName,
            Prefix: prefix,
            MaxKeys: maxKeys,
         });

         const response = await this.s3Client.send(command);

         const files: FileInfo[] = response.Contents?.map(object => ({
            key: object.Key,
            size: object.Size,
            lastModified: object.LastModified,
            etag: object.ETag?.replace(/"/g, ''),
         })) || [];

         this.logger.log(`Listed ${files.length} files with prefix: ${prefix || 'none'}`);
         return files;
      } catch (error) {
         this.logger.error(`Failed to list files with prefix: ${prefix}`, error);
         throw new Error(`Failed to list files: ${error.message}`);
      }
   }

   async fileExists(key: string): Promise<boolean> {
      try {
         const command = new HeadObjectCommand({
            Bucket: this.bucketName,
            Key: key,
         });

         await this.s3Client.send(command);
         return true;
      } catch (error) {
         if (error.name === 'NotFound') {
            return false;
         }
         this.logger.error(`Failed to check if file exists: ${key}`, error);
         throw new Error(`Failed to check file existence: ${error.message}`);
      }
   }

   async getFileMetadata(key: string): Promise<any> {
      try {
         const command = new HeadObjectCommand({
            Bucket: this.bucketName,
            Key: key,
         });

         const response = await this.s3Client.send(command);
         return {
            contentType: response.ContentType,
            contentLength: response.ContentLength,
            lastModified: response.LastModified,
            etag: response.ETag?.replace(/"/g, ''),
            metadata: response.Metadata,
         };
      } catch (error) {
         this.logger.error(`Failed to get file metadata: ${key}`, error);
         throw new Error(`Failed to get file metadata: ${error.message}`);
      }
   }

   generateCloudFrontUrl(key: string): string {
      if (!this.cloudFrontDomain) {
         throw new Error('CloudFront domain not configured');
      }
      return `https://${this.cloudFrontDomain}/${key}`;
   }

   generateS3Url(key: string): string {
      return `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${key}`;
   }
} 