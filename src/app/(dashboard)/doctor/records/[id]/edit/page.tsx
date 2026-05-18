import db from '@/lib/db'
import MedicalSheetForm from '../../../record/[id]/MedicalSheetForm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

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

export default async function EditRecordPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const record = db.prepare(`
        SELECT r.*, p.full_name, p.serial_number, p.medical_id, p.gender, p.dob, p.phone 
        FROM records r
        JOIN patients p ON r.patient_id = p.id
        WHERE r.id = ?
    `).get(id) as any;

    if (!record) notFound()

    // Parse JSON columns
    const parsedHistory = safeParse(record.history_json) || {};
    const parsedExam = safeParse(record.exam_json) || {};
    const parsedRefraction = safeParse(record.refraction_json) || {};
    const parsedAutoRef = safeParse(record.auto_ref_json) || {};
    const parsedPlan = safeParse(record.plan_json) || {};
    const parsedDiagnosis = safeParse(record.diagnosis);

    // Build initialData with EXACT structure expected by MedicalSheetForm inputs:
    // - History fields at top level (e.g., presenting_complaint, current_medications)
    // - Exam data as exam_detailed: { va_unc: { od, os }, ... }
    // - Refraction as refraction_od: { sph, cyl, ... } and refraction_os: { sph, cyl, ... }
    // - Plan as plan_of_care: { problem, intervention, ... }
    const initialData = {
        // Spread raw record for top-level columns (id, patient_id, follow_up_date, etc.)
        ...record,

        // History fields spread to top level for getVal('presenting_complaint'), etc.
        presenting_complaint: parsedHistory.presenting_complaint || '',
        medical_history: parsedHistory.medical_history || '',
        current_medications: parsedHistory.current_medications || '',
        adverse_drug_reactions: parsedHistory.adverse_drug_reactions || '',
        past_surgical_history: parsedHistory.past_surgical_history || '',

        // Exam detailed - form uses getExamVal which accesses exam_detailed[key][side]
        exam_detailed: parsedExam,

        // Refraction - form uses getVal('refraction_od.sph'), getVal('refraction_os.sph')
        refraction_od: parsedRefraction.od || {},
        refraction_os: parsedRefraction.os || {},
        refraction: parsedRefraction, // Keep for backward compat

        // Auto Ref - form uses getVal('auto_ref_od.pre.sph'), etc.
        auto_ref_od: parsedAutoRef.od || {},
        auto_ref_os: parsedAutoRef.os || {},

        // Plan of care - form uses getVal('plan_of_care.problem')
        plan_of_care: parsedPlan,

        // Diagnosis as array
        diagnosis: Array.isArray(parsedDiagnosis) ? parsedDiagnosis : [],

        // IOP - DB uses iop_re/iop_le but form expects iop_od/iop_os
        iop_od: record.iop_re || record.iop_od || '',
        iop_os: record.iop_le || record.iop_os || '',

        // Patient education is stored inside plan_json but form expects it at top level
        patient_education: parsedPlan.patient_education || '',

        // Prescription - DB uses 'prescription' but form expects 'prescription_text'
        prescription_text: record.prescription || '',
    };

    // Fetch investigations from separate table
    let investigations: any[] = []
    try {
        const dbInvestigations = db.prepare(`
            SELECT file_path, file_type, notes 
            FROM investigations 
            WHERE record_id = ?
        `).all(id) as any[]

        investigations = dbInvestigations.map(inv => ({
            url: inv.file_path,
            type: inv.file_type,
            name: inv.notes
        }))
    } catch (e) {
        console.error('Failed to fetch investigations for edit:', e)
    }

    // Add investigations to initialData
    initialData.investigations = investigations

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-6">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                    <Link
                        href={`/doctor/records/${id}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-slate-900 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Cancel Edit
                    </Link>
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold">Edit Medical Record</h1>
                            <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-medium border border-amber-200">
                                EDIT MODE
                            </span>
                        </div>
                    </div>
                </div>

                {/* Patient Header */}
                <div className="bg-white border rounded-lg p-4 shadow-sm flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">{record.full_name}</h2>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {record.serial_number && (
                                <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs px-2.5 py-1">
                                    #{record.serial_number}
                                </span>
                            )}
                            {record.medical_id && (
                                <span className="font-bold text-slate-600 bg-slate-100 px-2 rounded border border-slate-200">
                                    ID: {record.medical_id}
                                </span>
                            )}
                            <span>{record.gender}</span>
                            <span>•</span>
                            <span>{record.dob}</span>
                            {record.phone && (
                                <>
                                    <span>•</span>
                                    <span>{record.phone}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-slate-500">Record ID</div>
                        <div className="font-mono font-medium text-slate-700">#{record.id}</div>
                    </div>
                </div>
            </div>

            <MedicalSheetForm initialData={initialData} />
        </div>
    )
}
