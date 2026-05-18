const db = require('better-sqlite3')('clinic.db');

try {
    console.log('Migrating records table...');
    db.exec(`
    ALTER TABLE records ADD COLUMN appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL;
  `);
    console.log('Migration successful: appointment_id added to records.');
} catch (error) {
    if (error.message.includes('duplicate column name')) {
        console.log('Column appointment_id already exists.');
    } else {
        console.error('Migration failed:', error);
    }
}
