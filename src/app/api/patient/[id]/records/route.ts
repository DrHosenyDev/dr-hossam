import db from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params

    try {
        const records = db.prepare(`
            SELECT r.*, 
                   p.full_name as patient_name,
                   p.serial_number as patient_serial_number
            FROM records r
            JOIN patients p ON r.patient_id = p.id
            WHERE r.patient_id = ?
            ORDER BY r.created_at DESC
        `).all(id) as any[]

        const parsed = records.map(r => {
            let diagnosisList: string[] = []
            try {
                const d = JSON.parse(r.diagnosis || '[]')
                diagnosisList = Array.isArray(d) ? d : []
            } catch { diagnosisList = [] }

            let exam = {}
            try { exam = JSON.parse(r.exam_json || '{}') } catch { exam = {} }

            let refraction = {}
            try { refraction = JSON.parse(r.refraction_json || '{}') } catch { refraction = {} }

            let auto_ref = {}
            try { auto_ref = JSON.parse(r.auto_ref_json || '{}') } catch { auto_ref = {} }

            let plan = {}
            try { plan = JSON.parse(r.plan_json || '{}') } catch { plan = {} }

            let history = {}
            try { history = JSON.parse(r.history_json || '{}') } catch { history = {} }

            // Fetch investigations for this record
            let investigations: any[] = []
            try {
                investigations = db.prepare(`
                    SELECT file_path, file_type, notes 
                    FROM investigations 
                    WHERE record_id = ?
                `).all(r.id) as any[]
            } catch { investigations = [] }

            return {
                id: r.id,
                created_at: r.created_at,
                diagnosis: diagnosisList,
                prescription: r.prescription || null,
                follow_up_date: r.follow_up_date || null,
                follow_up_time: r.follow_up_time || null,
                labs_ordered: r.labs_ordered || null,
                // Vitals
                iop_re: r.iop_re || null,
                iop_le: r.iop_le || null,
                visual_acuity_re: r.visual_acuity_re || null,
                visual_acuity_le: r.visual_acuity_le || null,
                blood_pressure: r.blood_pressure || null,
                blood_sugar: r.blood_sugar || null,
                // Parsed JSON
                exam,
                refraction,
                auto_ref,
                plan,
                history,
                investigations: investigations.map(inv => ({
                    url: inv.file_path,
                    type: inv.file_type,
                    name: inv.notes
                })),
            }
        })

        return NextResponse.json({ success: true, records: parsed })
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 })
    }
}
