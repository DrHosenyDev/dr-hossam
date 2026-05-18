# Database Migrations

Place migration scripts here. They run automatically during deployment (`node deploy.js`).

## Rules
1. Name files with a date prefix: `YYYY-MM-DD_description.js`
2. Use `ALTER TABLE ... ADD COLUMN` to add new fields — **never DROP or DELETE**
3. Always wrap in try/catch to handle "column already exists" errors
4. Each migration must be **idempotent** (safe to run multiple times)

## Example
```javascript
const Database = require('better-sqlite3');
const db = new Database('clinic.db');

try {
    db.prepare("ALTER TABLE patients ADD COLUMN nationality TEXT").run();
    console.log("✅ Added column: nationality");
} catch (e) {
    if (e.message.includes('duplicate column')) {
        console.log("⏭ Column nationality already exists, skipping.");
    } else {
        throw e;
    }
}
```
