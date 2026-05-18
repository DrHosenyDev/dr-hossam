/**
 * Migration: Add auto_ref_json column to records table
 * 
 * This adds the auto_ref_json column for storing autorefractor readings.
 * Safe to run multiple times.
 */

const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '..', 'clinic.db'));

try {
    try {
        db.prepare("ALTER TABLE records ADD COLUMN auto_ref_json TEXT").run();
        console.log("✅ Added column: auto_ref_json");
    } catch (e) {
        if (e.message.includes('duplicate column')) {
            console.log("⏭ Column auto_ref_json already exists.");
        } else {
            throw e;
        }
    }

    console.log('Migration complete.');
} catch (e) {
    console.error('❌ Migration failed:', e.message);
}
