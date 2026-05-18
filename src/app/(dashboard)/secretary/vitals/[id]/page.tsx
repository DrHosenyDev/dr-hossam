import db from '@/lib/db'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import VitalsForm from './VitalsForm'

export default async function VitalsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    // Fetch appointment details
    const appointmentRaw = db.prepare(`
        SELECT 
            a.*,
            p.full_name as patient_name,
            p.dob as patient_dob,
            p.gender as patient_gender
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.id = ?
    `).get(id) as any

    if (!appointmentRaw) {
        return <div>Appointment not found</div>
    }

    const appointment = {
        ...appointmentRaw,
        patients: {
            full_name: appointmentRaw.patient_name,
            dob: appointmentRaw.patient_dob,
            gender: appointmentRaw.patient_gender
        },
        // Reconstruct start_time for UI
        start_time: `${appointmentRaw.date}T${appointmentRaw.time}:00`
    }

    // Calculate Age
    const age = appointment.patients?.dob ?
        new Date().getFullYear() - new Date(appointment.patients.dob).getFullYear() : 'N/A'

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/secretary" className="rounded-full p-2 hover:bg-white">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                </Link>
                <h2 className="text-2xl font-bold tracking-tight">Record Vitals</h2>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm max-w-2xl">
                <div className="mb-6 border-b pb-4">
                    <h3 className="text-lg font-semibold">{appointment.patients?.full_name}</h3>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                        <span>{appointment.patients?.gender}</span>
                        <span>•</span>
                        <span>{age} Years Old</span>
                        <span>•</span>
                        <span>{format(new Date(appointment.start_time), 'hh:mm a')}</span>
                    </div>
                </div>

                <VitalsForm appointmentId={id} />
            </div>
        </div>
    )
}
