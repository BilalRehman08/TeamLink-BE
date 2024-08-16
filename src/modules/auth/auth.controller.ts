import { Controller, Get, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ValidateTokenDto } from './dto/validate-token.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
   constructor(private authService: AuthService) { }

   @Post('login')
   @UseGuards(AuthGuard('local'))
   async login(@Body() loginDto: LoginDto) {
      return this.authService.login(loginDto);
   }

   @Post('register')
   async register(@Body() registerDto: RegisterDto) {
      return this.authService.register(registerDto);
   }

   @Get('google')
   @UseGuards(AuthGuard('google'))
   async googleAuth(@Req() req) { }

   @Get('google/callback')
   @UseGuards(AuthGuard('google'))
   googleAuthRedirect(@Req() req) {
      return this.authService.googleLogin(req);
   }

   @Get('profile')
   @UseGuards(AuthGuard('jwt'))
   getProfile(@Req() req) {
      return req.user;
   }

   @Post('validate')
   async validateToken(@Body() validateTokenDto: ValidateTokenDto) {
      return this.authService.validateToken(validateTokenDto.token);
   }
}