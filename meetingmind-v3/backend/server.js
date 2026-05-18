import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import meetingRoutes from './routes/meetings.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meetingmind';
if (!mongoUri) {
  console.error('❌ MongoDB Error: MONGO_URI or MONGODB_URI is not defined in the environment.');
  process.exit(1);
}

mongoose.set('strictQuery', true);

mongoose.connect(mongoUri, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
})
  .then(() => {
    console.log('✅ MongoDB Connected');

    app.use('/api/meetings', meetingRoutes);
    app.use('/api/auth', authRoutes);

    app.get('/', (req, res) => res.json({ message: '🧠 MeetingMind API running!' }));

    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB Error:', err);
    process.exit(1);
  });
