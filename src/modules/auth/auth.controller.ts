import { Controller, Post, Body, UnauthorizedException, Get, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger';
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
   @ApiOperation({
      summary: 'Google OAuth Login',
      description: 'Authenticate user with Google OAuth. Creates a new user if one doesn\'t exist or updates existing user with Google ID.'
   })
   @ApiBody({
      description: 'Google user data received from OAuth',
      schema: {
         type: 'object',
         properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            given_name: { type: 'string', example: 'John' },
            family_name: { type: 'string', example: 'Doe' },
            picture: { type: 'string', format: 'uri', example: 'https://example.com/avatar.jpg' },
            sub: { type: 'string', example: 'google-id-123' }
         },
         required: ['email', 'given_name', 'sub']
      }
   })
   @ApiResponse({
      status: 200,
      description: 'Successfully authenticated with Google',
      schema: {
         type: 'object',
         properties: {
            access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: {
               type: 'object',
               properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', format: 'email' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  picture: { type: 'string' },
                  googleId: { type: 'string' },
                  emailVerifiedAt: { type: 'string', format: 'date-time' },
                  lastLoginAt: { type: 'string', format: 'date-time' }
               }
            }
         }
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid Google data or authentication failed'
   })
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
   @ApiOperation({
      summary: 'User Registration',
      description: 'Register a new user account. Sends a verification email to the provided email address.'
   })
   @ApiBody({
      type: SignupDto,
      description: 'User registration data'
   })
   @ApiResponse({
      status: 201,
      description: 'User registered successfully. Verification email sent.',
      schema: {
         oneOf: [
            {
               type: 'string',
               example: 'Verification email sent to your email address!'
            },
            {
               type: 'object',
               properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', format: 'email' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' }
               }
            }
         ]
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - User already exists or email sending failed'
   })
   async signup(@Body() signupDto: SignupDto) {
      return await this.authService.signup(signupDto);
   }

   @Post('signin')
   @ApiOperation({
      summary: 'Email/Password Login',
      description: 'Authenticate user with email and password credentials.'
   })
   @ApiBody({
      description: 'Login credentials',
      schema: {
         type: 'object',
         properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', minLength: 6, example: 'password123' }
         },
         required: ['email', 'password']
      }
   })
   @ApiResponse({
      status: 200,
      description: 'Successfully authenticated',
      schema: {
         type: 'object',
         properties: {
            access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: {
               type: 'object',
               properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', format: 'email' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  emailVerifiedAt: { type: 'string', format: 'date-time' },
                  lastLoginAt: { type: 'string', format: 'date-time' }
               }
            }
         }
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid email or password'
   })
   async signin(@Body() loginDto: { email: string; password: string }) {
      try {
         return await this.authService.loginWithEmail(loginDto.email, loginDto.password);
      } catch (error) {
         throw new UnauthorizedException(error.message);
      }
   }

   @Get('verify')
   @ApiOperation({
      summary: 'Email Verification',
      description: 'Verify user email address using the verification token sent via email.'
   })
   @ApiQuery({
      name: 'token',
      description: 'Email verification token',
      type: 'string',
      required: true,
      example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
   })
   @ApiResponse({
      status: 200,
      description: 'Email verified successfully',
      schema: {
         type: 'object',
         properties: {
            access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: {
               type: 'object',
               properties: {
                  id: { type: 'string', format: 'uuid' },
                  email: { type: 'string', format: 'email' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  emailVerifiedAt: { type: 'string', format: 'date-time' },
                  lastLoginAt: { type: 'string', format: 'date-time' }
               }
            }
         }
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or expired token, or email already verified'
   })
   async verifyEmail(@Query('token') token: string) {
      try {
         return await this.authService.validateMagicLink(token);
      } catch (error) {
         throw new UnauthorizedException(error.message);
      }
   }

   @Post('forgot-password')
   @ApiOperation({
      summary: 'Forgot Password',
      description: 'Send password reset email to the user\'s email address.'
   })
   @ApiBody({
      description: 'User email address',
      schema: {
         type: 'object',
         properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' }
         },
         required: ['email']
      }
   })
   @ApiResponse({
      status: 200,
      description: 'Password reset email sent successfully',
      schema: {
         type: 'object',
         properties: {
            message: { type: 'string', example: 'Password reset email sent' }
         }
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - User not found or email sending failed'
   })
   async forgotPassword(@Body('email') email: string) {
      await this.authService.forgotPassword(email);
      return { message: 'Password reset email sent' };
   }

   @Post('reset-password')
   @ApiOperation({
      summary: 'Reset Password',
      description: 'Reset user password using the reset token received via email.'
   })
   @ApiBody({
      description: 'Password reset data',
      schema: {
         type: 'object',
         properties: {
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            newPassword: { type: 'string', minLength: 6, example: 'newPassword123' }
         },
         required: ['token', 'newPassword']
      }
   })
   @ApiResponse({
      status: 200,
      description: 'Password reset successfully',
      schema: {
         type: 'object',
         properties: {
            message: { type: 'string', example: 'Password has been reset' }
         }
      }
   })
   @ApiResponse({
      status: 401,
      description: 'Unauthorized - Invalid or expired token, or user not found'
   })
   async resetPassword(@Body() resetPasswordDto: { token: string, newPassword: string }) {
      await this.authService.resetPassword(resetPasswordDto.token, resetPasswordDto.newPassword);
      return { message: 'Password has been reset' };
   }
}
