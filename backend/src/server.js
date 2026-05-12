import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import alertRoutes from './routes/alerts.js';
import incidentRoutes from './routes/incidents.js';
import { authMiddleware } from './middleware.js';
import { initDb } from './db.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later' }
});
app.use('/api/', limiter);

app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/alerts', authMiddleware, alertRoutes);
app.use('/incidents', authMiddleware, incidentRoutes);

const db = initDb();
app.set('dbPool', db.pool);
app.set('io', io);

io.on('connection', (socket) => {
  console.log('[Socket.IO] Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('[Socket.IO] Client disconnected:', socket.id);
  });
});

const dbClient = db.pool;
dbClient.connect((err) => {
  if (err) {
    console.error('[DB] Failed to connect to PostgreSQL:', err.message);
    process.exit(1);
  }
  console.log('[DB] Connected to PostgreSQL');
  console.log('[Backend] SkyShield SOC server starting...');
  server.listen(PORT, () => {
    console.log('[Backend] Server running on port ' + PORT);
    console.log('[Backend] Health: http://localhost:' + PORT + '/health');
  });
});

const gracefulShutdown = (signal) => {
  console.log('[Backend] Received ' + signal + ', shutting down gracefully');
  server.close(() => {
    console.log('[Backend] HTTP server closed');
    dbClient.end(() => {
      console.log('[DB] PostgreSQL connection pool closed');
      process.exit(0);
    });
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
