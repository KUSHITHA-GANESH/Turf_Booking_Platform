import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import chatRouter from './server/routes/chat.js';
import trainRouter from './server/routes/train.js';
import authRouter from './server/routes/auth.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware for parsing requests
app.use(express.json());

// Enable basic CORS for development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Auth API Route
app.use('/api/auth', authRouter);
// Chat API Route
app.use('/api', chatRouter);
// Training API Route
app.use('/api/train', trainRouter);

// Serve built static frontend files in production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// Fallback all other GET requests to Single Page Application router
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(`   TurfBot Server running on port ${PORT}      `);
  console.log(`   Local URL: http://localhost:${PORT}        `);
  console.log(`=============================================`);
});
