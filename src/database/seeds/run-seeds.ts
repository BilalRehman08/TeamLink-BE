import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../../modules/users/entities/user.entity';
import { initialSeed } from './initial.seed';

config();

const dataSource = new DataSource({
   type: 'postgres',
   host: process.env.DB_HOST,
   port: parseInt(process.env.DB_PORT, 10),
   username: process.env.DB_USERNAME,
   password: process.env.DB_PASSWORD,
   database: process.env.DB_NAME,
   entities: [User],
   synchronize: false,
});

dataSource.initialize()
   .then(() => {
      console.log('Data Source has been initialized!');
      initialSeed(dataSource)
         .then(() => {
            console.log('Seeding complete!');
            process.exit(0);
         })
         .catch((error) => console.log('Error during seeding', error));
   })
   .catch((err) => {
      console.error('Error during Data Source initialization', err);
   });