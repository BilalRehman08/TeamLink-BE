import { Controller, Post, Body, UseGuards, Logger, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { Log } from '../../common/decorators/log.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
   private readonly logger = new Logger(UsersController.name);

   constructor(private readonly usersService: UsersService) { }

   @Post()
   @ApiOperation({ summary: 'Create a new user' })
   @ApiResponse({ status: 201, description: 'The user has been successfully created.', type: User })
   @Log()
   async create(@Body() createUserDto: CreateUserDto): Promise<User> {
      return this.usersService.create(createUserDto);
   }

   @Get(':username')
   @ApiOperation({ summary: 'Get a user by username' })
   @ApiResponse({ status: 200, description: 'Return the user.', type: User })
   @Log()
   async findOne(@Param('username') username: string): Promise<User> {
      return this.usersService.findOne(username);
   }

   @UseGuards(JwtAuthGuard)
   @Post('protected')
   @ApiBearerAuth()
   @ApiOperation({ summary: 'Protected route' })
   @ApiResponse({ status: 200, description: 'Protected route accessed successfully.' })
   @Log()
   async protectedRoute() {
      return { message: 'This route is protected' };
   }
}