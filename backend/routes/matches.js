const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Get My Matches ──────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
    try {
        const matches = await all(
            `SELECT m.id, m.status, m.created_at,
        u.id as partner_id, u.name, u.avatar, u.color, u.online, u.rating, u.completed_swaps, u.response_time,
        (SELECT id FROM conversations WHERE match_id = m.id LIMIT 1) as conversation_id,
        (SELECT body FROM messages msg JOIN conversations conv ON msg.conversation_id = conv.id WHERE conv.match_id = m.id ORDER BY msg.created_at DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM messages msg JOIN conversations conv ON msg.conversation_id = conv.id WHERE conv.match_id = m.id AND msg.is_read = 0 AND msg.sender_id != ?) as unread_count
       FROM matches m
       JOIN users u ON (u.id = CASE WHEN m.requester_id = ? THEN m.receiver_id ELSE m.requester_id END)
       WHERE m.requester_id = ? OR m.receiver_id = ?
       ORDER BY m.created_at DESC`,
            [req.user.id, req.user.id, req.user.id, req.user.id]
        );

        const enriched = await Promise.all(matches.map(async m => {
            const skills_offer = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='OFFER'`, [m.partner_id])).map(r => r.name);
            const skills_want = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='WANT'`, [m.partner_id])).map(r => r.name);
            return { ...m, skills_offer, skills_want };
        }));

        res.json(enriched);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch matches.' });
    }
});

// ─── Send Match Request ───────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
    try {
        const { receiver_id } = req.body;
        if (!receiver_id) return res.status(400).json({ error: 'receiver_id is required.' });
        if (receiver_id === req.user.id) return res.status(400).json({ error: 'Cannot match with yourself.' });

        const existing = await get(
            `SELECT id FROM matches WHERE (requester_id=? AND receiver_id=?) OR (requester_id=? AND receiver_id=?)`,
            [req.user.id, receiver_id, receiver_id, req.user.id]
        );
        if (existing) return res.status(400).json({ error: 'Match already exists.' });

        const matchId = uuidv4();
        await run('INSERT INTO matches (id,requester_id,receiver_id,status) VALUES (?,?,?,?)', [matchId, req.user.id, receiver_id, 'active']);

        const convId = uuidv4();
        await run('INSERT INTO conversations (id,match_id) VALUES (?,?)', [convId, matchId]);

        const requester = await get('SELECT name FROM users WHERE id=?', [req.user.id]);
        await run(`INSERT INTO notifications (id,user_id,type,title,body) VALUES (?,?,?,?,?)`,
            [uuidv4(), receiver_id, 'match', '🤝 New Swap Request!', `${requester?.name || 'Someone'} wants to swap skills with you!`]);

        await run('UPDATE users SET swap_points = swap_points + 50 WHERE id=?', [req.user.id]);

        res.status(201).json({ id: matchId, status: 'active', conversation_id: convId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create match.' });
    }
});

// ─── Update Match Status ──────────────────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const match = await get('SELECT * FROM matches WHERE id=?', [req.params.id]);
        if (!match) return res.status(404).json({ error: 'Match not found.' });
        if (match.requester_id !== req.user.id && match.receiver_id !== req.user.id) return res.status(403).json({ error: 'Not part of this match.' });

        await run('UPDATE matches SET status=? WHERE id=?', [status, req.params.id]);

        if (status === 'completed') {
            await run('UPDATE users SET completed_swaps = completed_swaps + 1, swap_points = swap_points + 200 WHERE id IN (?,?)', [match.requester_id, match.receiver_id]);
        }

        res.json({ id: req.params.id, status });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update match.' });
    }
});

module.exports = router;
