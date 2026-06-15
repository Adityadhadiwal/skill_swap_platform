const express = require('express');
const db = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Get Leaderboard ──────────────────────────────────────────────────────────
router.get('/', protect, (req, res) => {
    const { period = 'all' } = req.query;

    const users = db.prepare(`
    SELECT u.id, u.name, u.avatar, u.color, u.swap_points, u.completed_swaps, u.rating, u.streak, u.tier, u.level
    FROM users u
    ORDER BY u.swap_points DESC, u.completed_swaps DESC, u.rating DESC
    LIMIT 50
  `).all();

    const ranked = users.map((u, idx) => {
        const badges = db.prepare('SELECT badge FROM user_badges WHERE user_id = ?').all(u.id).map(r => r.badge);
        const skills_offer = db.prepare(`
      SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id = s.id WHERE us.user_id = ? AND us.type = 'OFFER' LIMIT 3
    `).all(u.id).map(r => r.name);
        return { ...u, rank: idx + 1, badges, skills_offer, isCurrentUser: u.id === req.user.id };
    });

    res.json(ranked);
});

module.exports = router;
