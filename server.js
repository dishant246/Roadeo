const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./database');

const authRoutes = require('./routes/auth');
const roadsRoutes = require('./routes/roads');
const ratingsRoutes = require('./routes/ratings');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/roads', roadsRoutes);
app.use('/api/ratings', ratingsRoutes);

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize database and start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`🚗 India Roads Map server running at http://localhost:${PORT}`);
        console.log(`📍 Open your browser to view the interactive map`);
    });
}).catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});
