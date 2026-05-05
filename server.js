const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// SQLite database — single file, no setup needed
const db = new Database(path.join(__dirname, 'board.db'));

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    members TEXT NOT NULL,
    description TEXT,
    contact TEXT,
    skills TEXT,
    spots TEXT DEFAULT 'Open',
    open INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS lookers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT,
    skills TEXT,
    bio TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed some example data if tables are empty
const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get();
if (projectCount.count === 0) {
  const insert = db.prepare(`
    INSERT INTO projects (title, members, description, contact, skills, spots, open)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insert.run(
    'VeloTrace — GPS bike tracker',
    'Alex R., Jordan T.',
    'A hidden, low-power cellular GPS tracker that fits inside a bike frame. Uses nRF9160 + LTE-M for independent tracking without needing a nearby phone.',
    'alex.r@ucalgary.ca',
    JSON.stringify(['App dev', 'Cloud/AWS', 'React Native', 'UI/UX']),
    '2',
    1
  );
  insert.run(
    'Smart campus energy monitor',
    'Priya S.',
    'IoT sensors placed around campus buildings to track and visualize real-time energy usage and suggest optimizations.',
    'priya.s@ucalgary.ca',
    JSON.stringify(['Embedded C', 'Data analysis', 'Web dev']),
    '3',
    1
  );
  insert.run(
    'Autonomous plant watering system',
    'Marcus L., Divya K., Yusuf A.',
    'A fully automated hydroponics system with soil sensors, a mobile app, and AI-driven watering schedules.',
    'marcus.l@ucalgary.ca',
    JSON.stringify([]),
    '0',
    0
  );
}

const lookerCount = db.prepare('SELECT COUNT(*) as count FROM lookers').get();
if (lookerCount.count === 0) {
  const insert = db.prepare(`
    INSERT INTO lookers (name, contact, skills, bio)
    VALUES (?, ?, ?, ?)
  `);
  insert.run('Sam Chen', 'sam.c@ucalgary.ca', JSON.stringify(['Embedded C', 'PCB design', 'Firmware']), '3rd year EE, experienced in STM32 and KiCad');
  insert.run('Fatima Al-Hassan', 'fatima.h@ucalgary.ca', JSON.stringify(['React Native', 'App dev', 'UI/UX']), 'Strong in mobile dev, looking for a hardware project');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Projects ────────────────────────────────────────────────────────────────

app.get('/api/projects', (req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  const projects = rows.map(r => ({
    ...r,
    skills: JSON.parse(r.skills || '[]'),
    open: r.open === 1
  }));
  res.json(projects);
});

app.post('/api/projects', (req, res) => {
  const { title, members, description, contact, skills, spots, open } = req.body;
  if (!title || !members) {
    return res.status(400).json({ error: 'Title and members are required' });
  }
  const stmt = db.prepare(`
    INSERT INTO projects (title, members, description, contact, skills, spots, open)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    title,
    members,
    description || '',
    contact || '',
    JSON.stringify(skills || []),
    spots || 'Open',
    open ? 1 : 0
  );
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
  res.json({ ...project, skills: JSON.parse(project.skills || '[]'), open: project.open === 1 });
});

app.delete('/api/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ── Lookers ─────────────────────────────────────────────────────────────────

app.get('/api/lookers', (req, res) => {
  const rows = db.prepare('SELECT * FROM lookers ORDER BY created_at DESC').all();
  const lookers = rows.map(r => ({ ...r, skills: JSON.parse(r.skills || '[]') }));
  res.json(lookers);
});

app.post('/api/lookers', (req, res) => {
  const { name, contact, skills, bio } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const stmt = db.prepare(`
    INSERT INTO lookers (name, contact, skills, bio)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(name, contact || '', JSON.stringify(skills || []), bio || '');
  const looker = db.prepare('SELECT * FROM lookers WHERE id = ?').get(result.lastInsertRowid);
  res.json({ ...looker, skills: JSON.parse(looker.skills || '[]') });
});

app.delete('/api/lookers/:id', (req, res) => {
  db.prepare('DELETE FROM lookers WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ── Catch-all: serve the frontend ───────────────────────────────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Capstone board running on port ${PORT}`);
});
