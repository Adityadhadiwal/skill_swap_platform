const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'skillswap.db');

// Open persistent database
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) console.error('❌ DB open error:', err);
    else console.log('💾 Database connected:', DB_PATH);
});

// ─── Synchronous-style promise helpers ──────────────────────────────────────

function run(sql, params = []) {
    return new Promise((res, rej) =>
        db.run(sql, params, function (err) { err ? rej(err) : res({ lastID: this.lastID, changes: this.changes }); })
    );
}
function get(sql, params = []) {
    return new Promise((res, rej) =>
        db.get(sql, params, (err, row) => err ? rej(err) : res(row))
    );
}
function all(sql, params = []) {
    return new Promise((res, rej) =>
        db.all(sql, params, (err, rows) => err ? rej(err) : res(rows || []))
    );
}

// ─── Create Tables ────────────────────────────────────────────────────────────

async function initDB() {
    await run('PRAGMA foreign_keys = ON');

    await run(`CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT UNIQUE NOT NULL,
    password    TEXT NOT NULL,
    avatar      TEXT,
    color       TEXT DEFAULT 'from-purple-400 via-pink-500 to-indigo-500',
    bio         TEXT DEFAULT '',
    location    TEXT DEFAULT '',
    response_time TEXT DEFAULT '< 2 hours',
    swap_points INTEGER DEFAULT 100,
    level       TEXT DEFAULT 'New Swapper',
    tier        TEXT DEFAULT 'Bronze',
    online      INTEGER DEFAULT 0,
    rating      REAL DEFAULT 0,
    completed_swaps INTEGER DEFAULT 0,
    streak      INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now'))
  )`);

    await run(`CREATE TABLE IF NOT EXISTS skills (
    id   TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    category TEXT DEFAULT 'General'
  )`);

    await run(`CREATE TABLE IF NOT EXISTS user_skills (
    id      TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    skill_id TEXT NOT NULL,
    type    TEXT NOT NULL,
    UNIQUE(user_id, skill_id, type),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(skill_id) REFERENCES skills(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS user_badges (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, badge TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS user_availability (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, slot TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS user_languages (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, language TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS matches (
    id           TEXT PRIMARY KEY,
    requester_id TEXT NOT NULL,
    receiver_id  TEXT NOT NULL,
    status       TEXT DEFAULT 'active',
    created_at   TEXT DEFAULT (datetime('now')),
    UNIQUE(requester_id, receiver_id),
    FOREIGN KEY(requester_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(receiver_id)  REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS conversations (
    id        TEXT PRIMARY KEY,
    match_id  TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(match_id) REFERENCES matches(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS messages (
    id              TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    sender_id       TEXT NOT NULL,
    content         TEXT NOT NULL,
    type            TEXT DEFAULT 'text',
    is_read         INTEGER DEFAULT 0,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY(sender_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS sessions (
    id         TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL,
    learner_id TEXT NOT NULL,
    skill_id   TEXT,
    topic      TEXT NOT NULL,
    notes      TEXT DEFAULT '',
    date       TEXT NOT NULL,
    time       TEXT NOT NULL,
    duration   INTEGER DEFAULT 60,
    type       TEXT DEFAULT 'video',
    status     TEXT DEFAULT 'upcoming',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(learner_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS reviews (
    id          TEXT PRIMARY KEY,
    session_id  TEXT NOT NULL,
    reviewer_id TEXT NOT NULL,
    reviewee_id TEXT NOT NULL,
    rating      INTEGER NOT NULL,
    comment     TEXT DEFAULT '',
    created_at  TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(session_id)  REFERENCES sessions(id) ON DELETE CASCADE,
    FOREIGN KEY(reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY(reviewee_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await run(`CREATE TABLE IF NOT EXISTS notifications (
    id         TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL,
    type       TEXT NOT NULL,
    title      TEXT NOT NULL,
    body       TEXT NOT NULL,
    is_read    INTEGER DEFAULT 0,
    action_url TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

    await seed();
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

const skillCategoryMap = {
    'Guitar': 'Music', 'Music Theory': 'Music', 'Songwriting': 'Music', 'Piano': 'Music', 'Music Production': 'Music', 'Sound Design': 'Music',
    'Web Development': 'Tech', 'React': 'Tech', 'JavaScript': 'Tech', 'Node.js': 'Tech', 'Python': 'Tech', 'Data Science': 'Tech',
    'Machine Learning': 'Tech', 'AI': 'Tech', 'SEO': 'Tech',
    'Graphic Design': 'Art', 'Illustrator': 'Art', 'Figma': 'Art', 'Branding': 'Art', 'Video Production': 'Art', 'Animation': 'Art',
    '3D Design': 'Art', 'Photography': 'Art', 'Lightroom': 'Art', 'Photoshop': 'Art', 'Portrait Photography': 'Art', 'Video Editing': 'Art',
    'UI Design': 'Art', 'UX Design': 'Art',
    'Marketing': 'Business', 'Content Strategy': 'Business', 'Copywriting': 'Business', 'Social Media': 'Business',
    'Public Speaking': 'Business', 'Leadership': 'Business', 'Career Coaching': 'Business',
    'Spanish': 'Language', 'Mandarin': 'Language', 'French': 'Language',
    'Yoga': 'Fitness', 'Meditation': 'Fitness', 'Fitness': 'Fitness', 'Wellness Coaching': 'Fitness',
    'Cooking': 'Cooking', 'Gardening': 'Lifestyle',
    'Travel Writing': 'Writing', 'Podcasting': 'Media', 'Audio Editing': 'Media', 'Storytelling': 'Writing'
};

async function seed() {
    const count = await get('SELECT COUNT(*) as c FROM users');
    if (count.c > 0) return;

    const seedUsers = [
        { id: 'u1', name: 'Sarah Chen', email: 'sarah@example.com', pw: 'password123', avatar: 'SC', color: 'from-rose-400 via-pink-500 to-purple-500', bio: '🎸 Professional guitarist with 10+ years. Love teaching!', location: 'San Francisco, CA', rt: '< 1 hour', pts: 2400, level: 'Expert Swapper', tier: 'Gold', online: 1, rating: 4.9, swaps: 12, streak: 8, offer: ['Guitar', 'Music Theory', 'Songwriting'], want: ['Web Development', 'React', 'UI Design'], badges: ['Top Teacher', 'Fast Responder'], avail: ['Weekends', 'Evenings'], langs: ['English', 'Mandarin'] },
        { id: 'u2', name: 'Marcus Johnson', email: 'marcus@example.com', pw: 'password123', avatar: 'MJ', color: 'from-blue-400 via-cyan-500 to-indigo-500', bio: "🤖 Data scientist at a Fortune 500. Let's learn together!", location: 'New York, NY', rt: '< 2 hours', pts: 5100, level: 'Expert Swapper', tier: 'Platinum', online: 0, rating: 5.0, swaps: 24, streak: 15, offer: ['Python', 'Data Science', 'Machine Learning', 'AI'], want: ['Spanish', 'Photography', 'Travel Writing'], badges: ['Expert Swapper', 'Verified Pro'], avail: ['Weekdays', 'Mornings'], langs: ['English'] },
        { id: 'u3', name: 'Emma Rodriguez', email: 'emma@example.com', pw: 'password123', avatar: 'ER', color: 'from-purple-400 via-fuchsia-500 to-pink-500', bio: '🎨 Creative director & designer. Love bringing ideas to life!', location: 'Austin, TX', rt: '< 3 hours', pts: 1800, level: 'Pro Swapper', tier: 'Silver', online: 1, rating: 4.8, swaps: 8, streak: 5, offer: ['Graphic Design', 'Illustrator', 'Figma', 'Branding'], want: ['Piano', 'Cooking', 'Gardening'], badges: ['Creative Genius'], avail: ['Flexible'], langs: ['English', 'Spanish'] },
        { id: 'u4', name: 'Alex Kim', email: 'alex@example.com', pw: 'password123', avatar: 'AK', color: 'from-emerald-400 via-teal-500 to-cyan-500', bio: '💻 Full-stack dev. Want to combine tech and music!', location: 'Seattle, WA', rt: '< 1 hour', pts: 3200, level: 'Expert Swapper', tier: 'Gold', online: 1, rating: 4.7, swaps: 15, streak: 12, offer: ['Web Development', 'JavaScript', 'React', 'Node.js'], want: ['Guitar', 'Music Production', 'Sound Design'], badges: ['Code Wizard', 'Top Teacher'], avail: ['Evenings', 'Weekends'], langs: ['English', 'Korean'] },
        { id: 'u5', name: 'Olivia Brown', email: 'olivia@example.com', pw: 'password123', avatar: 'OB', color: 'from-amber-400 via-orange-500 to-red-500', bio: '🧘‍♀️ Certified yoga instructor. Want to grow my online presence!', location: 'Los Angeles, CA', rt: '< 4 hours', pts: 1100, level: 'New Swapper', tier: 'Bronze', online: 0, rating: 4.9, swaps: 6, streak: 3, offer: ['Yoga', 'Meditation', 'Fitness', 'Wellness Coaching'], want: ['Graphic Design', 'Video Editing', 'Social Media'], badges: ['Wellness Expert'], avail: ['Mornings'], langs: ['English'] },
        { id: 'u6', name: 'David Park', email: 'david@example.com', pw: 'password123', avatar: 'DP', color: 'from-cyan-400 via-blue-500 to-indigo-500', bio: '📸 Professional photographer for 8 years. Shot for National Geographic!', location: 'Portland, OR', rt: '< 2 hours', pts: 2100, level: 'Pro Swapper', tier: 'Silver', online: 1, rating: 4.8, swaps: 10, streak: 6, offer: ['Photography', 'Lightroom', 'Photoshop', 'Portrait Photography'], want: ['Python', 'Web Development', 'SEO'], badges: ['Top Rated'], avail: ['Weekends'], langs: ['English'] },
        { id: 'u7', name: 'Lisa Wang', email: 'lisa@example.com', pw: 'password123', avatar: 'LW', color: 'from-fuchsia-400 via-pink-500 to-rose-500', bio: '📱 Marketing strategist helping brands tell their story!', location: 'Chicago, IL', rt: '< 1 hour', pts: 4000, level: 'Expert Swapper', tier: 'Gold', online: 1, rating: 5.0, swaps: 18, streak: 20, offer: ['Marketing', 'Content Strategy', 'Copywriting'], want: ['Video Production', 'Animation', '3D Design'], badges: ['Expert Swapper', 'Fast Responder'], avail: ['Evenings', 'Weekends'], langs: ['English', 'Mandarin'] },
        { id: 'u8', name: 'Jordan Taylor', email: 'jordan@example.com', pw: 'password123', avatar: 'JT', color: 'from-lime-400 via-green-500 to-emerald-500', bio: '🎤 TEDx speaker. Want to start my own podcast!', location: 'Boston, MA', rt: '< 2 hours', pts: 2900, level: 'Pro Swapper', tier: 'Silver', online: 0, rating: 4.9, swaps: 14, streak: 9, offer: ['Public Speaking', 'Leadership', 'Career Coaching'], want: ['Podcasting', 'Audio Editing', 'Storytelling'], badges: ['Leadership Pro', 'Top Teacher'], avail: ['Mornings', 'Afternoons'], langs: ['English', 'French'] },
    ];

    // Insert all skills first
    const allSkills = new Set();
    seedUsers.forEach(u => [...u.offer, ...u.want].forEach(s => allSkills.add(s)));
    for (const skill of allSkills) {
        const skillId = `s_${skill.replace(/\s+/g, '_').toLowerCase()}`;
        const cat = skillCategoryMap[skill] || 'General';
        await run(`INSERT OR IGNORE INTO skills (id, name, category) VALUES (?, ?, ?)`, [skillId, skill, cat]);
    }

    for (const u of seedUsers) {
        const hashed = bcrypt.hashSync(u.pw, 10);
        await run(
            `INSERT INTO users (id,name,email,password,avatar,color,bio,location,response_time,swap_points,level,tier,online,rating,completed_swaps,streak) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [u.id, u.name, u.email, hashed, u.avatar, u.color, u.bio, u.location, u.rt, u.pts, u.level, u.tier, u.online, u.rating, u.swaps, u.streak]
        );
        for (const skill of u.offer) {
            const skillId = `s_${skill.replace(/\s+/g, '_').toLowerCase()}`;
            await run(`INSERT OR IGNORE INTO user_skills (id,user_id,skill_id,type) VALUES (?,?,?,'OFFER')`, [uuidv4(), u.id, skillId]);
        }
        for (const skill of u.want) {
            const skillId = `s_${skill.replace(/\s+/g, '_').toLowerCase()}`;
            await run(`INSERT OR IGNORE INTO user_skills (id,user_id,skill_id,type) VALUES (?,?,?,'WANT')`, [uuidv4(), u.id, skillId]);
        }
        for (const b of u.badges) await run(`INSERT INTO user_badges (id,user_id,badge) VALUES (?,?,?)`, [uuidv4(), u.id, b]);
        for (const a of u.avail) await run(`INSERT INTO user_availability (id,user_id,slot) VALUES (?,?,?)`, [uuidv4(), u.id, a]);
        for (const l of u.langs) await run(`INSERT INTO user_languages (id,user_id,language) VALUES (?,?,?)`, [uuidv4(), u.id, l]);
        await run(`INSERT INTO notifications (id,user_id,type,title,body) VALUES (?,?,?,?,?)`,
            [uuidv4(), u.id, 'system', '👋 Welcome to SkillSwap!', 'Start browsing people to swap skills with!']);
    }
    console.log('✅ Database seeded with 8 demo users');
}

// Initialize and export
let dbReady = false;
const readyPromise = initDB()
    .then(() => { dbReady = true; })
    .catch(err => console.error('❌ DB init error:', err));

module.exports = { db, run, get, all, readyPromise };
