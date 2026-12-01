
import dns from 'node:dns';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import watchlistRoutes from './routes/watchlist.js';

// Configure DNS for MongoDB
dns.setServers(['8.8.8.8', '8.8.4.4']);

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.send('ANIMEVERSE API is running!');
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    message: 'ANIMEVERSE backend is working!'
  });
});

// Watchlist routes
app.use('/api/watchlist', watchlistRoutes);

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  });
  