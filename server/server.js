const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // For local dev, allow any origin. Can narrow down to client port if desired.
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple Status Route
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'StyleGen AI Backend API is active',
    timestamp: new Date()
  });
});

// Serve static files from the uploads directory
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes Wireframe
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/outfit', require('./routes/outfitRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/photo', require('./routes/photoRoutes'));
app.use('/api/wardrobe', require('./routes/wardrobeRoutes'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Port configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in mode on port ${PORT}`);
  console.log(`Open API at http://localhost:${PORT}/`);
});
