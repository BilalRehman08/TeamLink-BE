import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

@ApiTags('health')
@Controller('health')
@SkipThrottle()
export class HealthController {
   constructor(
      private health: HealthCheckService,
      private db: TypeOrmHealthIndicator,
   ) { }

   @Get()
   @HealthCheck()
   @ApiOperation({ summary: 'Check health status of app' })
   @ApiResponse({ status: 200, description: 'Health check passed' })
   @ApiResponse({ status: 503, description: 'Health check failed' })
   check() {
      return this.health.check([
         () => this.db.pingCheck('database'),
      ]);
   }
}