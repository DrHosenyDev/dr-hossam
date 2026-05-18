import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcrypt';

const dbPath = path.join(process.cwd(), 'clinic.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initDB() {
  console.log('Initializing Database...');

  // 1. Users Table (Doctors, Secretaries, Admins)
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('doctor', 'secretary', 'admin')),
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. Patients Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      serial_number INTEGER UNIQUE, -- Auto-generated sequential number (1, 2, 3...)
      medical_id TEXT, -- Optional manual file number (for insurance)
      gender TEXT NOT NULL,
      phone TEXT,
      dob TEXT,
      age INTEGER,
      address TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 3. Appointments Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER,
      date TEXT NOT NULL, -- Stored as YYYY-MM-DD
      time TEXT NOT NULL, -- Stored as HH:MM
      notes TEXT,
      status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'completed', 'cancelled', 'no_show', 'waiting', 'in_progress', 'ready_to_see_doctor')),
      type TEXT DEFAULT 'checkup',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // 4. Medical Records Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      appointment_id INTEGER,
      doctor_id INTEGER,
      visit_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      -- Ocular Measurements
      visual_acuity_re TEXT,
      visual_acuity_le TEXT,
      iop_re TEXT,
      iop_le TEXT,
      blood_pressure TEXT,
      blood_sugar TEXT,

      -- JSON Data Columns
      history_json TEXT,
      exam_json TEXT,
      refraction_json TEXT,
      auto_ref_json TEXT,
      plan_json TEXT,
      diagnosis TEXT,
      prescription TEXT, 
      follow_up_date TEXT,
      follow_up_time TEXT,
      
      labs_ordered TEXT, -- Added for ordering investigations

      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // 5. Investigations/Images Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS investigations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_id INTEGER NOT NULL,
      patient_id INTEGER NOT NULL,
      file_path TEXT NOT NULL,
      file_type TEXT,
      notes TEXT,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (record_id) REFERENCES records(id) ON DELETE CASCADE,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
    )
  `);

  // 6. Reports Table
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

  console.log('Database tables created.');
  seedUsers();
}

function seedUsers() {
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@clinic.com');

  if (!adminExists) {
    console.log('Seeding initial users...');
    const hash = bcrypt.hashSync('admin123', 10); // Default password

    db.prepare(`
      INSERT INTO users (email, password_hash, role, name)
      VALUES (?, ?, ?, ?)
    `).run('admin@clinic.com', hash, 'admin', 'System Admin');

    db.prepare(`
      INSERT INTO users (email, password_hash, role, name)
      VALUES (?, ?, ?, ?)
    `).run('doctor@clinic.com', hash, 'doctor', 'Dr. Hossam');

    db.prepare(`
      INSERT INTO users (email, password_hash, role, name)
      VALUES (?, ?, ?, ?)
    `).run('secretary@clinic.com', hash, 'secretary', 'Receptionist');

    console.log('Users seeded. Default password is "admin123"');
  }
}

export default db;
