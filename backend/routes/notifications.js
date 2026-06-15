const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Get Notifications ────────────────────────────────────────────────────────
router.get('/', protect, (req, res) => {
    const notifications = db.prepare(`
    SELECT id, type, title, body, is_read, action_url, created_at
    FROM notifications WHERE user_id = ?
    ORDER BY created_at DESC LIMIT 50
  `).all(req.user.id);

    const unreadCount = db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.id).c;

    res.json({ notifications, unreadCount });
});

// ─── Mark Single as Read ──────────────────────────────────────────────────────
router.put('/:id/read', protect, (req, res) => {
    const notif = db.prepare('SELECT * FROM notifications WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!notif) return res.status(404).json({ error: 'Notification not found.' });

    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
    res.json({ success: true });
});

// ─── Mark All as Read ─────────────────────────────────────────────────────────
router.put('/read-all', protect, (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    res.json({ success: true });
});

// ─── Delete Notification ──────────────────────────────────────────────────────
router.delete('/:id', protect, (req, res) => {
    db.prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true });
});

module.exports = router;
