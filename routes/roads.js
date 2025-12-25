const express = require('express');
const { dbAll, dbGet } = require('../database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all roads with average ratings
router.get('/', optionalAuth, async (req, res) => {
    try {
        const roads = await dbAll(`
            SELECT 
                r.*,
                COALESCE(AVG(rt.rating), 0) as avg_rating,
                COUNT(rt.id) as rating_count
            FROM roads r
            LEFT JOIN ratings rt ON r.id = rt.road_id
            GROUP BY r.id
        `);

        // Parse coordinates JSON for each road
        const roadsWithCoords = roads.map(road => ({
            ...road,
            coordinates: JSON.parse(road.coordinates),
            avg_rating: Math.round(road.avg_rating * 10) / 10
        }));

        res.json(roadsWithCoords);
    } catch (error) {
        console.error('Error fetching roads:', error);
        res.status(500).json({ error: 'Failed to fetch roads' });
    }
});

// Search roads by location name or state
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || q.length < 2) {
            return res.status(400).json({ error: 'Search query must be at least 2 characters' });
        }

        const searchTerm = `%${q}%`;
        const roads = await dbAll(`
            SELECT 
                r.*,
                COALESCE(AVG(rt.rating), 0) as avg_rating,
                COUNT(rt.id) as rating_count
            FROM roads r
            LEFT JOIN ratings rt ON r.id = rt.road_id
            WHERE r.name LIKE ? OR r.state LIKE ? OR r.district LIKE ?
            GROUP BY r.id
        `, [searchTerm, searchTerm, searchTerm]);

        const roadsWithCoords = roads.map(road => ({
            ...road,
            coordinates: JSON.parse(road.coordinates),
            avg_rating: Math.round(road.avg_rating * 10) / 10
        }));

        res.json(roadsWithCoords);
    } catch (error) {
        console.error('Error searching roads:', error);
        res.status(500).json({ error: 'Search failed' });
    }
});

// Get single road with details and user's rating if logged in
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const { id } = req.params;

        const road = await dbGet(`
            SELECT 
                r.*,
                COALESCE(AVG(rt.rating), 0) as avg_rating,
                COUNT(rt.id) as rating_count
            FROM roads r
            LEFT JOIN ratings rt ON r.id = rt.road_id
            WHERE r.id = ?
            GROUP BY r.id
        `, [id]);

        if (!road) {
            return res.status(404).json({ error: 'Road not found' });
        }

        const result = {
            ...road,
            coordinates: JSON.parse(road.coordinates),
            avg_rating: Math.round(road.avg_rating * 10) / 10
        };

        // If user is logged in, get their rating for this road
        if (req.user) {
            const userRating = await dbGet(
                'SELECT rating, comment FROM ratings WHERE user_id = ? AND road_id = ?',
                [req.user.id, id]
            );
            result.user_rating = userRating || null;
        }

        res.json(result);
    } catch (error) {
        console.error('Error fetching road:', error);
        res.status(500).json({ error: 'Failed to fetch road' });
    }
});

module.exports = router;
