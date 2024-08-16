import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/modules/users/entities/user.entity';

export const initialSeed = async (dataSource: DataSource) => {
   const userRepository = dataSource.getRepository(User);

   // Create admin user
   const adminPassword = await bcrypt.hash('adminpassword', 10);
   const adminUser = userRepository.create({
      email: 'admin@example.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
   });
   await userRepository.save(adminUser);

   // Create regular user
   const userPassword = await bcrypt.hash('userpassword', 10);
   const regularUser = userRepository.create({
      email: 'user@example.com',
      password: userPassword,
      firstName: 'Regular',
      lastName: 'User',
   });
   await userRepository.save(regularUser);

   console.log('Initial seed completed');
};