/**
 * Migration Template
 * 
 * Copy this file and rename it to: YYYY-MM-DD_description.js
 * Example: 2026-03-06_add_nationality_to_patients.js
 * 
 * The deploy script will automatically run all .js files in this folder.
 */

const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '..', 'clinic.db'));

try {
    // ── Add your migration here ─────────────────────────────────────
    // Example: Add a new column
    // db.prepare("ALTER TABLE patients ADD COLUMN nationality TEXT").run();
    // console.log("✅ Added column: nationality");

    // Example: Add a new table
    // db.exec(`
    //   CREATE TABLE IF NOT EXISTS some_new_table (
    //     id INTEGER PRIMARY KEY AUTOINCREMENT,
    //     name TEXT NOT NULL
    //   )
    // `);
    // console.log("✅ Created table: some_new_table");

    console.log('Migration complete.');
} catch (e) {
    if (e.message.includes('duplicate column')) {
        console.log('⏭ Already applied, skipping.');
    } else {
        console.error('❌ Migration failed:', e.message);
    }
}
