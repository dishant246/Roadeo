const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbRun, dbGet } = require('../database');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { email, phone, password, name } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        if (!email && !phone) {
            return res.status(400).json({ error: 'Email or phone number is required' });
        }

        // Check if user already exists
        if (email) {
            const existingEmail = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
            if (existingEmail) {
                return res.status(400).json({ error: 'Email already registered' });
            }
        }

        if (phone) {
            const existingPhone = await dbGet('SELECT id FROM users WHERE phone = ?', [phone]);
            if (existingPhone) {
                return res.status(400).json({ error: 'Phone number already registered' });
            }
        }

        // Hash password and create user
        const password_hash = await bcrypt.hash(password, 10);
        const result = await dbRun(
            'INSERT INTO users (email, phone, password_hash, name) VALUES (?, ?, ?, ?)',
            [email || null, phone || null, password_hash, name || null]
        );

        // Generate JWT token
        const token = jwt.sign({ userId: result.lastID }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: result.lastID,
                email,
                phone,
                name
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { email, phone, password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        if (!email && !phone) {
            return res.status(400).json({ error: 'Email or phone number is required' });
        }

        // Find user
        let user;
        if (email) {
            user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
        } else {
            user = await dbGet('SELECT * FROM users WHERE phone = ?', [phone]);
        }

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                name: user.name
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get current user info
router.get('/me', authMiddleware, (req, res) => {
    res.json({ user: req.user });
});

module.exports = router;
