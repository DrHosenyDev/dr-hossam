'use server'

import db from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'
import { SessionData, sessionOptions } from '@/lib/session'

export async function createReport(formData: FormData) {
    const session = await getIronSession<SessionData>(await cookies(), sessionOptions)

    if (!session.user || session.user.role !== 'doctor') {
        throw new Error('Unauthorized')
    }

    const patient_id = formData.get('patient_id') as string
    const type = formData.get('type') as string

    // Collect all form data into a JSON object
    const data: Record<string, string> = {}
    formData.forEach((value, key) => {
        if (key !== 'patient_id' && key !== 'type' && !key.startsWith('$')) {
            data[key] = value as string
        }
    })

    const content = JSON.stringify(data)

    try {
        const stmt = db.prepare(`
            INSERT INTO reports (patient_id, doctor_id, type, content)
            VALUES (?, ?, ?, ?)
        `)

        const result = stmt.run(patient_id, session.user.id, type, content)

        revalidatePath(`/doctor/record/${patient_id}`)
        return { success: true, reportId: result.lastInsertRowid }

    } catch (error: any) {
        return { error: error.message }
    }
}
