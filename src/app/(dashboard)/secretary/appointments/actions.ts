'use server'

import db from '@/lib/db'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function searchPatients(query: string) {
    if (!query || query.length < 1) return []

    try {
        const data = db.prepare(`
            SELECT id, full_name, serial_number, medical_id, phone 
            FROM patients 
            WHERE full_name LIKE ? OR phone LIKE ? OR CAST(serial_number AS TEXT) LIKE ? OR medical_id LIKE ?
            ORDER BY serial_number ASC
            LIMIT 10
        `).all(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`) as any[]

        return data || []
    } catch (e) {
        console.error('Search Patients Error:', e)
        return []
    }
}

export async function getAllPatients() {
    try {
        const data = db.prepare(`
            SELECT id, full_name, serial_number, medical_id, phone 
            FROM patients 
            ORDER BY serial_number ASC
        `).all() as any[]

        return data || []
    } catch (e) {
        console.error('Get All Patients Error:', e)
        return []
    }
}

export async function createAppointment(formData: FormData) {
    const patient_id = formData.get('patient_id') as string
    const date = formData.get('date') as string
    const time = formData.get('time') as string
    const notes = formData.get('notes') as string

    // Combine date and time (Note: My schema separates them! date TEXT, time TEXT)
    // Wait, my db.ts schema says:
    // date TEXT NOT NULL, -- Stored as YYYY-MM-DD
    // time TEXT NOT NULL, -- Stored as HH:MM
    // But the Supabase action was creating 'start_time' ISO string?
    // Supabase schema had 'start_time'. My SQLite schema has 'date' and 'time'.
    // I should adapt to my SQLite schema or change SQLite schema.
    // Adapting to SQLite schema is better for clarity locally.

    try {
        db.prepare(`
            INSERT INTO appointments (patient_id, date, time, notes, status)
            VALUES (?, ?, ?, ?, 'scheduled')
        `).run(patient_id, date, time, notes)

    } catch (error: any) {
        return { error: error.message }
    }

    revalidatePath('/secretary/appointments')
    revalidatePath('/secretary')
    redirect('/secretary/appointments')
}

export async function markReadyForDoctor(appointmentId: string) {
    try {
        db.prepare(`
            UPDATE appointments SET status = 'ready_to_see_doctor' WHERE id = ?
        `).run(appointmentId)
    } catch (error: any) {
        return { error: error.message }
    }

    revalidatePath('/secretary/appointments')
    revalidatePath('/secretary')
    revalidatePath('/doctor')
    return { success: true }
}

export async function cancelAppointment(appointmentId: string) {
    try {
        db.prepare(`
            UPDATE appointments 
            SET status = 'cancelled' 
            WHERE id = ?
        `).run(appointmentId)

    } catch (error: any) {
        return { error: error.message }
    }

    revalidatePath('/secretary/appointments')
    return { success: true }
}

export async function updateAppointment(formData: FormData) {
    const appointment_id = formData.get('appointment_id') as string
    const date = formData.get('date') as string
    const time = formData.get('time') as string
    const notes = formData.get('notes') as string

    try {
        db.prepare(`
            UPDATE appointments 
            SET date = ?, time = ?, notes = ?
            WHERE id = ?
        `).run(date, time, notes, appointment_id)

    } catch (error: any) {
        return { error: error.message }
    }

    revalidatePath('/secretary/appointments')
    redirect('/secretary/appointments')
}
