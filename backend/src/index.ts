import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { supabaseAdmin } from './config/supabase';
import jobRoutes from './routes/jobs';
import eventRoutes from './routes/events';
import { startCronJobs } from './services/cron';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow all for development, can be restricted to http://localhost:3000 later
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/jobs', jobRoutes);
app.use('/api/events', eventRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Error Handling Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Error]', err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Start Cron Jobs
console.log('[Server] Initializing automated reminder cron jobs...');
startCronJobs();

app.listen(PORT, () => {
  console.log(`[Server] JobVault Backend running on http://localhost:${PORT}`);
});
