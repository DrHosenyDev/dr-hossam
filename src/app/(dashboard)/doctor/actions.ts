'use server'

import db from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function cancelAppointment(formData: FormData) {
    const appointment_id = formData.get('appointment_id') as string

    if (!appointment_id) {
        console.error('Appointment ID required');
        return;
    }

    try {
        db.prepare(`
            UPDATE appointments 
            SET status = 'cancelled' 
            WHERE id = ?
        `).run(appointment_id)

    } catch (error: any) {
        console.error('Failed to cancel appointment:', error.message);
    }

    revalidatePath('/doctor')
}
