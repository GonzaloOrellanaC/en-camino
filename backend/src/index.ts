import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import routes from './routes';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*' }
});

// attach io to app locals for access in routes/services
app.locals.io = io;

app.use('/api', routes);

const MONGO = process.env.MONGO || 'mongodb://127.0.0.1:27017/en-camino';
const PORT = process.env.PORT || 4000;

mongoose.connect(MONGO).then(() => {
  console.log('Connected to MongoDB');
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}).catch(err => {
  console.error('Mongo connection error', err);
});

// basic socket handling
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('join:driver', (driverId: string) => {
    socket.join(`driver:${driverId}`);
  });
  socket.on('leave:driver', (driverId: string) => {
    socket.leave(`driver:${driverId}`);
  });
});
