import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Vehicle } from '../entities/Vehicle';
import { SearchLog } from '../entities/SearchLog';
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DB_URL,
  synchronize: true, 
  logging: false,
  entities: [User, Vehicle, SearchLog],
});
