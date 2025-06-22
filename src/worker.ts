import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { WorkerModule } from './worker.module';

async function bootstrap() {
   const app = await NestFactory.create<NestExpressApplication>(WorkerModule);
   app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

   process.on('SIGTERM', async () => {
      await app.close();
      process.exit(0);
   });

   await app.listen(process.env.WORKER_HTTP_PORT || 4001);
   console.log(`Worker is running on port ${process.env.WORKER_HTTP_PORT || 4001}`);
}

bootstrap(); 