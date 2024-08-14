import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { EntityNotFoundException } from '../../common/exceptions/not-found.exception';

@Injectable()
export class UsersService {
   constructor(
      @InjectRepository(User)
      private usersRepository: Repository<User>,
   ) { }

   async findOne(username: string): Promise<User> {
      const user = await this.usersRepository.findOne({ where: { username } });
      if (!user) {
         throw new EntityNotFoundException('User');
      }
      return user;
   }

   async create(user: Partial<User>): Promise<User> {
      const newUser = this.usersRepository.create(user);
      return this.usersRepository.save(newUser);
   }
}