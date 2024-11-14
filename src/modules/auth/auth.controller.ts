import { Controller, Post, Body, UnauthorizedException, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';
import { EmailService } from 'src/common/services/email.service';
import { SignupDto } from './dto/signup.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
   constructor(
      private authService: AuthService,
      private emailService: EmailService
   ) { }

   @Post('google')
   async googleLogin(@Body() googleUserData: any) {
      try {
         const { user, isNewUser } = await this.authService.validateGoogleUser(googleUserData);
         if (isNewUser) {
            await this.emailService.sendWelcomeEmail(user.email, user.firstName);
         }
         return this.authService.login(user);
      } catch (error) {
         throw new UnauthorizedException(error.message);
      }
   }

   @Post('signup')
   async signup(@Body() signupDto: SignupDto) {
      return await this.authService.signup(signupDto);
   }

   @Post('signin')
   async signin(@Body() loginDto: { email: string; password: string }) {
      try {
         return await this.authService.loginWithEmail(loginDto.email, loginDto.password);
      } catch (error) {
         throw new UnauthorizedException(error.message);
      }
   }

   @Get('verify')
   async verifyEmail(@Query('token') token: string) {
      try {
         return await this.authService.validateMagicLink(token);
      } catch (error) {
         throw new UnauthorizedException(error.message);
      }
   }

   @Post('forgot-password')
   async forgotPassword(@Body('email') email: string) {
      await this.authService.forgotPassword(email);
      return { message: 'Password reset email sent' };
   }

   @Post('reset-password')
   async resetPassword(@Body() resetPasswordDto: { token: string, newPassword: string }) {
      await this.authService.resetPassword(resetPasswordDto.token, resetPasswordDto.newPassword);
      return { message: 'Password has been reset' };
   }
}
