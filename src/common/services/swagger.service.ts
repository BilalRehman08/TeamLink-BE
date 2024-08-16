import { Injectable } from '@nestjs/common';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { InstanceWrapper } from '@nestjs/core/injector/instance-wrapper';
import { Controller } from '@nestjs/common/interfaces';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_CONTROLLER } from '../decorators/api-controller.decorator';

@Injectable()
export class SwaggerService {
   constructor(
      private readonly discoveryService: DiscoveryService,
      private readonly metadataScanner: MetadataScanner,
      private readonly reflector: Reflector,
   ) { }

   setupSwagger(app: any) {
      const options = new DocumentBuilder()
         .setTitle('NestJS API')
         .setDescription('NestJs Boilerplate API')
         .setVersion('1.0')
         .addBearerAuth()
         .build();

      const document = SwaggerModule.createDocument(app, options);

      this.enhanceSwaggerDocument(document);

      SwaggerModule.setup('api-docs', app, document);
   }

   private enhanceSwaggerDocument(document: any) {
      const controllers = this.discoveryService.getControllers();

      controllers.forEach((wrapper: InstanceWrapper<Controller>) => {
         const { instance, metatype } = wrapper;
         if (!instance || !metatype) return;

         const apiController = this.reflector.get(API_CONTROLLER, metatype);
         if (!apiController) return;

         const controllerPath = Reflect.getMetadata('path', metatype);

         const prototype = Object.getPrototypeOf(instance);
         this.metadataScanner.scanFromPrototype(
            instance,
            prototype,
            (methodKey: string) => {
               const method = prototype[methodKey];
               const route = Reflect.getMetadata('path', method);
               const httpMethod = this.getHttpMethod(method);

               if (route && httpMethod) {
                  const fullPath = `/${controllerPath}/${route}`.replace(/\/+/g, '/');
                  if (!document.paths[fullPath]) {
                     document.paths[fullPath] = {};
                  }
                  if (!document.paths[fullPath][httpMethod]) {
                     document.paths[fullPath][httpMethod] = {
                        summary: `${methodKey}`,
                        description: `${apiController} - ${methodKey}`,
                        responses: {
                           '200': {
                              description: 'Successful response',
                              content: {
                                 'application/json': {
                                    schema: {
                                       type: 'object',
                                    },
                                 },
                              },
                           },
                        },
                     };
                  }
               }
            },
         );
      });
   }

   private getHttpMethod(method: Function): string | undefined {
      const methodMetadata = Reflect.getMetadata('method', method);
      if (typeof methodMetadata === 'string') {
         return methodMetadata.toLowerCase();
      }
      const httpMethods = ['Get', 'Post', 'Put', 'Delete', 'Patch', 'Options', 'Head'];
      for (const httpMethod of httpMethods) {
         if (Reflect.getMetadata(httpMethod, method)) {
            return httpMethod.toLowerCase();
         }
      }
      return undefined;
   }
}