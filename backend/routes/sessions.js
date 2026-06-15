const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Get My Sessions ──────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
    try {
        const sessions = await all(
            `SELECT s.*,
        t.name as teacher_name, t.avatar as teacher_avatar,
        l.name as learner_name, l.avatar as learner_avatar
       FROM sessions s
       JOIN users t ON s.teacher_id = t.id
       JOIN users l ON s.learner_id = l.id
       WHERE s.teacher_id = ? OR s.learner_id = ?
       ORDER BY s.date ASC, s.time ASC`,
            [req.user.id, req.user.id]
        );
        res.json(sessions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch sessions.' });
    }
});

// ─── Book Session ─────────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
    try {
        const { teacher_id, skill_id, topic, date, time, duration = 60, type = 'video' } = req.body;

        if (!teacher_id || !topic || !date || !time) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check availability (simplified: just check if slot is taken)
        const existing = await get(
            `SELECT id FROM sessions WHERE teacher_id=? AND date=? AND time=? AND status != 'cancelled'`,
            [teacher_id, date, time]
        );
        if (existing) return res.status(400).json({ error: 'Teacher is busy at this time.' });

        const id = uuidv4();
        await run(
            `INSERT INTO sessions (id, teacher_id, learner_id, skill_id, topic, date, time, duration, type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming')`,
            [id, teacher_id, req.user.id, skill_id, topic, date, time, duration, type]
        );

        const session = await get(
            `SELECT s.*, t.name as teacher_name, t.avatar as teacher_avatar
       FROM sessions s JOIN users t ON s.teacher_id = t.id WHERE s.id = ?`,
            [id]
        );

        // Notify teacher
        await run(`INSERT INTO notifications (id,user_id,type,title,body) VALUES (?,?,?,?,?)`,
            [uuidv4(), teacher_id, 'session', '📅 New Session Booked', `${req.user.name} booked a session: ${topic}`]);

        res.status(201).json(session);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to book session.' });
    }
});

// ─── Update Session Status ────────────────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
    try {
        const { status } = req.body; // 'confirmed', 'completed', 'cancelled'
        const session = await get('SELECT * FROM sessions WHERE id=?', [req.params.id]);

        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.teacher_id !== req.user.id && session.learner_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await run('UPDATE sessions SET status=? WHERE id=?', [status, req.params.id]);

        // Notify other party
        const otherId = session.teacher_id === req.user.id ? session.learner_id : session.teacher_id;
        await run(`INSERT INTO notifications (id,user_id,type,title,body) VALUES (?,?,?,?,?)`,
            [uuidv4(), otherId, 'session', '📅 Session Update', `Session '${session.topic}' was ${status}`]);

        res.json({ id: req.params.id, status });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update session.' });
    }
});

module.exports = router;
