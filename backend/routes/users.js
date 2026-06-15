const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../database');
const { protect } = require('../middleware/auth');

const router = express.Router();

async function getFullUser(userId, currentUserId = null) {
    const user = await get(
        `SELECT id,name,email,avatar,color,bio,location,swap_points,level,tier,online,rating,completed_swaps,streak,response_time,created_at FROM users WHERE id=?`,
        [userId]
    );
    if (!user) return null;

    const skills_offer = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='OFFER'`, [userId])).map(r => r.name);
    const skills_want = (await all(`SELECT s.name FROM user_skills us JOIN skills s ON us.skill_id=s.id WHERE us.user_id=? AND us.type='WANT'`, [userId])).map(r => r.name);
    const badges = (await all('SELECT badge FROM user_badges WHERE user_id=?', [userId])).map(r => r.badge);
    const availability = (await all('SELECT slot FROM user_availability WHERE user_id=?', [userId])).map(r => r.slot);
    const languages = (await all('SELECT language FROM user_languages WHERE user_id=?', [userId])).map(r => r.language);

    let alreadyMatched = false;
    if (currentUserId && currentUserId !== userId) {
        const match = await get(
            `SELECT id FROM matches WHERE (requester_id=? AND receiver_id=?) OR (requester_id=? AND receiver_id=?)`,
            [currentUserId, userId, userId, currentUserId]
        );
        alreadyMatched = !!match;
    }

    return { ...user, skills_offer, skills_want, badges, availability, languages, alreadyMatched };
}

// ─── Browse Users ─────────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
    try {
        const { search = '', category = 'all', filter = 'all' } = req.query;
        const rows = await all('SELECT id FROM users WHERE id != ?', [req.user.id]);
        let fullUsers = await Promise.all(rows.map(r => getFullUser(r.id, req.user.id)));
        fullUsers = fullUsers.filter(Boolean);

        if (search.trim()) {
            const q = search.toLowerCase();
            fullUsers = fullUsers.filter(u =>
                u.name.toLowerCase().includes(q) ||
                u.skills_offer.some(s => s.toLowerCase().includes(q)) ||
                u.skills_want.some(s => s.toLowerCase().includes(q)) ||
                (u.bio || '').toLowerCase().includes(q)
            );
        }

        if (category !== 'all') {
            const cat = category.toLowerCase().replace(/[^\w\s]/g, '').trim();
            fullUsers = fullUsers.filter(u =>
                u.skills_offer.some(s => s.toLowerCase().includes(cat)) ||
                u.skills_want.some(s => s.toLowerCase().includes(cat))
            );
        }

        if (filter === 'online') fullUsers = fullUsers.filter(u => u.online === 1);

        res.json(fullUsers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch users.' });
    }
});

// ─── Get Single User ──────────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
    try {
        const user = await getFullUser(req.params.id, req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found.' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch user.' });
    }
});

// ─── Update Profile ───────────────────────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
    if (req.params.id !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });

    try {
        const { name, bio, location, skills_offer, skills_want, availability, languages } = req.body;
        await run('UPDATE users SET name=COALESCE(?,name), bio=COALESCE(?,bio), location=COALESCE(?,location) WHERE id=?', [name, bio, location, req.user.id]);

        const upsertSkill = async (skill, type) => {
            const skillId = `s_${skill.replace(/\s+/g, '_').toLowerCase()}`;
            await run('INSERT OR IGNORE INTO skills (id,name) VALUES (?,?)', [skillId, skill]);
            await run('INSERT OR IGNORE INTO user_skills (id,user_id,skill_id,type) VALUES (?,?,?,?)', [uuidv4(), req.user.id, skillId, type]);
        };

        if (skills_offer) { await run("DELETE FROM user_skills WHERE user_id=? AND type='OFFER'", [req.user.id]); for (const s of skills_offer) await upsertSkill(s, 'OFFER'); }
        if (skills_want) { await run("DELETE FROM user_skills WHERE user_id=? AND type='WANT'", [req.user.id]); for (const s of skills_want) await upsertSkill(s, 'WANT'); }
        if (availability) { await run('DELETE FROM user_availability WHERE user_id=?', [req.user.id]); for (const a of availability) await run('INSERT INTO user_availability (id,user_id,slot) VALUES (?,?,?)', [uuidv4(), req.user.id, a]); }
        if (languages) { await run('DELETE FROM user_languages WHERE user_id=?', [req.user.id]); for (const l of languages) await run('INSERT INTO user_languages (id,user_id,language) VALUES (?,?,?)', [uuidv4(), req.user.id, l]); }

        res.json(await getFullUser(req.user.id));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update profile.' });
    }
});

module.exports = router;
