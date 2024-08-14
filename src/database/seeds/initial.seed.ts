import { DataSource } from 'typeorm';
import { User } from '../../modules/users/entities/user.entity';

export const initialSeed = async (dataSource: DataSource) => {
   const userRepository = dataSource.getRepository(User);

   // Create admin user
   const adminUser = userRepository.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'adminpassword', // This will be hashed by the @BeforeInsert hook
   });

   await userRepository.save(adminUser);

   // Create regular user
   const regularUser = userRepository.create({
      username: 'user',
      email: 'user@example.com',
      password: 'userpassword', // This will be hashed by the @BeforeInsert hook
   });

   await userRepository.save(regularUser);

   console.log('Initial seed completed');
};