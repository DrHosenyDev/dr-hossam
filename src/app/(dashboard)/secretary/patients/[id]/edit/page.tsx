import db from '@/lib/db'
import { notFound } from 'next/navigation'
import EditPatientForm from './EditPatientForm'

export default async function EditPatientPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id) as any

    if (!patient) {
        notFound()
    }

    return <EditPatientForm patient={patient} />
}
