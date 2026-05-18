
const Database = require('better-sqlite3');
const db = new Database('clinic.db');

try {
    db.prepare('ALTER TABLE patients ADD COLUMN dob TEXT').run();
    console.log('Added dob column to patients table');
} catch (e) {
    console.log('Column dob probably already exists or error:', e.message);
}
