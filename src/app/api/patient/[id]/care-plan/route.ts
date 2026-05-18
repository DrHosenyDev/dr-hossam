'use server'

import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: patientId } = await params

    try {
        // Get the latest record for this patient that has plan_json
        const record = db.prepare(`
            SELECT plan_json, diagnosis 
            FROM records 
            WHERE patient_id = ? AND plan_json IS NOT NULL
            ORDER BY created_at DESC 
            LIMIT 1
        `).get(patientId) as any

        if (!record || !record.plan_json) {
            return NextResponse.json({ success: false, error: 'No care plan found' })
        }

        let carePlan = {}
        let diagnosis = ''

        try {
            carePlan = JSON.parse(record.plan_json)
        } catch (e) {
            console.error('Failed to parse plan_json:', e)
        }

        // Parse diagnosis if it exists
        if (record.diagnosis) {
            try {
                const diagArray = JSON.parse(record.diagnosis)
                diagnosis = Array.isArray(diagArray) ? diagArray.join(', ') : record.diagnosis
            } catch {
                diagnosis = record.diagnosis
            }
        }

        return NextResponse.json({
            success: true,
            carePlan,
            diagnosis
        })
    } catch (error) {
        console.error('Error fetching care plan:', error)
        return NextResponse.json({ success: false, error: 'Database error' }, { status: 500 })
    }
}
