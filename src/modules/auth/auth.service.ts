import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { SignupDto } from './dto/signup.dto';
import { EmailService } from 'src/common/services/email.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
   private readonly logger = new Logger(AuthService.name);

   constructor(
      private usersService: UsersService,
      private jwtService: JwtService,
      private emailService: EmailService,
   ) { }

   async validateGoogleUser(googleData: any): Promise<{ user: User; isNewUser: boolean }> {
      const { email, given_name, family_name, picture, sub } = googleData;

      if (!email) {
         this.logger.warn('No email provided from Google');
         throw new UnauthorizedException('No email provided from Google');
      }

      let user = await this.usersService.findByEmail(email);
      let isNewUser = false;

      if (!user) {
         try {
            user = await this.usersService.create({
               email,
               firstName: given_name,
               lastName: family_name,
               picture,
               googleId: sub,
               emailVerifiedAt: new Date(),
               lastLoginAt: new Date(),
            });
            isNewUser = true;
         } catch (error) {
            this.logger.error(`Unable to create user: ${error.message}`);
            throw new UnauthorizedException(`Unable to create user: ${error.message}`);
         }
      } else {
         try {
            // If user exists but doesn't have a Google ID, link the account
            if (!user.googleId) {
               user = await this.usersService.update(user.id, {
                  googleId: sub,
                  firstName: given_name,
                  lastName: family_name,
                  picture,
                  lastLoginAt: new Date(),
               });
            }
         } catch (error) {
            this.logger.error(`Unable to update user: ${error.message}`);
            throw new UnauthorizedException(`Unable to update user: ${error.message}`);
         }
      }

      if (!user) {
         this.logger.error('Unable to process user');
         throw new UnauthorizedException('Unable to process user');
      }

      return { user, isNewUser };
   }

   async login(user: User) {
      const payload = { email: user.email, sub: user.id };
      return {
         access_token: this.jwtService.sign(payload),
         user: user
      };
   }

   async signup(signupDto: SignupDto): Promise<User | string> {
      let user = await this.usersService.findByEmail(signupDto.email);

      if (user) {
         if (!user.emailVerifiedAt) {
            const token = this.jwtService.sign({ email: user.email, sub: user.id }, { expiresIn: '1h' });
            const magicLink = `${process.env.FRONTEND_URL}/verify?token=${token}`;
            try {
               await this.emailService.sendMagicLink(user.email, magicLink);
            } catch (error) {
               this.logger.error('Failed to send verification email:', error);
               throw new UnauthorizedException('Failed to send verification email');
            }
            return "Verification email sent to your email address!";
         } else if (user.googleId && !user.password) {
            // If user exists with Google ID but no password, link the account
            user = await this.usersService.update(user.id, {
               password: await bcrypt.hash(signupDto.password, 10),
               firstName: signupDto.firstName,
               lastName: signupDto.lastName,
            });
         } else {
            throw new UnauthorizedException('User already exists');
         }
      } else {
         user = await this.usersService.create(signupDto);
      }

      const token = this.jwtService.sign({ email: user.email, sub: user.id }, { expiresIn: '1h' });
      const magicLink = `${process.env.FRONTEND_URL}/verify?token=${token}`;
      try {
         await this.emailService.sendMagicLink(user.email, magicLink);
      } catch (error) {
         this.logger.error('Failed to send verification email:', error);
         throw new UnauthorizedException('Failed to send verification email');
      }
      return "Verification email sent to your email address!";
   }

   async validateMagicLink(token: string): Promise<{ access_token: string; user: User }> {
      try {
         const payload = this.jwtService.verify(token);

         if (!payload.email) {
            throw new UnauthorizedException('No email provided from token');
         }

         const user = await this.usersService.findByEmail(payload.email);

         if (!user) {
            throw new UnauthorizedException('User not found');
         }

         if (user.emailVerifiedAt) {
            throw new UnauthorizedException('Email already verified');
         }

         const isFirstLogin = !user.lastLoginAt;

         user.emailVerifiedAt = new Date();
         user.lastLoginAt = new Date();
         await this.usersService.update(user.id, user);

         if (isFirstLogin) {
            await this.emailService.sendWelcomeEmail(user.email, `${user.firstName} ${user.lastName}`);
         }

         return this.login(user);
      } catch (error) {
         this.logger.error('Failed to validate magic link:', error);
         throw new UnauthorizedException(error);
      }
   }

   async validateUser(email: string, password: string): Promise<User> {
      const user = await this.usersService.findByEmail(email);

      if (!user || !user.password) {
         throw new UnauthorizedException('Invalid email or password');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
         throw new UnauthorizedException('Invalid email or password');
      }

      return user;
   }

   async loginWithEmail(email: string, password: string) {
      const user = await this.validateUser(email, password);
      const payload = { email: user.email, sub: user.id };
      return {
         access_token: this.jwtService.sign(payload),
         user: user
      };
   }

   async forgotPassword(email: string): Promise<void> {
      const user = await this.usersService.findByEmail(email);
      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      const token = this.jwtService.sign({ email: user.email, sub: user.id }, { expiresIn: '1h' });
      const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

      try {
         await this.emailService.sendMagicLink(user.email, resetLink);
      } catch (error) {
         this.logger.error('Failed to send password reset email:', error);
         throw new UnauthorizedException('Failed to send password reset email');
      }
   }

   async resetPassword(token: string, newPassword: string): Promise<void> {
      let payload = null;

      try {
         payload = this.jwtService.verify(token);
      } catch (error) {
         throw new UnauthorizedException('Invalid or expired token');
      }

      const user = await this.usersService.findByEmail(payload.email);
      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      user.password = await bcrypt.hash(newPassword, 10);
      await this.usersService.update(user.id, user);
   }
}
