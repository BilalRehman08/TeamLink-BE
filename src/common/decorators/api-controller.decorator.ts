import { SetMetadata } from '@nestjs/common';

export const API_CONTROLLER = 'API_CONTROLLER';
export const ApiController = (description: string) => SetMetadata(API_CONTROLLER, description);