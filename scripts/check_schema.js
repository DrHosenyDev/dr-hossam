const db = require('better-sqlite3')('clinic.db');

try {
    const table = db.prepare("PRAGMA table_info(records)").all();
    console.log('Records Table Schema:', JSON.stringify(table, null, 2));

    const hasApptId = table.some(col => col.name === 'appointment_id');
    console.log('Has appointment_id column:', hasApptId);
} catch (error) {
    console.error('Error checking schema:', error);
}
