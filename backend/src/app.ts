// src/app.ts
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import lawsRoutes from "./routes/laws";
import aiRoutes from "./routes/ai";
import newsletterRoutes from "./routes/newsletter";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Default route
app.get('/', (req, res) => {
  res.send('Backend running 🚀');
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});


//Auth routes
app.use('/auth',authRoutes);

//Laws routes
app.use("/laws", lawsRoutes);

//AI routes
app.use("/ai", aiRoutes);

// Newsletter
app.use("/newsletter", newsletterRoutes);

export default app;
