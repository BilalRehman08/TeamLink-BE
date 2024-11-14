import { Controller, Post, Body, UseGuards, Get, Req, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
   constructor(private readonly usersService: UsersService) { }

   @Post()
   create(@Body() createUserDto: CreateUserDto) {
      return this.usersService.create(createUserDto);
   }

   @UseGuards(JwtAuthGuard)
   @Get('me')
   me(@Req() req: Request) {
      return this.usersService.findMe(req.user['id']);
   }

   @UseGuards(JwtAuthGuard)
   @Patch('me')
   async updateMe(@Req() req: Request, @Body() updateUserDto: UpdateUserDto) {
      return this.usersService.update(req.user['id'], updateUserDto);
   }
}