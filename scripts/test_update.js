const db = require('better-sqlite3')('clinic.db');

try {
    // 1. Get a record ID
    const record = db.prepare('SELECT id FROM records LIMIT 1').get();
    if (!record) {
        console.log('No records found to test update.');
        process.exit(0);
    }
    const record_id = record.id;
    console.log('Testing update on record ID:', record_id);

    // 2. Prepare dummy data
    const history = JSON.stringify({ note: "test" });
    const exam = JSON.stringify({ od: "test" });
    const refraction = JSON.stringify({ sph: "0.00" });
    const diagnosis = JSON.stringify(["test"]);
    const plan = JSON.stringify({ goal: "test", patient_education: "edu" });
    const prescription = "Test Rx";
    const follow_up = "2025-01-01";
    const iop_od = "12";
    const iop_os = "12";

    // 3. Run Update
    const stmt = db.prepare(`
        UPDATE records 
        SET 
            history_json = ?,
            exam_json = ?,
            iop_re = ?, iop_le = ?, 
            refraction_json = ?,
            diagnosis = ?,
            plan_json = ?,
            prescription = ?,
            follow_up_date = ?
        WHERE id = ?
  `);

    stmt.run(
        history,
        exam,
        iop_od,
        iop_os,
        refraction,
        diagnosis,
        plan,
        prescription,
        follow_up,
        record_id
    );

    console.log('Update successful!');

} catch (error) {
    console.error('Update FAILED:', error);
}
