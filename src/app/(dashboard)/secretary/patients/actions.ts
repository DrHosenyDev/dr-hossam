'use server'

import db from '@/lib/db'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createPatient(formData: FormData) {
    const full_name = formData.get('full_name') as string
    const medical_id = formData.get('medical_id') as string
    const phone = formData.get('phone') as string
    const age = formData.get('age') as string
    const dob = formData.get('dob') as string
    const gender = formData.get('gender') as string
    const address = formData.get('address') as string

    try {
        // Auto-generate next serial number
        const maxSerial = db.prepare('SELECT MAX(serial_number) as max_sn FROM patients').get() as any
        const nextSerial = (maxSerial?.max_sn || 0) + 1

        const stmt = db.prepare(`
            INSERT INTO patients (full_name, serial_number, medical_id, phone, age, dob, gender, address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)

        stmt.run(
            full_name,
            nextSerial,
            medical_id || null,
            phone || null,
            age !== '' && age != null ? parseInt(age) : null,
            dob || null,
            gender,
            address || null
        )

    } catch (error: any) {
        console.error('Create Patient Error:', error)
        return { error: error.message }
    }

    revalidatePath('/secretary/patients')
    redirect('/secretary/patients')
}

export async function updatePatient(formData: FormData) {
    const id = formData.get('id') as string
    const full_name = formData.get('full_name') as string
    const medical_id = formData.get('medical_id') as string
    const phone = formData.get('phone') as string
    const age = formData.get('age') as string
    const dob = formData.get('dob') as string
    const gender = formData.get('gender') as string
    const address = formData.get('address') as string

    try {
        const stmt = db.prepare(`
            UPDATE patients 
            SET full_name = ?, medical_id = ?, phone = ?, age = ?, dob = ?, gender = ?, address = ?
            WHERE id = ?
        `)

        stmt.run(
            full_name,
            medical_id || null,
            phone || null,
            age !== '' && age != null ? parseInt(age) : null,
            dob || null,
            gender,
            address || null,
            id
        )

    } catch (error: any) {
        console.error('Update Patient Error:', error)
        return { error: error.message }
    }

    revalidatePath('/secretary/patients')
    redirect('/secretary/patients')
}
