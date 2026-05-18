const db = require('better-sqlite3')('clinic.db');
db.pragma('foreign_keys = ON');

try {
    // 1. Get a patient ID
    const patient = db.prepare('SELECT id FROM patients LIMIT 1').get();
    if (!patient) {
        db.prepare("INSERT INTO patients (full_name, gender) VALUES ('Test', 'Male')").run();
    }
    const patient_id = patient ? patient.id : 1;
    console.log('Testing INSERT with patient_id:', patient_id);

    // 2. Prepare dummy data
    const history = JSON.stringify({ note: "test" });
    const exam = JSON.stringify({ od: "test" });
    const refraction = JSON.stringify({ sph: "0.00" });
    const diagnosis = JSON.stringify(["test"]);
    const plan = JSON.stringify({ goal: "test" });
    const prescription = "Test Rx";
    const follow_up = null;

    // 3. Test Bad Appointment ID (Empty String)
    console.log('Attempting INSERT with appointment_id = "" ...');
    const stmt = db.prepare(`
        INSERT INTO records (
            appointment_id, patient_id, 
            history_json, exam_json, 
            iop_re, iop_le, 
            refraction_json, diagnosis, plan_json, 
            prescription, follow_up_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    try {
        stmt.run(
            "", // BAD: Empty string for INTEGER FK
            patient_id,
            history, exam,
            "12", "12",
            refraction, diagnosis, plan,
            prescription, follow_up
        );
        console.log('INSERT with "" succeeded (Unexpected!)');
    } catch (e) {
        console.log('INSERT with "" EXPECTEDLY FAILED:', e.message);
    }

    // 4. Test Good Appointment ID (null)
    console.log('Attempting INSERT with appointment_id = null ...');
    try {
        stmt.run(
            null, // GOOD
            patient_id,
            history, exam,
            "12", "12",
            refraction, diagnosis, plan,
            prescription, follow_up
        );
        console.log('INSERT with null succeeded!');
    } catch (e) {
        console.error('INSERT with null FAILED:', e.message);
    }

} catch (error) {
    console.error('Script Error:', error);
}
