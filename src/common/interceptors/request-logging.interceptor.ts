import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
   private readonly logger = new Logger('HTTP');

   constructor(private reflector: Reflector) { }

   intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      const skipLogging = this.reflector.get<boolean>('skipLogging', context.getHandler());
      if (skipLogging) {
         return next.handle();
      }

      const ctx = context.switchToHttp();
      const request = ctx.getRequest<Request>();
      const response = ctx.getResponse<Response>();
      const startTime = Date.now();
      const { method, originalUrl, ip } = request;
      const userAgent = request.get('user-agent') || 'unknown';

      const requestDetails = {
         params: request.params,
         query: request.query,
         body: this.sanitizeBody(request.body),
      };

      return next.handle().pipe(
         tap({
            next: (data) => {
               const endTime = Date.now();
               const responseTime = endTime - startTime;
               const statusCode = response.statusCode;

               this.logger.log(
                  `${method} ${originalUrl} ${statusCode} ${responseTime}ms - ${ip} - ${userAgent}`
               );

               this.logger.log({
                  message: `${method} ${originalUrl} ${statusCode} ${responseTime}ms`,
                  ip,
                  userAgent,
                  request: requestDetails,
                  response: this.sanitizeResponse(data),
               });
            },
            error: (error) => {
               const endTime = Date.now();
               const responseTime = endTime - startTime;
               const statusCode = error.status || 500;

               this.logger.error(
                  `${method} ${originalUrl} ${statusCode} ${responseTime}ms - ${ip} - ${userAgent} - ${error.message}`
               );

               this.logger.error({
                  message: `${method} ${originalUrl} ${statusCode} ${responseTime}ms`,
                  ip,
                  userAgent,
                  request: requestDetails,
                  error: {
                     name: error.name,
                     message: error.message,
                     stack: error.stack,
                  },
               });
            },
         }),
      );
   }

   private sanitizeBody(body: any): any {
      if (!body) return undefined;

      const maxBodySize = 1000;
      const stringified = JSON.stringify(body);
      if (stringified.length > maxBodySize) {
         return {
            _truncated: true,
            preview: stringified.substring(0, maxBodySize) + '...',
            fullSize: stringified.length,
         };
      }

      const sensitiveFields = ['password', 'token', 'secret', 'authorization', 'apiKey'];
      const sanitized = { ...body };

      for (const field of sensitiveFields) {
         if (field in sanitized) {
            sanitized[field] = '***REDACTED***';
         }
      }

      return sanitized;
   }

   private sanitizeResponse(data: any): any {
      if (!data) return undefined;

      try {
         // If data is too large, truncate it
         const maxResponseSize = 1000;
         const stringified = JSON.stringify(data);

         if (stringified.length > maxResponseSize) {
            return {
               _truncated: true,
               preview: stringified.substring(0, maxResponseSize) + '...',
               fullSize: stringified.length,
            };
         }
         return data;
      } catch (error) {
         // Handle circular references and other JSON stringify errors
         return {
            _error: 'Could not serialize response data',
            message: error.message
         };
      }
   }
} 