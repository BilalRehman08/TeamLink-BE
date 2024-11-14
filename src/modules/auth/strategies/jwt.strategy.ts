import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
   constructor(
      private configService: ConfigService,
      private usersService: UsersService
   ) {
      super({
         jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
         ignoreExpiration: true,
         secretOrKey: configService.get('jwt.secret'),
      });
   }

   async validate(payload: any) {
      const user = await this.usersService.findOne(payload.sub);

      if (!user) {
         throw new UnauthorizedException('User no longer exists');
      }

      return { id: user.id };
   }
}