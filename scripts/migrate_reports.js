const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../clinic.db');
const db = new Database(dbPath);

console.log('Running Reports Table Migration...');

try {
    db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER,
      type TEXT NOT NULL, -- consent, care_plan, referral, medical_report
      content TEXT NOT NULL, -- JSON string
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

    console.log('Success: Reports table created.');
} catch (error) {
    console.error('Migration failed:', error);
}
