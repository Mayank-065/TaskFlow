const express = require('express');
const { getDb } = require('../db');
const { auth } = require('../middleware');

const router = express.Router();

router.get('/', auth, (req, res) => {
  try {
    const db = getDb();
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.user.id);
    res.json(notifications);
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.put('/read', auth, (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE notifications SET unread = 0 WHERE user_id = ?').run(req.user.id);
    res.json({ success: true });
  } catch (err) {
    console.error('Mark read error:', err);
    res.status(500).json({ error: 'Failed to mark read' });
  }
});

module.exports = router;
