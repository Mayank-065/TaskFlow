const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'taskflow.db');

let _db;
let _wrapper;

async function initDb() {
  const sqlJs = await initSqlJs();
  
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    _db = new sqlJs.Database(fileBuffer);
  } else {
    _db = new sqlJs.Database();
  }

  _db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar_color TEXT DEFAULT '#6366f1',
      is_global_admin BOOLEAN DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      color TEXT DEFAULT '#6366f1',
      owner_id TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_members (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      joined_at TEXT DEFAULT (datetime('now')),
      UNIQUE(project_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'todo',
      priority TEXT NOT NULL DEFAULT 'medium',
      project_id TEXT NOT NULL,
      assignee_id TEXT,
      creator_id TEXT NOT NULL,
      due_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      icon TEXT DEFAULT '🔔',
      title TEXT NOT NULL,
      desc TEXT NOT NULL,
      unread BOOLEAN DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );
`);

  try {
    _db.run('ALTER TABLE users ADD COLUMN is_global_admin BOOLEAN DEFAULT 0');
  } catch (err) {}

  _save();
  _wrapper = _makeWrapper();
  
  const userCount = _wrapper.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (userCount === 0) {
    _seedDemoData();
  }
  
  return _wrapper;
}

function _seedDemoData() {
  const bcrypt = require('bcryptjs');
  const { v4: uuidv4 } = require('uuid');
  
  const adminId = uuidv4();
  const u1 = uuidv4(), u2 = uuidv4(), u3 = uuidv4(), u4 = uuidv4();
  const p1 = uuidv4(), p2 = uuidv4(), p3 = uuidv4();
  
  // 1. Create Users
  _db.run('INSERT INTO users (id, name, email, password, avatar_color, is_global_admin) VALUES (?, ?, ?, ?, ?, ?)',
    [adminId, 'Mayank', 'mayank@demo.com', bcrypt.hashSync('demo123', 10), '#6366f1', 1]);
  _db.run('INSERT INTO users (id, name, email, password, avatar_color) VALUES (?, ?, ?, ?, ?)',
    [u1, 'Sarah Designer', 'sarah@demo.com', bcrypt.hashSync('demo123', 10), '#ec4899']);
  _db.run('INSERT INTO users (id, name, email, password, avatar_color) VALUES (?, ?, ?, ?, ?)',
    [u2, 'Mike Engineer', 'mike@demo.com', bcrypt.hashSync('demo123', 10), '#10b981']);
  _db.run('INSERT INTO users (id, name, email, password, avatar_color) VALUES (?, ?, ?, ?, ?)',
    [u3, 'Emily Product', 'emily@demo.com', bcrypt.hashSync('demo123', 10), '#f59e0b']);
  _db.run('INSERT INTO users (id, name, email, password, avatar_color) VALUES (?, ?, ?, ?, ?)',
    [u4, 'David QA', 'david@demo.com', bcrypt.hashSync('demo123', 10), '#8b5cf6']);

  // 2. Create Projects
  _db.run('INSERT INTO projects (id, name, description, color, owner_id) VALUES (?, ?, ?, ?, ?)',
    [p1, 'Website Redesign', 'Complete overhaul of the corporate marketing site', '#ec4899', adminId]);
  _db.run('INSERT INTO projects (id, name, description, color, owner_id) VALUES (?, ?, ?, ?, ?)',
    [p2, 'Mobile App MVP', 'Initial release of the iOS companion app', '#3b82f6', adminId]);
  _db.run('INSERT INTO projects (id, name, description, color, owner_id) VALUES (?, ?, ?, ?, ?)',
    [p3, 'Q3 Marketing', 'Assets and planning for the Q3 campaign', '#f59e0b', adminId]);

  // 3. Add Members
  const addMem = (pid, uid, role) => _db.run('INSERT INTO project_members (id, project_id, user_id, role) VALUES (?, ?, ?, ?)', [uuidv4(), pid, uid, role]);
  addMem(p1, adminId, 'admin'); addMem(p1, u1, 'member'); addMem(p1, u2, 'member');
  addMem(p2, adminId, 'admin'); addMem(p2, u2, 'member'); addMem(p2, u4, 'member');
  addMem(p3, adminId, 'admin'); addMem(p3, u1, 'member'); addMem(p3, u3, 'member');

  // 4. Create Tasks
  const addTask = (pid, title, status, priority, assignee, creator, desc='') => {
    _db.run('INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [uuidv4(), title, desc, status, priority, pid, assignee, creator]);
  };

  // Website Redesign (p1)
  addTask(p1, 'Create wireframes', 'done', 'high', u1, adminId);
  addTask(p1, 'Design system tokens', 'done', 'high', u1, adminId);
  addTask(p1, 'Implement homepage hero', 'review', 'high', u2, adminId);
  addTask(p1, 'Build navigation menu', 'in_progress', 'medium', u2, adminId);
  addTask(p1, 'Write about us copy', 'todo', 'low', adminId, adminId);
  addTask(p1, 'Setup CI/CD pipeline', 'done', 'high', u2, adminId);
  addTask(p1, 'Design mobile breakpoints', 'review', 'medium', u1, adminId);
  
  // Mobile App MVP (p2)
  addTask(p2, 'Setup React Native init', 'done', 'high', u2, adminId);
  addTask(p2, 'Build login screen', 'in_progress', 'high', u2, adminId);
  addTask(p2, 'Setup API endpoints', 'todo', 'high', u2, adminId);
  addTask(p2, 'Write E2E tests', 'todo', 'medium', u4, adminId);
  addTask(p2, 'App icon design', 'done', 'low', null, adminId);
  addTask(p2, 'Fix navigation bug', 'review', 'high', u2, adminId);
  
  // Q3 Marketing (p3)
  addTask(p3, 'Draft press release', 'done', 'high', u3, adminId);
  addTask(p3, 'Design ad banners', 'in_progress', 'medium', u1, adminId);
  addTask(p3, 'Approve budget', 'todo', 'high', adminId, adminId);
  addTask(p3, 'Schedule social posts', 'todo', 'low', u3, adminId);
  
  // 5. Create Notifications for Admin
  const addNotif = (uid, icon, title, desc, unread=1) => {
    _db.run('INSERT INTO notifications (id, user_id, icon, title, desc, unread) VALUES (?, ?, ?, ?, ?, ?)',
      [uuidv4(), uid, icon, title, desc, unread]);
  };
  addNotif(adminId, '✅', 'Task ready for review', 'Sarah submitted "Design mobile breakpoints" for review');
  addNotif(adminId, '🚀', 'Project milestone', 'Mobile App MVP reached 50% completion');
  addNotif(adminId, '💬', 'New comment', 'Mike left a comment on "Implement homepage hero"', 0);
  addNotif(adminId, '👋', 'Welcome!', 'Welcome to Ethara Project Management. Your workspace is ready.', 0);

  console.log('Massive Demo Data seeded! Login: mayank@demo.com / demo123');
}

function _save() {
  if (!_db) return;
  try {
    const data = _db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  } catch(e) { console.error('DB save error:', e.message); }
}

setInterval(_save, 3000);
process.on('exit', _save);

function _makeWrapper() {
  return {
    prepare: (sql) => ({
      run: (...params) => {
        const stmt = _db.prepare(sql);
        stmt.run(params.flat());
        stmt.free();
        _save();
        return { changes: _db.getRowsModified() };
      },
      get: (...params) => {
        const stmt = _db.prepare(sql);
        stmt.bind(params.flat());
        if (stmt.step()) {
          const row = stmt.getAsObject();
          stmt.free();
          return row;
        }
        stmt.free();
        return undefined;
      },
      all: (...params) => {
        const results = [];
        const stmt = _db.prepare(sql);
        stmt.bind(params.flat());
        while (stmt.step()) results.push(stmt.getAsObject());
        stmt.free();
        return results;
      }
    }),
    exec: (sql) => {
      _db.run(sql);
      _save();
    }
  };
}

function getDb() {
  if (!_wrapper) throw new Error('DB not initialized');
  return _wrapper;
}

module.exports = { initDb, getDb };
