import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
   constructor(private jwtService: JwtService) { }

   async validateUser(username: string, password: string): Promise<any> {
      // Implement user validation logic
      // This is a placeholder. You should fetch the user from your database
      const user = { id: 1, username: 'test', password: await bcrypt.hash('test', 10) };

      if (user && await bcrypt.compare(password, user.password)) {
         const { password, ...result } = user;
         return result;
      }
      return null;
   }

   async login(user: any) {
      const payload = { username: user.username, sub: user.id };
      return {
         access_token: this.jwtService.sign(payload),
      };
   }
}