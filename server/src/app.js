import express from 'express';
import cors from 'cors';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'TurfConnect API running' }));

// ---- module routes ----
// (modules register their routes here)

app.use(notFound);
app.use(errorHandler);

export default app;
