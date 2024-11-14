import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
   constructor(
      @InjectRepository(User)
      private usersRepository: Repository<User>,
   ) { }

   async create(userData: Partial<User>): Promise<User> {
      if (userData.password) {
         userData.password = await bcrypt.hash(userData.password, 10);
      }
      return this.usersRepository.save(userData);
   }

   async findOne(id: string): Promise<User> {
      const user = await this.usersRepository.findOne({ where: { id } });
      if (!user) {
         throw new NotFoundException(`User with ID "${id}" not found`);
      }
      return user;
   }

   async findAll(): Promise<User[]> {
      return this.usersRepository.find();
   }

   async findMe(id: string): Promise<User> {
      const user = await this.usersRepository.findOne({ where: { id } });
      if (!user) {
         throw new NotFoundException(`User with ID "${id}" not found`);
      }

      delete user.password;

      return user;
   }

   async findByEmail(email: string): Promise<User | undefined> {
      return this.usersRepository.findOne({ where: { email } });
   }

   async update(id: string, userData: Partial<User>): Promise<User> {
      const user = await this.findOne(id);

      if (!user) {
         throw new NotFoundException(`User with ID "${id}" not found`);
      }

      // Hash password if it's being updated
      if (userData.password) {
         userData.password = await bcrypt.hash(userData.password, 10);
      }

      // Remove any undefined fields
      Object.keys(userData).forEach(key => userData[key] === undefined && delete userData[key]);

      await this.usersRepository.update(id, userData);

      // Fetch and return updated user (excluding password)
      const updatedUser = await this.usersRepository.findOne({ where: { id } });
      delete updatedUser.password;

      return updatedUser;
   }

   async remove(id: string): Promise<void> {
      const user = await this.findOne(id);
      await this.usersRepository.remove(user);
   }
}