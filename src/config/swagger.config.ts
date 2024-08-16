import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
   const config = new DocumentBuilder()
      .setTitle('NestJS Boilerplate')
      .setDescription('The NestJS Boilerplate API description')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

   const document = SwaggerModule.createDocument(app, config);

   const globalResponses = [
      { status: 200, description: 'Successful response' },
      { status: 400, description: 'Bad request' },
      { status: 401, description: 'Unauthorized' },
      { status: 403, description: 'Forbidden' },
      { status: 404, description: 'Not found' },
      { status: 500, description: 'Internal server error' },
   ];

   // Add global responses to all endpoints
   Object.values(document.paths).forEach((path: any) => {
      Object.values(path).forEach((method: any) => {
         method.responses = {
            ...method.responses,
            ...Object.fromEntries(
               globalResponses.map(({ status, description }) => [
                  status,
                  { description, schema: { $ref: '#/components/schemas/ApiResponse' } },
               ]),
            ),
         };
      });
   });

   // Add ApiResponse schema
   document.components.schemas.ApiResponse = {
      type: 'object',
      properties: {
         data: {
            type: 'object',
            description: 'Response data',
         },
         meta: {
            type: 'object',
            properties: {
               status: {
                  type: 'number',
                  description: 'HTTP status code',
               },
               message: {
                  type: 'string',
                  description: 'Response message',
               },
            },
         },
      },
   };

   SwaggerModule.setup('api', app, document);
}