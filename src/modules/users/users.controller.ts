import { Controller, Post, Body, UseGuards, Get, Patch } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserId } from '../../common/decorators/user.decorator';

@ApiTags('Users')
@Controller('users')
export class UsersController {
   constructor(private readonly usersService: UsersService) { }

   @Post()
   @ApiOperation({
      summary: 'Create User',
      description: 'Create a new user account directly. This endpoint is typically used internally or by admin users.'
   })
   @ApiBody({
      type: CreateUserDto,
      description: 'User creation data'
   })
   @ApiResponse({
      status: 201,
      description: 'User created successfully',
      schema: {
         type: 'object',
         properties: {
            id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
         }
      }
   })
   @ApiResponse({
      status: 400,
      description: 'Bad Request - Invalid input data'
   })
   @ApiResponse({
      status: 409,
      description: 'Conflict - User with this email already exists'
   })
   create(@Body() createUserDto: CreateUserDto) {
      return this.usersService.create(createUserDto);
   }

   @UseGuards(JwtAuthGuard)
   @Get('me')
   @ApiBearerAuth()
   @ApiOperation({
      summary: 'Get Current User',
      description: 'Retrieve the authenticated user\'s profile information. Password field is excluded from the response.'
   })
   @ApiResponse({
      status: 200,
      description: 'User profile retrieved successfully',
      schema: {
         type: 'object',
         properties: {
            id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            picture: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg', nullable: true },
            googleId: { type: 'string', example: 'google-id-123', nullable: true },
            activeSubscriptionId: { type: 'string', example: 'sub_123', nullable: true },
            lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
            emailVerifiedAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
         }
      }
   })
   @ApiUnauthorizedResponse({
      description: 'Unauthorized - Invalid or missing JWT token'
   })
   @ApiResponse({
      status: 404,
      description: 'Not Found - User not found'
   })
   me(@UserId() userId: string) {
      return this.usersService.findMe(userId);
   }

   @UseGuards(JwtAuthGuard)
   @Patch('me')
   @ApiBearerAuth()
   @ApiOperation({
      summary: 'Update Current User',
      description: 'Update the authenticated user\'s profile information. Only provided fields will be updated. Password will be hashed if provided.'
   })
   @ApiBody({
      type: UpdateUserDto,
      description: 'User update data. All fields are optional.'
   })
   @ApiResponse({
      status: 200,
      description: 'User profile updated successfully',
      schema: {
         type: 'object',
         properties: {
            id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
            picture: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg', nullable: true },
            googleId: { type: 'string', example: 'google-id-123', nullable: true },
            activeSubscriptionId: { type: 'string', example: 'sub_123', nullable: true },
            lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
            emailVerifiedAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
         }
      }
   })
   @ApiUnauthorizedResponse({
      description: 'Unauthorized - Invalid or missing JWT token'
   })
   @ApiResponse({
      status: 400,
      description: 'Bad Request - Invalid input data'
   })
   @ApiResponse({
      status: 404,
      description: 'Not Found - User not found'
   })
   @ApiResponse({
      status: 409,
      description: 'Conflict - Email already exists (if email is being updated)'
   })
   async updateMe(@UserId() userId: string, @Body() updateUserDto: UpdateUserDto) {
      return this.usersService.update(userId, updateUserDto);
   }
}