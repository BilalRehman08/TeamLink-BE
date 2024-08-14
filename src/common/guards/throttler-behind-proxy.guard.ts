import { ThrottlerGuard } from '@nestjs/throttler';
import { Injectable } from '@nestjs/common';
import { ThrottlerModuleOptions, ThrottlerStorage } from '@nestjs/throttler';
import { Reflector } from '@nestjs/core';

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
   constructor(
      options: ThrottlerModuleOptions,
      storageService: ThrottlerStorage,
      reflector: Reflector,
   ) {
      super(options, storageService, reflector);
   }

   protected async getTracker(req: Record<string, any>): Promise<string> {
      return req.ips.length ? req.ips[0] : req.ip; // individualize IP extraction to meet your own needs
   }
}