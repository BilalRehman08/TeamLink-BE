import { DataSource } from 'typeorm';
import { User } from '../../modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

export async function createInitialData(dataSource: DataSource) {
   const userRepository = dataSource.getRepository(User);

   const adminUser = new User();
   adminUser.username = 'admin';
   adminUser.email = 'admin@example.com';
   adminUser.password = await bcrypt.hash('adminpassword', 10);

   await userRepository.save(adminUser);

   console.log('Initial data created.');
}