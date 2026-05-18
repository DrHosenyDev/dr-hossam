
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'clinic.db');
const db = new Database(dbPath);

console.log('Migrating records table schema...');

const columns = [
    'exam_json TEXT',
    'refraction_json TEXT',
    'plan_json TEXT',
    'history_json TEXT',
    'follow_up_date TEXT'
];

columns.forEach(colDef => {
    try {
        db.prepare(`ALTER TABLE records ADD COLUMN ${colDef}`).run();
        console.log(`Added column: ${colDef.split(' ')[0]}`);
    } catch (e) {
        if (e.message.includes('duplicate column name')) {
            console.log(`Column ${colDef.split(' ')[0]} already exists.`);
        } else {
            console.error(`Error adding ${colDef}:`, e.message);
        }
    }
});

console.log('Migration complete.');
