import { Controller, Post, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
   private readonly logger = new Logger(UsersController.name);

   constructor(private readonly usersService: UsersService) { }

   @Post()
   @ApiOperation({ summary: 'Create a new user' })
   @ApiResponse({ status: 201, description: 'The user has been successfully created.', type: User })
   async create(@Body() createUserDto: CreateUserDto): Promise<User> {
      this.logger.log(`Creating new user: ${createUserDto.username}`);
      return this.usersService.create(createUserDto);
   }

   @UseGuards(JwtAuthGuard)
   @Post('protected')
   @ApiBearerAuth()
   @ApiOperation({ summary: 'Protected route' })
   @ApiResponse({ status: 200, description: 'Protected route accessed successfully.' })
   async protectedRoute() {
      this.logger.log('Accessing protected route');
      return { message: 'This route is protected' };
   }
}