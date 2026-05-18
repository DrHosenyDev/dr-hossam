const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../clinic.db');
const db = new Database(dbPath);

console.log('Running Vitals Table Migration...');

try {
    // Create Vitals Table
    db.exec(`
    CREATE TABLE IF NOT EXISTS vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER NOT NULL,
      blood_pressure TEXT,
      heart_rate INTEGER,
      temperature REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
    )
  `);

    console.log('Success: Vitals table created.');
} catch (error) {
    console.error('Migration failed:', error);
}
