const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Submit Review ────────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
    try {
        const { session_id, reviewee_id, rating, comment } = req.body;

        // Validate session
        const session = await get('SELECT * FROM sessions WHERE id=?', [session_id]);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.status !== 'completed') return res.status(400).json({ error: 'Session must be completed to review.' });

        // Check if already reviewed
        const existing = await get('SELECT id FROM reviews WHERE session_id=? AND reviewer_id=?', [session_id, req.user.id]);
        if (existing) return res.status(400).json({ error: 'You have already reviewed this session.' });

        const id = uuidv4();
        await run(
            `INSERT INTO reviews (id, session_id, reviewer_id, reviewee_id, rating, comment) VALUES (?,?,?,?,?,?)`,
            [id, session_id, req.user.id, reviewee_id, rating, comment]
        );

        // Update user average rating
        const stats = await get('SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE reviewee_id=?', [reviewee_id]);
        await run('UPDATE users SET rating=? WHERE id=?', [stats.avg.toFixed(1), reviewee_id]);

        res.status(201).json({ id, rating, comment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to submit review.' });
    }
});

// ─── Get User Reviews ─────────────────────────────────────────────────────────
router.get('/user/:userId', async (req, res) => {
    try {
        const reviews = await all(
            `SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
       FROM reviews r JOIN users u ON r.reviewer_id = u.id
       WHERE r.reviewee_id = ? ORDER BY r.created_at DESC`,
            [req.params.userId]
        );
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch reviews.' });
    }
});

module.exports = router;
