'use server'

import db from '@/lib/db'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function deletePatientProfile(patientId: string) {
    const session = await getSession()

    // Verify user is a doctor
    if (!session.user || session.user.role !== 'doctor') {
        console.error('Delete Patient Action: Unauthorized')
        throw new Error('Unauthorized')
    }

    try {
        console.log('Delete Patient Action: User', session.user.id)

        // In SQLite with foreign keys ON, deleting the patient should cascade delete their records/appointments
        // But better to be explicit or trust the schema. 
        // Our schema has ON DELETE CASCADE for appointments and records.

        const info = db.prepare('DELETE FROM patients WHERE id = ?').run(patientId)

        if (info.changes === 0) {
            console.error('Delete Patient Action: Patient not found or already deleted')
            // We don't necessarily throw here, maybe just redirect
        }

        console.log('Delete Patient Action: Success')
        revalidatePath('/doctor/records')

    } catch (error: any) {
        console.error('Delete Patient Action: Error deleting patient:', error)
        throw new Error('Failed to delete patient profile: ' + error.message)
    }

    redirect('/doctor/records')
}
