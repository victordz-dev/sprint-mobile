import 'reflect-metadata';
import express, { Request, Response } from 'express';
import { AppDataSource } from './config/database';
import { seedVehicles } from './config/seed';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import vehiclesRoutes from './routes/vehicles.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehiclesRoutes);

app.get('/', (req: Request, res: Response) => {
  res.send({ message: 'API Sprint Mobile Backend is running!' });
});

// ATENÇÃO: Porta 3000 configurada de forma fixa (hardcoded) para fins acadêmicos.
const PORT = 3000;

AppDataSource.initialize()
  .then(async () => {
    console.log('Database connected successfully');
    await seedVehicles();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => console.log('Database connection failed', error));
