const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { signToken } = require('../middleware/auth');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ─── Register ─────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required.' });
        if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

        const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) return res.status(400).json({ error: 'An account with this email already exists.' });

        const id = uuidv4();
        const hashedPassword = bcrypt.hashSync(password, 10);
        const avatar = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

        await run(
            `INSERT INTO users (id,name,email,password,avatar,swap_points,level,tier) VALUES (?,?,?,?,?,100,'New Swapper','Bronze')`,
            [id, name, email, hashedPassword, avatar]
        );
        await run(`INSERT INTO notifications (id,user_id,type,title,body) VALUES (?,?,?,?,?)`,
            [uuidv4(), id, 'system', '👋 Welcome to SkillSwap!', 'Start by adding skills you offer and want to learn!']);

        const user = await get('SELECT id,name,email,avatar,color,bio,location,swap_points,level,tier FROM users WHERE id=?', [id]);
        const token = signToken(user);
        res.status(201).json({ user, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed.' });
    }
});

// ─── Login ────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

        const user = await get('SELECT * FROM users WHERE email=?', [email]);
        if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

        const valid = bcrypt.compareSync(password, user.password);
        if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

        await run('UPDATE users SET online=1 WHERE id=?', [user.id]);

        // Get skills
        const skills_offer = (await all(
            `SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='OFFER'`, [user.id]
        )).map(r => r.name);
        const skills_want = (await all(
            `SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='WANT'`, [user.id]
        )).map(r => r.name);

        const { password: _pw, ...safeUser } = user;
        const token = signToken(safeUser);
        res.json({ user: { ...safeUser, skills_offer, skills_want }, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed.' });
    }
});

// ─── Get Current User ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
    try {
        const user = await get(
            'SELECT id,name,email,avatar,color,bio,location,swap_points,level,tier,online,rating,completed_swaps,streak,response_time,created_at FROM users WHERE id=?',
            [req.user.id]
        );
        if (!user) return res.status(404).json({ error: 'User not found.' });

        const skills_offer = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='OFFER'`, [req.user.id])).map(r => r.name);
        const skills_want = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='WANT'`, [req.user.id])).map(r => r.name);
        const badges = (await all('SELECT badge FROM user_badges WHERE user_id=?', [req.user.id])).map(r => r.badge);
        const availability = (await all('SELECT slot FROM user_availability WHERE user_id=?', [req.user.id])).map(r => r.slot);
        const languages = (await all('SELECT language FROM user_languages WHERE user_id=?', [req.user.id])).map(r => r.language);

        res.json({ ...user, skills_offer, skills_want, badges, availability, languages });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to get user.' });
    }
});

// ─── Logout ───────────────────────────────────────────────────────────────────
router.post('/logout', protect, async (req, res) => {
    await run('UPDATE users SET online=0 WHERE id=?', [req.user.id]);
    res.json({ message: 'Logged out successfully.' });
});

module.exports = router;
