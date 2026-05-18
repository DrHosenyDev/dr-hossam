
import db from '@/lib/db'
import { notFound } from 'next/navigation'
import ReportForm from './ReportForm'

export default async function NewReportPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const patient = db.prepare('SELECT full_name, serial_number, medical_id FROM patients WHERE id = ?').get(id) as any

    if (!patient) {
        notFound()
    }

    return <ReportForm patientId={id} patient={patient} />
}
