import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
   constructor(private readonly usersService: UsersService) { }

   @Post()
   async create(@Body() user: Partial<User>): Promise<User> {
      return this.usersService.create(user);
   }

   @UseGuards(JwtAuthGuard)
   @Post('protected')
   async protectedRoute() {
      return { message: 'This route is protected' };
   }
}