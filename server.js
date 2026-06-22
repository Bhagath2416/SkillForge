require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const authRoutes = require('./src/routes/auth');
const skillRoutes = require('./src/routes/skills');
const sessionRoutes = require('./src/routes/sessions');
const goalRoutes = require('./src/routes/goals');
const mentorRoutes = require('./src/routes/mentor');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend development
// app.use(cors({
//   origin: ['http://localhost:5173'],
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// }));
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://skillforge.onrender.com'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request bodies
app.use(express.json());

// API health/status route
// app.get('/', (req, res) => {
//   res.json({
//     status: 'online',
//     message: 'SkillForge API is running successfully.',
//     timestamp: new Date()
//   });
// });
app.get('/api', (req, res) => {
  res.json({
    status: 'online',
    message: 'SkillForge API is running successfully.',
    timestamp: new Date()
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/mentor', mentorRoutes);

// Serve frontend build
app.use(express.static(path.join(__dirname, 'frontend/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/dist', 'index.html'));
});

// Handling 404 Not Found
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred.'
  });
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  SkillForge Backend Server Running`);
  console.log(`  Port: ${PORT}`);
  console.log(`  URL:  http://localhost:${PORT}`);
  console.log(`========================================`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed.');
  });
});
