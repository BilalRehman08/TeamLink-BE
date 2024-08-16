import { Controller, Get, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ValidateTokenDto } from './dto/validate-token.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
   constructor(private authService: AuthService) { }

   @Post('login')
   @UseGuards(AuthGuard('local'))
   @ApiOperation({ summary: 'User login' })
   @ApiResponse({ status: 200, description: 'Return JWT access token' })
   async login(@Body() loginDto: LoginDto, @Req() req) {
      return this.authService.login(req.user);
   }

   @Post('register')
   @ApiOperation({ summary: 'User registration' })
   @ApiResponse({ status: 201, description: 'The user has been successfully created.' })
   async register(@Body() registerDto: RegisterDto) {
      return this.authService.register(registerDto);
   }

   @Get('google')
   @UseGuards(AuthGuard('google'))
   @ApiOperation({ summary: 'Google authentication' })
   async googleAuth(@Req() req) { }

   @Get('google/callback')
   @UseGuards(AuthGuard('google'))
   @ApiOperation({ summary: 'Google authentication callback' })
   @ApiResponse({ status: 200, description: 'Return JWT access token' })
   googleAuthRedirect(@Req() req) {
      return this.authService.googleLogin(req);
   }

   @Get('profile')
   @UseGuards(AuthGuard('jwt'))
   @ApiBearerAuth()
   @ApiOperation({ summary: 'Get user profile' })
   @ApiResponse({ status: 200, description: 'Return the user profile.' })
   getProfile(@Req() req) {
      return req.user;
   }

   @Post('validate')
   @ApiOperation({ summary: 'Validate JWT token' })
   @ApiResponse({ status: 200, description: 'Token is valid' })
   @ApiResponse({ status: 401, description: 'Invalid token' })
   async validateToken(@Body() validateTokenDto: ValidateTokenDto) {
      return this.authService.validateToken(validateTokenDto.token);
   }
}