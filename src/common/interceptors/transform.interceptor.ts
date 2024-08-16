import {
   Injectable,
   NestInterceptor,
   ExecutionContext,
   CallHandler,
   HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
   success: boolean;
   data: T;
   meta: {
      status: number;
      message: string;
   };
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
   intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
      return next.handle().pipe(
         map(data => {
            const ctx = context.switchToHttp();
            const response = ctx.getResponse();
            const statusCode = response.statusCode;

            return {
               success: true,
               data,
               meta: {
                  status: statusCode,
                  message: this.getStatusMessage(statusCode),
               },
            };
         }),
      );
   }

   private getStatusMessage(status: number): string {
      switch (status) {
         case HttpStatus.OK:
            return 'OK';
         case HttpStatus.CREATED:
            return 'Created';
         case HttpStatus.NO_CONTENT:
            return 'No Content';
         default:
            return 'Success';
      }
   }
}