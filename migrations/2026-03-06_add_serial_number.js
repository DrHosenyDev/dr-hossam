/**
 * Migration: Assign serial numbers to existing patients
 * 
 * This assigns sequential serial numbers (1, 2, 3...) to all existing patients
 * ordered by their creation date. Safe to run multiple times.
 */

const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '..', 'clinic.db'));

try {
    // Step 1: Add serial_number column if it doesn't exist (without UNIQUE - SQLite limitation)
    try {
        db.prepare("ALTER TABLE patients ADD COLUMN serial_number INTEGER").run();
        console.log("✅ Added column: serial_number");
    } catch (e) {
        if (e.message.includes('duplicate column')) {
            console.log("⏭ Column serial_number already exists.");
        } else {
            throw e;
        }
    }

    // Step 2: Assign sequential serial numbers to patients that don't have one
    const patientsWithoutSerial = db.prepare(
        "SELECT id FROM patients WHERE serial_number IS NULL ORDER BY created_at ASC"
    ).all();

    if (patientsWithoutSerial.length > 0) {
        // Get the current max serial number
        const maxResult = db.prepare("SELECT MAX(serial_number) as max_sn FROM patients").get();
        let nextSerial = (maxResult.max_sn || 0) + 1;

        const updateStmt = db.prepare("UPDATE patients SET serial_number = ? WHERE id = ?");

        const assignAll = db.transaction(() => {
            for (const patient of patientsWithoutSerial) {
                updateStmt.run(nextSerial, patient.id);
                nextSerial++;
            }
        });

        assignAll();
        console.log(`✅ Assigned serial numbers to ${patientsWithoutSerial.length} patients.`);
    } else {
        console.log("⏭ All patients already have serial numbers.");
    }

    // Step 3: Create unique index on serial_number (if not already exists)
    try {
        db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_serial ON patients(serial_number)").run();
        console.log("✅ Created unique index on serial_number.");
    } catch (e) {
        console.log("⏭ Index already exists or could not be created:", e.message);
    }

    console.log('Migration complete.');
} catch (e) {
    console.error('❌ Migration failed:', e.message);
}
