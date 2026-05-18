const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'clinic.db');
const db = new Database(dbPath);

try {
    console.log('Migrating: Adding notes column to appointments table...');
    db.prepare('ALTER TABLE appointments ADD COLUMN notes TEXT').run();
    console.log('Migration successful: notes column added.');
} catch (error) {
    if (error.message.includes('duplicate column name')) {
        console.log('Migration skipped: notes column already exists.');
    } else {
        console.error('Migration failed:', error);
    }
}
