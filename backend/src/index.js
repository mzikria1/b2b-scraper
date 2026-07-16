import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDB } from './db.js';
import authRoutes from './routes/auth.js';
import searchRoutes from './routes/search.js';
import leadsRoutes from './routes/leads.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '50mb' }));

// ⏰ 5 MINUTE TIMEOUT
app.use((req, res, next) => {
  req.setTimeout(300000);
  res.setTimeout(300000);
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/leads', leadsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'B2B Scraper API is running' });
});

app.get('/', (req, res) => {
  res.json({ message: 'B2B Scraper API is running' });
});

console.log('⏳ Initializing database...');
initDB().then(() => {
  console.log('✅ Database initialized');
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
    console.log(`⏱️ Timeout set to 5 minutes`);
  });
}).catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
