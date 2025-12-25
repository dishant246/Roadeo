const express = require('express');
const { dbRun, dbAll, dbGet } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Submit or update rating (requires auth)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { road_id, rating, comment } = req.body;
        const user_id = req.user.id;

        if (!road_id) {
            return res.status(400).json({ error: 'Road ID is required' });
        }

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Check if road exists
        const road = await dbGet('SELECT id FROM roads WHERE id = ?', [road_id]);
        if (!road) {
            return res.status(404).json({ error: 'Road not found' });
        }

        // Check if user already rated this road
        const existingRating = await dbGet(
            'SELECT id FROM ratings WHERE user_id = ? AND road_id = ?',
            [user_id, road_id]
        );

        if (existingRating) {
            // Update existing rating
            await dbRun(
                'UPDATE ratings SET rating = ?, comment = ? WHERE id = ?',
                [rating, comment || null, existingRating.id]
            );
            res.json({ message: 'Rating updated successfully' });
        } else {
            // Create new rating
            const result = await dbRun(
                'INSERT INTO ratings (user_id, road_id, rating, comment) VALUES (?, ?, ?, ?)',
                [user_id, road_id, rating, comment || null]
            );
            res.status(201).json({
                message: 'Rating submitted successfully',
                id: result.lastID
            });
        }
    } catch (error) {
        console.error('Error submitting rating:', error);
        res.status(500).json({ error: 'Failed to submit rating' });
    }
});

// Get all ratings for a road
router.get('/road/:roadId', async (req, res) => {
    try {
        const { roadId } = req.params;

        const ratings = await dbAll(`
            SELECT 
                rt.id,
                rt.rating,
                rt.comment,
                rt.created_at,
                u.name as user_name
            FROM ratings rt
            JOIN users u ON rt.user_id = u.id
            WHERE rt.road_id = ?
            ORDER BY rt.created_at DESC
        `, [roadId]);

        // Calculate average
        const avgResult = await dbGet(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM ratings WHERE road_id = ?',
            [roadId]
        );

        res.json({
            ratings,
            average: avgResult.avg_rating ? Math.round(avgResult.avg_rating * 10) / 10 : 0,
            count: avgResult.count
        });
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ error: 'Failed to fetch ratings' });
    }
});

// Delete user's rating (requires auth)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const rating = await dbGet('SELECT id FROM ratings WHERE id = ? AND user_id = ?', [id, user_id]);

        if (!rating) {
            return res.status(404).json({ error: 'Rating not found or unauthorized' });
        }

        await dbRun('DELETE FROM ratings WHERE id = ?', [id]);
        res.json({ message: 'Rating deleted successfully' });
    } catch (error) {
        console.error('Error deleting rating:', error);
        res.status(500).json({ error: 'Failed to delete rating' });
    }
});

module.exports = router;
