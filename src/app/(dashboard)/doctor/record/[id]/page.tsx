import db from '@/lib/db'
import MedicalSheetForm from './MedicalSheetForm'
import Link from 'next/link'
import { ArrowLeft, RefreshCw, FileText, Printer, Plus } from 'lucide-react'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'

// Helper to parse JSON safely
function safeParse(jsonString: string) {
    if (!jsonString) return {};
    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.error('JSON Parse Error:', e);
        return {};
    }
}

export default async function MedicalRecordPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string }>,
    searchParams: Promise<{ prefill?: string }>
}) {
    const { id } = await params
    const { prefill } = await searchParams

    // Fetch appointment and patient data
    const appointment = db.prepare(`
        SELECT 
            a.*,
            p.full_name as patient_name,
            p.gender as patient_gender,
            p.dob as patient_dob,
            p.phone as patient_phone,
            p.serial_number as patient_serial_number,
            p.medical_id as patient_medical_id,
            p.id as patient_id_real
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.id = ?
    `).get(id) as any;

    if (!appointment) {
        notFound()
    }

    const patient = {
        id: appointment.patient_id,
        full_name: appointment.patient_name,
        gender: appointment.patient_gender,
        dob: appointment.patient_dob,
        phone: appointment.patient_phone,
        serial_number: appointment.patient_serial_number,
        medical_id: appointment.patient_medical_id
    }

    // Add nested patients object to appointment for compatibility with Form
    appointment.patients = patient;
    const vitals = {}

    // Fetch existing reports
    const reports = db.prepare(`
        SELECT * FROM reports 
        WHERE patient_id = ? 
        ORDER BY created_at DESC
    `).all(patient.id) as any[];

    // If prefill parameter exists, fetch the previous record
    let prefillData = null
    if (prefill) {
        const previousRecord = db.prepare('SELECT * FROM records WHERE id = ?').get(prefill) as any;
        if (previousRecord) {
            const parsedHistory = safeParse(previousRecord.history_json) || {};
            const parsedRefraction = safeParse(previousRecord.refraction_json) || {};
            const parsedAutoRef = safeParse(previousRecord.auto_ref_json) || {};
            const parsedPlan = safeParse(previousRecord.plan_json) || {};

            prefillData = {
                ...previousRecord,
                exam_detailed: safeParse(previousRecord.exam_json),

                // Refraction mapped to expected keys
                refraction_od: parsedRefraction.od || {},
                refraction_os: parsedRefraction.os || {},
                refraction: parsedRefraction,

                // Auto Ref
                auto_ref_od: parsedAutoRef.od || {},
                auto_ref_os: parsedAutoRef.os || {},

                plan_of_care: parsedPlan,

                // History fields spread flat
                presenting_complaint: parsedHistory.presenting_complaint || '',
                medical_history: parsedHistory.medical_history || '',
                current_medications: parsedHistory.current_medications || '',
                adverse_drug_reactions: parsedHistory.adverse_drug_reactions || '',
                past_surgical_history: parsedHistory.past_surgical_history || '',

                // IOP - DB uses iop_re/iop_le but form expects iop_od/iop_os
                iop_od: previousRecord.iop_re || previousRecord.iop_od || '',
                iop_os: previousRecord.iop_le || previousRecord.iop_os || '',

                // Patient education is stored inside plan_json
                patient_education: parsedPlan.patient_education || '',

                // Prescription - DB uses 'prescription' but form expects 'prescription_text'
                prescription_text: previousRecord.prescription || '',
            };
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/doctor" className="rounded-full p-2 hover:bg-white transition-colors">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                </Link>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold tracking-tight">Electronic Medical Record</h2>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="font-semibold text-blue-700">{patient.serial_number ? `#${patient.serial_number}` : ''}</span>
                        <span>{patient.full_name}</span>
                        {patient.medical_id && <span className="text-slate-500">ID: {patient.medical_id}</span>}
                        <span>•</span>
                        <span>{patient.gender}</span>
                    </div>
                </div>
                {prefillData && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg">
                        <RefreshCw className="h-4 w-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-700">
                            Pre-filled from previous visit
                        </span>
                    </div>
                )}
            </div>

            {/* Main Form handles the tabs including Reports */}
            <MedicalSheetForm
                appointment={appointment}
                vitals={vitals}
                patient={patient}
                initialData={prefillData}
                isPrefillMode={!!prefillData}
                reports={reports}
                readOnly={false}
            />
        </div>
    )
}
