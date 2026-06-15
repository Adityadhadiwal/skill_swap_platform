const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Get Conversations ────────────────────────────────────────────────────────
router.get('/conversations', protect, async (req, res) => {
    try {
        const convs = await all(
            `SELECT c.id, c.match_id, c.created_at,
        u.id as partner_id, u.name, u.avatar, u.color, u.online,
        (SELECT content FROM messages WHERE conversation_id=c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages WHERE conversation_id=c.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
        (SELECT COUNT(*) FROM messages WHERE conversation_id=c.id AND is_read=0 AND sender_id!=?) as unread
       FROM conversations c
       JOIN matches m ON c.match_id=m.id
       JOIN users u ON (u.id = CASE WHEN m.requester_id=? THEN m.receiver_id ELSE m.requester_id END)
       WHERE m.requester_id=? OR m.receiver_id=?
       ORDER BY last_message_at DESC`,
            [req.user.id, req.user.id, req.user.id, req.user.id]
        );
        res.json(convs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch conversations.' });
    }
});

// ─── Get Messages ─────────────────────────────────────────────────────────────
router.get('/messages/:conversationId', protect, async (req, res) => {
    try {
        const conv = await get(
            `SELECT c.id FROM conversations c JOIN matches m ON c.match_id=m.id
       WHERE c.id=? AND (m.requester_id=? OR m.receiver_id=?)`,
            [req.params.conversationId, req.user.id, req.user.id]
        );
        if (!conv) return res.status(403).json({ error: 'Not authorized.' });

        await run('UPDATE messages SET is_read=1 WHERE conversation_id=? AND sender_id!=?', [req.params.conversationId, req.user.id]);

        const messages = await all(
            `SELECT m.id, m.content, m.type, m.is_read, m.created_at, m.sender_id,
        u.name as sender_name, u.avatar as sender_avatar, u.color as sender_color
       FROM messages m JOIN users u ON m.sender_id=u.id
       WHERE m.conversation_id=? ORDER BY m.created_at ASC LIMIT 100`,
            [req.params.conversationId]
        );
        res.json(messages);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch messages.' });
    }
});

// ─── Send Message (REST) ──────────────────────────────────────────────────────
router.post('/messages', protect, async (req, res) => {
    try {
        const { conversation_id, content, type = 'text' } = req.body;
        if (!conversation_id || !content) return res.status(400).json({ error: 'conversation_id and content are required.' });

        const conv = await get(
            `SELECT c.id FROM conversations c JOIN matches m ON c.match_id=m.id WHERE c.id=? AND (m.requester_id=? OR m.receiver_id=?)`,
            [conversation_id, req.user.id, req.user.id]
        );
        if (!conv) return res.status(403).json({ error: 'Not authorized.' });

        const msgId = uuidv4();
        const now = new Date().toISOString();
        await run('INSERT INTO messages (id,conversation_id,sender_id,content,type,created_at) VALUES (?,?,?,?,?,?)',
            [msgId, conversation_id, req.user.id, content, type, now]);

        const message = await get(
            `SELECT m.id, m.content, m.type, m.is_read, m.created_at, m.sender_id,
        u.name as sender_name, u.avatar as sender_avatar, u.color as sender_color
       FROM messages m JOIN users u ON m.sender_id=u.id WHERE m.id=?`, [msgId]
        );
        res.status(201).json(message);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to send message.' });
    }
});

module.exports = router;
