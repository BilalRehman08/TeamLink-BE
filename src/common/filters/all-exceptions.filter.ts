import {
   ExceptionFilter,
   Catch,
   ArgumentsHost,
   HttpException,
   HttpStatus,
   Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
   private readonly logger = new Logger(AllExceptionsFilter.name);

   constructor(private readonly httpAdapterHost: HttpAdapterHost) { }

   catch(exception: unknown, host: ArgumentsHost): void {
      const { httpAdapter } = this.httpAdapterHost;
      const ctx = host.switchToHttp();

      const httpStatus =
         exception instanceof HttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

      const responseBody = {
         data: null,
         meta: {
            status: httpStatus,
            success: false,
            errors: this.getExceptionErrors(exception),
            timestamp: new Date().toISOString(),
            path: httpAdapter.getRequestUrl(ctx.getRequest()),
         },
      };

      this.logger.error(
         `Exception: ${JSON.stringify(responseBody.meta.errors)}`,
         exception instanceof Error ? exception.stack : '',
      );

      httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
   }

   private getExceptionErrors(exception: unknown): string[] {
      if (exception instanceof HttpException) {
         const response = exception.getResponse();
         if (typeof response === 'object' && 'message' in response) {
            if (Array.isArray(response.message)) {
               return response.message;
            }
            return [response.message as string];
         }
         return [exception.message];
      } else if (exception instanceof Error) {
         return [exception.message];
      }
      return ['Internal server error'];
   }
}