'use server'

import db from '@/lib/db'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function saveVitals(formData: FormData) {
    const appointment_id = formData.get('appointment_id') as string
    const blood_pressure = formData.get('blood_pressure') as string
    const heart_rate = formData.get('heart_rate') as string
    const temperature = formData.get('temperature') as string

    try {
        // Insert vitals
        db.prepare(`
            INSERT INTO vitals (appointment_id, blood_pressure, heart_rate, temperature)
            VALUES (?, ?, ?, ?)
        `).run(
            appointment_id,
            blood_pressure,
            heart_rate ? parseInt(heart_rate) : null,
            temperature ? parseFloat(temperature) : null
        )

        // Update appointment status to 'ready_to_see_doctor'
        db.prepare(`
            UPDATE appointments SET status = 'ready_to_see_doctor' WHERE id = ?
        `).run(appointment_id)

    } catch (error: any) {
        console.error('Save Vitals Error:', error)
        return { error: 'Failed to save vitals' }
    }

    revalidatePath('/secretary')
    redirect('/secretary')
}
