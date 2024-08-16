import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
   constructor(
      private usersService: UsersService,
      private jwtService: JwtService,
   ) { }

   async validateUser(email: string, password: string): Promise<any> {
      const user = await this.usersService.findByEmail(email);
      if (user && await bcrypt.compare(password, user.password)) {
         const { password, ...result } = user;
         return result;
      }
      throw new UnauthorizedException('Invalid credentials');
   }

   async login(user: any) {
      const payload = { email: user.email, sub: user.id };
      return {
         access_token: this.jwtService.sign(payload),
      };
   }

   async googleLogin(req) {
      if (!req.user) {
         throw new UnauthorizedException('No user from Google');
      }

      const user = await this.usersService.findOrCreateUser({
         email: req.user.email,
         firstName: req.user.firstName,
         lastName: req.user.lastName,
         picture: req.user.picture,
      });

      return this.login(user);
   }

   async register(registerDto: RegisterDto) {
      const existingUser = await this.usersService.findByEmail(registerDto.email);
      if (existingUser) {
         throw new BadRequestException('User already exists');
      }
      const newUser = await this.usersService.create(registerDto);
      return this.login(newUser);
   }

   async validateToken(token: string) {
      try {
         const payload = this.jwtService.verify(token);
         const user = await this.usersService.findOne(payload.sub);
         if (!user) {
            throw new UnauthorizedException('User not found');
         }
         return { valid: true, user };
      } catch (error) {
         throw new UnauthorizedException('Invalid token');
      }
   }
}