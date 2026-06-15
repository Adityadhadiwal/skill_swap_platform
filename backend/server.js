const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// ─── Initialize DB (creates tables + seeds) ───────────────────────────────────
const db = require('./database');

// ─── Express App Setup ────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST']
    }
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/notifications', require('./routes/notifications'));

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'SkillSwap API is running 🚀', timestamp: new Date().toISOString() });
});

// ─── Socket.io Real-Time Chat ─────────────────────────────────────────────────
const { verify } = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'skillswap_super_secret_key_2024';
const { v4: uuidv4 } = require('uuid');

// Map: userId → socketId
const onlineUsers = new Map();

io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
        const decoded = verify(token, JWT_SECRET);
        socket.user = decoded;
        next();
    } catch (e) {
        next(new Error('Invalid token'));
    }
});

io.on('connection', (socket) => {
    const userId = socket.user.id;
    onlineUsers.set(userId, socket.id);

    // Mark online
    db.prepare('UPDATE users SET online = 1 WHERE id = ?').run(userId);
    io.emit('user_online', { userId, online: true });

    console.log(`🔌 User connected: ${socket.user.name} (${userId})`);

    // ── Join a conversation room ────────────────────────────────────────────────
    socket.on('join_conversation', (conversationId) => {
        socket.join(`conv_${conversationId}`);
        console.log(`💬 ${socket.user.name} joined conversation ${conversationId}`);
    });

    // ── Send a message ─────────────────────────────────────────────────────────
    socket.on('send_message', ({ conversation_id, content, type = 'text' }) => {
        if (!conversation_id || !content) return;

        // Verify user is part of this conversation
        const conv = db.prepare(`
      SELECT c.id FROM conversations c
      JOIN matches m ON c.match_id = m.id
      WHERE c.id = ? AND (m.requester_id = ? OR m.receiver_id = ?)
    `).get(conversation_id, userId, userId);

        if (!conv) return;

        const msgId = uuidv4();
        const now = new Date().toISOString();
        db.prepare('INSERT INTO messages (id, conversation_id, sender_id, content, type, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(msgId, conversation_id, userId, content, type, now);

        const message = {
            id: msgId,
            conversation_id,
            content,
            type,
            sender_id: userId,
            sender_name: socket.user.name,
            is_read: 0,
            created_at: now
        };

        // Emit to all users in the conversation room
        io.to(`conv_${conversation_id}`).emit('new_message', message);
    });

    // ── Typing indicator ───────────────────────────────────────────────────────
    socket.on('typing', ({ conversation_id, isTyping }) => {
        socket.to(`conv_${conversation_id}`).emit('user_typing', {
            userId,
            name: socket.user.name,
            isTyping
        });
    });

    // ── Mark messages as read ──────────────────────────────────────────────────
    socket.on('mark_read', ({ conversation_id }) => {
        db.prepare('UPDATE messages SET is_read = 1 WHERE conversation_id = ? AND sender_id != ?')
            .run(conversation_id, userId);
        socket.to(`conv_${conversation_id}`).emit('messages_read', { conversation_id, by: userId });
    });

    // ── Disconnect ─────────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
        onlineUsers.delete(userId);
        db.prepare('UPDATE users SET online = 0 WHERE id = ?').run(userId);
        io.emit('user_online', { userId, online: false });
        console.log(`🔌 User disconnected: ${socket.user.name}`);
    });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log('');
    console.log('╔══════════════════════════════════════════════╗');
    console.log('║    🚀 SkillSwap Backend Running!              ║');
    console.log(`║    🌐 API:      http://localhost:${PORT}/api     ║`);
    console.log(`║    ⚡ Sockets:  ws://localhost:${PORT}           ║`);
    console.log(`║    💾 Database: skillswap.db (SQLite)         ║`);
    console.log('╚══════════════════════════════════════════════╝');
    console.log('');
});
