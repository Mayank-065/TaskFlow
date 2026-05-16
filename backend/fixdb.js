const Database = require('better-sqlite3');
const db = new Database('taskflow.db');
db.prepare('UPDATE users SET name = ? WHERE email = ?').run('Mayank', 'mayank@demo.com');
console.log('Done');
