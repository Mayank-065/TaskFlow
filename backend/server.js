const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

async function start() {
  await initDb();
  console.log('Database initialized');

  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/projects', require('./routes/projects'));
  app.use('/api/tasks', require('./routes/tasks'));
  app.use('/api/notifications', require('./routes/notifications'));
app.get('/api/debug-fix-name', (req, res) => {
  const db = require('./db');
  db.run("UPDATE users SET name='Mayank' WHERE email='mayank@demo.com'");
  res.send("fixed");
});

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });
  }

  const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`ETHARA.AI running on port ${PORT}`));
}

start().catch(console.error);
