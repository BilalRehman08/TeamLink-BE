import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';

@ApiTags('Health')
@Controller('health')
@SkipThrottle()
export class HealthController {
   constructor(
      private health: HealthCheckService,
      private db: TypeOrmHealthIndicator,
   ) { }

   @Get()
   @HealthCheck()
   check() {
      return this.health.check([
         () => this.db.pingCheck('database'),
      ]);
   }
}