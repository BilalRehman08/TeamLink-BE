import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
   private readonly logger = new Logger(RedisService.name);
   private readonly redis: Redis;

   constructor(private configService: ConfigService) {
      const redisUrl = this.configService.get<string>('REDIS_URL');
      const redisHost = this.configService.get<string>('REDIS_HOST', 'localhost');
      const redisPort = this.configService.get<number>('REDIS_PORT', 6379);
      const redisPassword = this.configService.get<string>('REDIS_PASSWORD');

      if (redisUrl) {
         this.redis = new Redis(redisUrl);
      } else {
         this.redis = new Redis({
            host: redisHost,
            port: redisPort,
            password: redisPassword,
            maxRetriesPerRequest: 3,
         });
      }

      this.redis.on('connect', () => {
         this.logger.log('Connected to Redis');
      });

      this.redis.on('error', (error) => {
         this.logger.error('Redis connection error:', error);
      });
   }

   async onModuleDestroy() {
      await this.redis.disconnect();
      this.logger.log('Disconnected from Redis');
   }

   async set(key: string, value: string | number | Buffer, ttl?: number): Promise<string> {
      try {
         if (ttl) {
            return await this.redis.setex(key, ttl, value);
         }
         return await this.redis.set(key, value);
      } catch (error) {
         this.logger.error(`Failed to set key ${key}:`, error);
         throw new Error(`Failed to set Redis key: ${error.message}`);
      }
   }

   async get(key: string): Promise<string | null> {
      try {
         return await this.redis.get(key);
      } catch (error) {
         this.logger.error(`Failed to get key ${key}:`, error);
         throw new Error(`Failed to get Redis key: ${error.message}`);
      }
   }

   async del(key: string): Promise<number> {
      try {
         return await this.redis.del(key);
      } catch (error) {
         this.logger.error(`Failed to delete key ${key}:`, error);
         throw new Error(`Failed to delete Redis key: ${error.message}`);
      }
   }

   async exists(key: string): Promise<number> {
      try {
         return await this.redis.exists(key);
      } catch (error) {
         this.logger.error(`Failed to check existence of key ${key}:`, error);
         throw new Error(`Failed to check Redis key existence: ${error.message}`);
      }
   }

   async expire(key: string, seconds: number): Promise<number> {
      try {
         return await this.redis.expire(key, seconds);
      } catch (error) {
         this.logger.error(`Failed to set expiration for key ${key}:`, error);
         throw new Error(`Failed to set Redis key expiration: ${error.message}`);
      }
   }

   async ttl(key: string): Promise<number> {
      try {
         return await this.redis.ttl(key);
      } catch (error) {
         this.logger.error(`Failed to get TTL for key ${key}:`, error);
         throw new Error(`Failed to get Redis key TTL: ${error.message}`);
      }
   }

   async increment(key: string): Promise<number> {
      try {
         return await this.redis.incr(key);
      } catch (error) {
         this.logger.error(`Failed to increment key ${key}:`, error);
         throw new Error(`Failed to increment Redis key: ${error.message}`);
      }
   }

   async decrement(key: string): Promise<number> {
      try {
         return await this.redis.decr(key);
      } catch (error) {
         this.logger.error(`Failed to decrement key ${key}:`, error);
         throw new Error(`Failed to decrement Redis key: ${error.message}`);
      }
   }

   async hset(key: string, field: string, value: string): Promise<number> {
      try {
         return await this.redis.hset(key, field, value);
      } catch (error) {
         this.logger.error(`Failed to set hash field ${field} for key ${key}:`, error);
         throw new Error(`Failed to set Redis hash field: ${error.message}`);
      }
   }

   async hget(key: string, field: string): Promise<string | null> {
      try {
         return await this.redis.hget(key, field);
      } catch (error) {
         this.logger.error(`Failed to get hash field ${field} for key ${key}:`, error);
         throw new Error(`Failed to get Redis hash field: ${error.message}`);
      }
   }

   async hgetall(key: string): Promise<Record<string, string>> {
      try {
         return await this.redis.hgetall(key);
      } catch (error) {
         this.logger.error(`Failed to get all hash fields for key ${key}:`, error);
         throw new Error(`Failed to get Redis hash: ${error.message}`);
      }
   }

   async hdel(key: string, field: string): Promise<number> {
      try {
         return await this.redis.hdel(key, field);
      } catch (error) {
         this.logger.error(`Failed to delete hash field ${field} for key ${key}:`, error);
         throw new Error(`Failed to delete Redis hash field: ${error.message}`);
      }
   }

   async lpush(key: string, ...values: string[]): Promise<number> {
      try {
         return await this.redis.lpush(key, ...values);
      } catch (error) {
         this.logger.error(`Failed to push to list ${key}:`, error);
         throw new Error(`Failed to push to Redis list: ${error.message}`);
      }
   }

   async rpush(key: string, ...values: string[]): Promise<number> {
      try {
         return await this.redis.rpush(key, ...values);
      } catch (error) {
         this.logger.error(`Failed to push to list ${key}:`, error);
         throw new Error(`Failed to push to Redis list: ${error.message}`);
      }
   }

   async lpop(key: string): Promise<string | null> {
      try {
         return await this.redis.lpop(key);
      } catch (error) {
         this.logger.error(`Failed to pop from list ${key}:`, error);
         throw new Error(`Failed to pop from Redis list: ${error.message}`);
      }
   }

   async rpop(key: string): Promise<string | null> {
      try {
         return await this.redis.rpop(key);
      } catch (error) {
         this.logger.error(`Failed to pop from list ${key}:`, error);
         throw new Error(`Failed to pop from Redis list: ${error.message}`);
      }
   }

   async llen(key: string): Promise<number> {
      try {
         return await this.redis.llen(key);
      } catch (error) {
         this.logger.error(`Failed to get list length for key ${key}:`, error);
         throw new Error(`Failed to get Redis list length: ${error.message}`);
      }
   }

   async sadd(key: string, ...members: string[]): Promise<number> {
      try {
         return await this.redis.sadd(key, ...members);
      } catch (error) {
         this.logger.error(`Failed to add to set ${key}:`, error);
         throw new Error(`Failed to add to Redis set: ${error.message}`);
      }
   }

   async srem(key: string, ...members: string[]): Promise<number> {
      try {
         return await this.redis.srem(key, ...members);
      } catch (error) {
         this.logger.error(`Failed to remove from set ${key}:`, error);
         throw new Error(`Failed to remove from Redis set: ${error.message}`);
      }
   }

   async smembers(key: string): Promise<string[]> {
      try {
         return await this.redis.smembers(key);
      } catch (error) {
         this.logger.error(`Failed to get set members for key ${key}:`, error);
         throw new Error(`Failed to get Redis set members: ${error.message}`);
      }
   }

   async sismember(key: string, member: string): Promise<number> {
      try {
         return await this.redis.sismember(key, member);
      } catch (error) {
         this.logger.error(`Failed to check set membership for key ${key}:`, error);
         throw new Error(`Failed to check Redis set membership: ${error.message}`);
      }
   }

   async keys(pattern: string): Promise<string[]> {
      try {
         return await this.redis.keys(pattern);
      } catch (error) {
         this.logger.error(`Failed to get keys with pattern ${pattern}:`, error);
         throw new Error(`Failed to get Redis keys: ${error.message}`);
      }
   }

   async flushdb(): Promise<string> {
      try {
         return await this.redis.flushdb();
      } catch (error) {
         this.logger.error('Failed to flush database:', error);
         throw new Error(`Failed to flush Redis database: ${error.message}`);
      }
   }

   getClient(): Redis {
      return this.redis;
   }
} 