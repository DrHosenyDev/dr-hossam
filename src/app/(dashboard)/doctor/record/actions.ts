'use server'

import db from '@/lib/db'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function saveMedicalRecord(formData: FormData) {
    const appointment_id = (formData.get('appointment_id') as string) || null
    const patient_id = formData.get('patient_id') as string

    // 1. History
    const history = {
        presenting_complaint: formData.get('presenting_complaint'),
        medical_history: formData.get('medical_history'),
        current_medications: formData.get('current_medications'),
        adverse_drug_reactions: formData.get('adverse_drug_reactions'),
        past_surgical_history: formData.get('past_surgical_history')
    }

    // 2. Detailed Exam Extraction
    const examKeys = [
        'va_unc', 'va_corr', 'external', 'lids', 'eom', 'nld',
        'conjunctiva', 'cornea', 'ac', 'iris', 'pupil', 'lens', 'fundus', 'disc'
    ]

    // Construct the exam_detailed JSON object
    const exam_detailed: Record<string, { od: string, os: string }> = {}

    examKeys.forEach(key => {
        exam_detailed[key] = {
            od: (formData.get(`exam_od_${key}`) as string)?.trim() || 'Normal',
            os: (formData.get(`exam_os_${key}`) as string)?.trim() || 'Normal'
        }
    })

    // Refraction
    const refraction_od = {
        sph: formData.get('ref_od_sph'),
        cyl: formData.get('ref_od_cyl'),
        axis: formData.get('ref_od_axis'),
        add: formData.get('ref_od_add'),
        va: formData.get('ref_od_va'), // Added VA
        ipd: (formData.get('ref_od_ipd') as string)?.trim() || '31'
    }
    const refraction_os = {
        sph: formData.get('ref_os_sph'),
        cyl: formData.get('ref_os_cyl'),
        axis: formData.get('ref_os_axis'),
        add: formData.get('ref_os_add'),
        va: formData.get('ref_os_va'), // Added VA
        ipd: (formData.get('ref_os_ipd') as string)?.trim() || '31'
    }

    // Package Refraction
    const refraction = { od: refraction_od, os: refraction_os }

    // Auto Ref
    const auto_ref = {
        od: {
            pre: { sph: formData.get('auto_ref_od_pre_sph'), cyl: formData.get('auto_ref_od_pre_cyl'), axis: formData.get('auto_ref_od_pre_axis') },
            post: { sph: formData.get('auto_ref_od_post_sph'), cyl: formData.get('auto_ref_od_post_cyl'), axis: formData.get('auto_ref_od_post_axis') }
        },
        os: {
            pre: { sph: formData.get('auto_ref_os_pre_sph'), cyl: formData.get('auto_ref_os_pre_cyl'), axis: formData.get('auto_ref_os_pre_axis') },
            post: { sph: formData.get('auto_ref_os_post_sph'), cyl: formData.get('auto_ref_os_post_cyl'), axis: formData.get('auto_ref_os_post_axis') }
        }
    }

    const iop_od = formData.get('iop_od')
    const iop_os = formData.get('iop_os')

    const diagnosis = formData.getAll('diagnosis') // Multi-select

    // Get investigations as raw JSON string 
    const investigationsRaw = formData.get('investigations') as string || '[]'

    let investigations: any = []
    try {
        investigations = JSON.parse(investigationsRaw)
    } catch (e) {
        console.error('Invalid investigations JSON:', e)
        investigations = []
    }

    // Plan of Care
    const plan = {
        problem: formData.get('plan_problem'),
        intervention: formData.get('plan_intervention'),
        goal: formData.get('plan_goal'),
        outcome: formData.get('plan_outcome'),
        timeframe: formData.get('plan_timeframe')
    }

    const follow_up_date = formData.get('follow_up_date') as string || null
    const follow_up_time = formData.get('follow_up_time') as string || null
    const prescription_text = formData.get('prescription_text') as string
    const patient_education = formData.get('patient_education') as string
    const labs_ordered = formData.get('labs_ordered') as string // Added

    let newRecordId: number | bigint = 0

    try {
        const stmt = db.prepare(`
            INSERT INTO records (
                appointment_id, patient_id, 
                history_json, 
                exam_json, 
                iop_re, iop_le, 
                refraction_json, 
                auto_ref_json,
                diagnosis, 
                plan_json,
                prescription, 
                follow_up_date,
                follow_up_time, 
                labs_ordered, -- Added
                visit_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)

        const result = stmt.run(
            appointment_id,
            patient_id,
            JSON.stringify(history),
            JSON.stringify(exam_detailed),
            iop_od ? String(iop_od) : null,
            iop_os ? String(iop_os) : null,
            JSON.stringify(refraction),
            JSON.stringify(auto_ref),
            JSON.stringify(diagnosis),
            JSON.stringify({ ...plan, patient_education }),
            prescription_text,
            follow_up_date,
            follow_up_time,
            labs_ordered, // Added
            new Date().toISOString()
        )

        newRecordId = result.lastInsertRowid

        // Insert Investigations
        if (investigations.length > 0) {
            const fileStmt = db.prepare(`
                INSERT INTO investigations (record_id, patient_id, file_path, file_type, notes)
                VALUES (?, ?, ?, ?, ?)
            `)

            const insertMany = db.transaction((files: any[]) => {
                for (const file of files) {
                    fileStmt.run(newRecordId, patient_id, file.url, file.type, file.name || '')
                }
            })

            insertMany(investigations)
        }

    } catch (error: any) {
        console.error('Error saving record:', error)
        return { error: error.message }
    }

    // Handle Follow Up Appointment Creation
    if (follow_up_date) {
        try {
            // Create an appointment for specified time or default to 10:00 AM
            const time = follow_up_time || '10:00'

            db.prepare(`
                INSERT INTO appointments (patient_id, date, time, status, notes)
                VALUES (?, ?, ?, ?, ?)
            `).run(
                patient_id,
                follow_up_date,
                time,
                'scheduled',
                'Follow Up (Auto-booked)'
            )
        } catch (e) {
            console.error('Failed to create follow-up:', e)
        }
    }

    // Update Appointment Status to completed
    try {
        db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run('completed', appointment_id)
    } catch (e) {
        console.error('Failed to complete appointment:', e)
    }

    // Redirect to Dashboard
    revalidatePath('/doctor')
    redirect('/doctor')
}

// Update Action
export async function updateMedicalRecord(formData: FormData) {
    const record_id = formData.get('record_id') as string
    const patient_id = formData.get('patient_id') as string

    if (!record_id) return { error: 'Record ID missing' }

    // 1. History
    const history = {
        presenting_complaint: formData.get('presenting_complaint'),
        medical_history: formData.get('medical_history'),
        current_medications: formData.get('current_medications'),
        adverse_drug_reactions: formData.get('adverse_drug_reactions'),
        past_surgical_history: formData.get('past_surgical_history')
    }

    // 2. Detailed Exam Extraction
    const examKeys = [
        'va_unc', 'va_corr', 'external', 'lids', 'eom', 'nld',
        'conjunctiva', 'cornea', 'ac', 'iris', 'pupil', 'lens', 'fundus', 'disc'
    ]

    // Construct the exam_detailed JSON object
    const exam_detailed: Record<string, { od: string, os: string }> = {}

    examKeys.forEach(key => {
        exam_detailed[key] = {
            od: (formData.get(`exam_od_${key}`) as string)?.trim() || 'Normal',
            os: (formData.get(`exam_os_${key}`) as string)?.trim() || 'Normal'
        }
    })

    // Refraction
    const refraction_od = {
        sph: formData.get('ref_od_sph'),
        cyl: formData.get('ref_od_cyl'),
        axis: formData.get('ref_od_axis'),
        add: formData.get('ref_od_add'),
        va: formData.get('ref_od_va'),
        ipd: (formData.get('ref_od_ipd') as string)?.trim() || '31'
    }
    const refraction_os = {
        sph: formData.get('ref_os_sph'),
        cyl: formData.get('ref_os_cyl'),
        axis: formData.get('ref_os_axis'),
        add: formData.get('ref_os_add'),
        va: formData.get('ref_os_va'),
        ipd: (formData.get('ref_os_ipd') as string)?.trim() || '31'
    }

    // Package Refraction
    const refraction = { od: refraction_od, os: refraction_os }

    // Auto Ref
    const auto_ref = {
        od: {
            pre: { sph: formData.get('auto_ref_od_pre_sph'), cyl: formData.get('auto_ref_od_pre_cyl'), axis: formData.get('auto_ref_od_pre_axis') },
            post: { sph: formData.get('auto_ref_od_post_sph'), cyl: formData.get('auto_ref_od_post_cyl'), axis: formData.get('auto_ref_od_post_axis') }
        },
        os: {
            pre: { sph: formData.get('auto_ref_os_pre_sph'), cyl: formData.get('auto_ref_os_pre_cyl'), axis: formData.get('auto_ref_os_pre_axis') },
            post: { sph: formData.get('auto_ref_os_post_sph'), cyl: formData.get('auto_ref_os_post_cyl'), axis: formData.get('auto_ref_os_post_axis') }
        }
    }

    const iop_od = formData.get('iop_od')
    const iop_os = formData.get('iop_os')

    const diagnosis = formData.getAll('diagnosis')

    // Get investigations as raw JSON string
    const investigationsRaw = formData.get('investigations') as string || '[]'

    let investigations: any = []
    try {
        investigations = JSON.parse(investigationsRaw)
    } catch (e) {
        console.error('Invalid investigations JSON:', e)
    }

    // Plan of Care
    const plan = {
        problem: formData.get('plan_problem'),
        intervention: formData.get('plan_intervention'),
        goal: formData.get('plan_goal'),
        outcome: formData.get('plan_outcome'),
        timeframe: formData.get('plan_timeframe')
    }

    const follow_up_date = formData.get('follow_up_date') as string || null
    const follow_up_time = formData.get('follow_up_time') as string || null
    const prescription_text = formData.get('prescription_text') as string
    const patient_education = formData.get('patient_education') as string
    const labs_ordered = formData.get('labs_ordered') as string

    // Update medical_records
    try {
        const stmt = db.prepare(`
            UPDATE records 
            SET 
                history_json = ?,
                exam_json = ?,
                iop_re = ?, iop_le = ?, -- Corrected column names (re/le)
                refraction_json = ?,
                auto_ref_json = ?,
                diagnosis = ?,
                plan_json = ?,
                prescription = ?,
                follow_up_date = ?,
                follow_up_time = ?,
                labs_ordered = ? -- Added
            WHERE id = ?
        `)

        stmt.run(
            JSON.stringify(history),
            JSON.stringify(exam_detailed),
            iop_od ? String(iop_od) : null,
            iop_os ? String(iop_os) : null,
            JSON.stringify(refraction),
            JSON.stringify(auto_ref),
            JSON.stringify(diagnosis),
            JSON.stringify({ ...plan, patient_education }),
            prescription_text,
            follow_up_date,
            follow_up_time,
            labs_ordered, // Added
            record_id
        )

        // Update Investigations: Delete old and re-insert
        // This handles additions and removals effectively
        db.prepare('DELETE FROM investigations WHERE record_id = ?').run(record_id)

        if (investigations.length > 0) {
            const fileStmt = db.prepare(`
                INSERT INTO investigations (record_id, patient_id, file_path, file_type, notes)
                VALUES (?, ?, ?, ?, ?)
            `)

            const insertMany = db.transaction((files: any[]) => {
                for (const file of files) {
                    fileStmt.run(record_id, patient_id, file.url, file.type, file.name || '')
                }
            })

            insertMany(investigations)
        }

    } catch (error: any) {
        console.error('Error updating record:', error)
        return { error: error.message }
    }

    // If this is a "Continue & Complete" action, mark the appointment as completed
    const complete_appointment_id = formData.get('complete_appointment_id') as string
    if (complete_appointment_id) {
        try {
            db.prepare('UPDATE appointments SET status = ? WHERE id = ?')
                .run('completed', complete_appointment_id)
        } catch (e) {
            console.error('Failed to complete appointment on update:', e)
        }

        // Revalidate and redirect to doctor dashboard
        revalidatePath('/doctor')
        redirect('/doctor')
    }

    // Redirect to Record Detail
    revalidatePath(`/doctor/records/${record_id}`)
    redirect(`/doctor/records/${record_id}`)
}
