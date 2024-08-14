import { Logger } from '@nestjs/common';

export function Log() {
   return function (
      target: any,
      propertyKey: string,
      descriptor: PropertyDescriptor,
   ) {
      const originalMethod = descriptor.value;
      const className = target.constructor.name;

      descriptor.value = async function (...args: any[]) {
         const logger = new Logger(className);
         logger.log(`Entering ${propertyKey}`);

         try {
            const result = await originalMethod.apply(this, args);
            logger.log(`Exiting ${propertyKey}`);
            return result;
         } catch (error) {
            logger.error(`Error in ${propertyKey}: ${error.message}`);
            throw error;
         }
      };

      return descriptor;
   };
}