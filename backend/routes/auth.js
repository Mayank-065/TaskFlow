const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db');
const { JWT_SECRET, auth } = require('../middleware');

const router = express.Router();
const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6'];

router.post('/signup', (req, res) => {
  const db = getDb();
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(400).json({ error: 'Email already registered' });

  const id = uuidv4();
  const hashed = bcrypt.hashSync(password, 10);
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  const isGlobalAdmin = userCount === 0 ? 1 : 0;

  db.prepare('INSERT INTO users (id, name, email, password, avatar_color, is_global_admin) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, email, hashed, color, isGlobalAdmin);
  const token = jwt.sign({ id, name, email, is_global_admin: isGlobalAdmin }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id, name, email, avatar_color: color, is_global_admin: isGlobalAdmin } });
});

router.post('/login', (req, res) => {
  const db = getDb();
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'All fields required' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, is_global_admin: user.is_global_admin }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, avatar_color: user.avatar_color, is_global_admin: user.is_global_admin } });
});

router.get('/me', auth, (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT id, name, email, avatar_color, is_global_admin, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.get('/users', auth, (req, res) => {
  const db = getDb();
  // Fetch all users to display in dropdowns
  const users = db.prepare('SELECT id, name, email, avatar_color FROM users ORDER BY name ASC').all();
  res.json(users);
});

module.exports = router;
