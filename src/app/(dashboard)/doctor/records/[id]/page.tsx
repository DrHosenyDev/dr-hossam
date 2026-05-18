import db from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { ArrowLeft, Printer, Download, Eye, FileText, User, Calendar, Activity, Edit } from 'lucide-react'
import DeletePatientButton from './DeletePatientButton'
import { PrintButton, DownloadPdfButton } from './PrintActions'
import { notFound } from 'next/navigation'

// Helper to parse JSON safely
function safeParse(jsonString: string) {
    if (!jsonString) return null;
    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.error('JSON Parse Error:', e);
        return null;
    }
}

export default async function RecordDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params

    const record = db.prepare(`
        SELECT 
            r.*,
            p.full_name as patient_name,
            p.gender as patient_gender,
            p.dob as patient_dob,
            p.phone as patient_phone,
            p.serial_number as patient_serial_number,
            p.medical_id as patient_medical_id
        FROM records r
        JOIN patients p ON r.patient_id = p.id
        WHERE r.id = ?
    `).get(id) as any;

    if (!record) {
        return <div>Not Found</div>
    }

    // Construct patients object for template consistency
    record.patients = {
        full_name: record.patient_name,
        gender: record.patient_gender,
        dob: record.patient_dob,
        phone: record.patient_phone
    }

    // Parse JSON columns
    const exam = safeParse(record.exam_json) || {}
    const refraction = safeParse(record.refraction_json) || {}
    const auto_ref = safeParse(record.auto_ref_json) || {}
    const plan = safeParse(record.plan_json) || {}
    const historyParsed = safeParse(record.history_json) || {}
    const diagnosis = safeParse(record.diagnosis) || []

    // Patch parsed objects onto record for cleaner access
    record.exam_detailed = exam
    record.refraction_od = refraction.od
    record.refraction_os = refraction.os
    record.diagnosis = diagnosis
    record.plan_of_care = plan

    // Safe Parse Investigations from DB table (not from record JSON, which is legacy)
    let investigations: any[] = []
    try {
        // Query investigations from the separate table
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
        console.error('Failed to fetch investigations:', e)
        investigations = []
    }

    // Legacy mapping or Parsing for History
    const history = {
        presenting_complaint: historyParsed.presenting_complaint || record.presenting_complaint,
        medical_history: historyParsed.medical_history || record.medical_history,
        surgeries: historyParsed.past_surgical_history || record.past_surgical_history?.text,
        meds: historyParsed.current_medications || record.current_medications?.text,
        allergies: historyParsed.adverse_drug_reactions || record.adverse_drug_reactions
    }

    return (
        <div className="max-w-5xl mx-auto pb-20 space-y-6 sm:space-y-8">
            {/* Header / Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                <Link
                    href="/doctor/records"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-slate-900 transition-colors self-start"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Records
                </Link>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                    <DeletePatientButton patientId={record.patient_id} />

                    <Link
                        href={`/doctor/records/${id}/edit`}
                        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs sm:text-sm font-medium hover:bg-amber-100 transition-colors shadow-sm"
                    >
                        <Edit className="h-4 w-4" />
                        <span className="hidden xs:inline sm:inline">Edit</span>
                    </Link>

                    <PrintButton />
                    <DownloadPdfButton />
                </div>
            </div>

            {/* Patient Header Card */}
            <div className="bg-white border rounded-xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200 flex-shrink-0">
                        <User className="h-6 w-6 sm:h-8 sm:w-8" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{record.patients?.full_name}</h1>
                        <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground mt-1">
                            {record.patient_serial_number && (
                                <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs px-2.5 py-1">
                                    #{record.patient_serial_number}
                                </span>
                            )}
                            {record.patient_medical_id && (
                                <span className="flex items-center gap-1 font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                    ID: {record.patient_medical_id}
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <Activity className="h-3 sm:h-3.5 w-3 sm:w-3.5" />
                                {record.patients?.gender}
                            </span>
                            <span className="flex items-center gap-1">
                                <Calendar className="h-3 sm:h-3.5 w-3 sm:w-3.5" />
                                {record.patients?.dob ? `${new Date().getFullYear() - new Date(record.patients.dob).getFullYear()} yrs` : 'N/A'}
                            </span>
                            {record.patients?.phone && (
                                <span className="flex items-center gap-1">
                                    📞 {record.patients.phone}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="text-left md:text-right bg-slate-50 md:bg-transparent p-3 md:p-0 rounded-lg">
                    <div className="text-xs sm:text-sm font-medium text-slate-500">Exam Date</div>
                    <div className="text-base sm:text-lg font-bold text-slate-900">{format(new Date(record.created_at || record.visit_date), 'MMM do, yyyy')}</div>
                    <div className="text-xs sm:text-sm text-slate-500">{format(new Date(record.created_at || record.visit_date), 'hh:mm a')}</div>
                </div>
            </div>

            {/* 1. Medical History */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    Medical History
                </h3>
                <div className="grid md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Complaint</h4>
                        <p className="text-slate-800 font-medium">{history.presenting_complaint || 'None'}</p>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Systemic History</h4>
                        <p className="text-slate-800">{history.medical_history || 'None'}</p>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Meds / Allergies</h4>
                        <p className="text-slate-800">
                            {history.meds ? `Meds: ${history.meds}` : 'No Meds'}<br />
                            {history.allergies ? `Allergies: ${history.allergies}` : 'No Allergies'}
                        </p>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Past Surgeries</h4>
                        <p className="text-slate-800">{history.surgeries || 'None'}</p>
                    </div>
                </div>
            </div>

            {/* 2. Detailed Ocular Exam */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
                    <Eye className="h-5 w-5 text-indigo-600" />
                    Detailed Examination
                </h3>

                <div className="border rounded-xl overflow-hidden shadow-sm bg-white">
                    <div className="grid grid-cols-12 border-b divide-x bg-gray-50">
                        <div className="col-span-2 p-3 text-center font-bold text-slate-600 text-xs uppercase tracking-wider">Metric</div>
                        <div className="col-span-5 p-3 text-center font-bold text-blue-700 bg-blue-50/50 text-xs uppercase tracking-wider">OD (Right)</div>
                        <div className="col-span-5 p-3 text-center font-bold text-green-700 bg-green-50/50 text-xs uppercase tracking-wider">OS (Left)</div>
                    </div>
                    <div className="divide-y text-sm">
                        {[
                            { label: 'VA (Unc)', key: 'va_unc' },
                            { label: 'VA (Corr)', key: 'va_corr' },
                            { label: 'External', key: 'external' },
                            { label: 'Lids & Ptosis', key: 'lids' },
                            { label: 'EOM', key: 'eom' },
                            { label: 'NLD', key: 'nld' },
                            { label: 'Conjunctiva', key: 'conjunctiva' },
                            { label: 'Cornea', key: 'cornea' },
                            { label: 'Ant. Chamber', key: 'ac' },
                            { label: 'Iris', key: 'iris' },
                            { label: 'Pupil', key: 'pupil' },
                            { label: 'Lens', key: 'lens' },
                            { label: 'Fundus', key: 'fundus' },
                            { label: 'Disc', key: 'disc' }, // Added
                        ].map((row) => (
                            <div key={row.key} className="grid grid-cols-12 divide-x">
                                <div className="col-span-2 p-3 font-semibold text-slate-700 bg-gray-50/50 flex items-center">{row.label}</div>
                                <div className="col-span-5 p-3 text-slate-800">{exam[row.key]?.od || '-'}</div>
                                <div className="col-span-5 p-3 text-slate-800">{exam[row.key]?.os || '-'}</div>
                            </div>
                        ))}
                        {/* IOP Special Row */}
                        <div className="grid grid-cols-12 divide-x bg-yellow-50/30">
                            <div className="col-span-2 p-3 font-bold text-slate-800 flex items-center">IOP (mmHg)</div>
                            <div className="col-span-5 p-3 font-bold text-slate-900">{record.iop_od || record.iop_re || '-'}</div>
                            <div className="col-span-5 p-3 font-bold text-slate-900">{record.iop_os || record.iop_le || '-'}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Auto Ref */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
                    Auto Ref
                </h3>
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                    <table className="w-full text-center text-sm">
                        <thead className="bg-gray-50 text-xs font-bold uppercase text-slate-500">
                            <tr className="divide-x border-b">
                                <th className="p-3">Eye</th>
                                <th className="p-3"></th>
                                <th className="p-3">SPH</th>
                                <th className="p-3">CYL</th>
                                <th className="p-3">AXIS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr className="divide-x">
                                <td className="p-3 font-bold text-blue-700 bg-blue-50/20" rowSpan={2}>OD</td>
                                <td className="p-3 text-xs font-semibold text-slate-500">Pre</td>
                                <td className="p-3">{auto_ref.od?.pre?.sph || '+0.00'}</td>
                                <td className="p-3">{auto_ref.od?.pre?.cyl || '-0.00'}</td>
                                <td className="p-3">{auto_ref.od?.pre?.axis || '180'}</td>
                            </tr>
                            <tr className="divide-x">
                                <td className="p-3 text-xs font-semibold text-slate-500">Post</td>
                                <td className="p-3">{auto_ref.od?.post?.sph || '+0.00'}</td>
                                <td className="p-3">{auto_ref.od?.post?.cyl || '-0.00'}</td>
                                <td className="p-3">{auto_ref.od?.post?.axis || '180'}</td>
                            </tr>
                            <tr className="divide-x">
                                <td className="p-3 font-bold text-green-700 bg-green-50/20" rowSpan={2}>OS</td>
                                <td className="p-3 text-xs font-semibold text-slate-500">Pre</td>
                                <td className="p-3">{auto_ref.os?.pre?.sph || '+0.00'}</td>
                                <td className="p-3">{auto_ref.os?.pre?.cyl || '-0.00'}</td>
                                <td className="p-3">{auto_ref.os?.pre?.axis || '180'}</td>
                            </tr>
                            <tr className="divide-x">
                                <td className="p-3 text-xs font-semibold text-slate-500">Post</td>
                                <td className="p-3">{auto_ref.os?.post?.sph || '+0.00'}</td>
                                <td className="p-3">{auto_ref.os?.post?.cyl || '-0.00'}</td>
                                <td className="p-3">{auto_ref.os?.post?.axis || '180'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 4. Refraction */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-2">
                    Refraction
                </h3>
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
                    <table className="w-full text-center text-sm">
                        <thead className="bg-gray-50 text-xs font-bold uppercase text-slate-500">
                            <tr className="divide-x border-b">
                                <th className="p-3">Eye</th>
                                <th className="p-3">SPH</th>
                                <th className="p-3">CYL</th>
                                <th className="p-3">AXIS</th>
                                <th className="p-3">ADD</th>
                                <th className="p-3">VA</th>
                                <th className="p-3">IPD</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr className="divide-x">
                                <td className="p-3 font-bold text-blue-700 bg-blue-50/20">OD</td>
                                <td className="p-3">{refraction.od?.sph || record.refraction_od?.sph || '+0.00'}</td>
                                <td className="p-3">{refraction.od?.cyl || record.refraction_od?.cyl || '-0.00'}</td>
                                <td className="p-3">{refraction.od?.axis || record.refraction_od?.axis || '180'}</td>
                                <td className="p-3">{refraction.od?.add || record.refraction_od?.add || '+2.00'}</td>
                                <td className="p-3">{refraction.od?.va || record.refraction_od?.va || '6/6'}</td>
                                <td className="p-3">{refraction.od?.ipd || record.refraction_od?.ipd || '31'}</td>
                            </tr>
                            <tr className="divide-x">
                                <td className="p-3 font-bold text-green-700 bg-green-50/20">OS</td>
                                <td className="p-3">{refraction.os?.sph || record.refraction_os?.sph || '+0.00'}</td>
                                <td className="p-3">{refraction.os?.cyl || record.refraction_os?.cyl || '-0.00'}</td>
                                <td className="p-3">{refraction.os?.axis || record.refraction_os?.axis || '180'}</td>
                                <td className="p-3">{refraction.os?.add || record.refraction_os?.add || '+2.00'}</td>
                                <td className="p-3">{refraction.os?.va || record.refraction_os?.va || '6/6'}</td>
                                <td className="p-3">{refraction.os?.ipd || record.refraction_os?.ipd || '31'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 4. Assessment & Rx */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Assessment & Diagnosis</h3>
                    <div className="bg-white p-6 rounded-xl border shadow-sm">
                        <span className="text-xs font-bold text-muted-foreground uppercase">Diagnosis</span>
                        <div className="flex flex-wrap gap-2 mt-3">
                            {record.diagnosis?.map((d: string, i: number) => (
                                <span key={i} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium border border-indigo-100">{d}</span>
                            ))}
                            {(!record.diagnosis || record.diagnosis.length === 0) && <span className="text-slate-500 text-sm">None recorded</span>}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Prescription</h3>
                    <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                        <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm leading-relaxed">
                            {record.prescription_text || record.prescription || 'No prescription issued.'}
                        </div>
                    </div>
                </div>
            </div>

            {/* 5. Plan of Care - Full Details */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Plan of Care</h3>
                <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Present Problem / Findings</span>
                            <p className="mt-2 text-slate-800 text-sm whitespace-pre-line">{plan.problem || record.plan_of_care?.problem || '-'}</p>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Intervention / Treatment</span>
                            <p className="mt-2 text-slate-800 text-sm whitespace-pre-line">{plan.intervention || record.plan_of_care?.intervention || '-'}</p>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Measurable Goal</span>
                            <p className="mt-2 text-slate-800 text-sm whitespace-pre-line">{plan.goal || record.plan_of_care?.goal || '-'}</p>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Expected Outcome</span>
                            <p className="mt-2 text-slate-800 text-sm whitespace-pre-line">{plan.outcome || record.plan_of_care?.outcome || '-'}</p>
                        </div>
                        <div>
                            <span className="text-xs font-bold text-muted-foreground uppercase">Time Frame</span>
                            <p className="mt-2 text-slate-800 text-sm font-medium">{plan.timeframe || record.plan_of_care?.timeframe || '-'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 6. Follow Up & Education */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Follow Up & Patient Education</h3>
                <div className="bg-white p-6 rounded-xl border shadow-sm grid md:grid-cols-3 gap-6">
                    <div>
                        <span className="text-xs font-bold text-muted-foreground uppercase">Follow Up Date</span>
                        <p className="mt-2 text-lg font-semibold text-indigo-700">
                            {record.follow_up_date ? format(new Date(record.follow_up_date), 'PPP') : 'PRN (As needed)'}
                            {record.follow_up_date && record.follow_up_time && (
                                <span className="ml-2 text-base font-normal text-slate-500">at {record.follow_up_time}</span>
                            )}
                        </p>
                    </div>
                    <div className="col-span-2">
                        <span className="text-xs font-bold text-muted-foreground uppercase">Patient Education</span>
                        <p className="mt-2 text-slate-800 text-sm whitespace-pre-line">{record.patient_education || plan.patient_education || 'Standard education provided.'}</p>
                    </div>
                </div>
            </div>

            {/* Investigations Gallery View (If any) */}
            <div className="space-y-4 break-inside-avoid">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Investigations</h3>

                {/* Ordered Labs Display */}
                {record.labs_ordered && (
                    <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-4">
                        <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block mb-1">Ordered to Perform</span>
                        <p className="text-slate-800 font-medium whitespace-pre-wrap">{record.labs_ordered}</p>
                    </div>
                )}

                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Attached Reports</h4>
                {investigations && investigations.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {investigations.map((file: any, index: number) => {
                            if (!file || !file.url) return null
                            // Check if image by type or URL extension
                            const isImage = file.type?.startsWith('image/') ||
                                ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(file.url?.split('.').pop()?.toLowerCase() || '')
                            return (
                                <div key={index} className="aspect-square border rounded-lg bg-slate-100 overflow-hidden relative group">
                                    {isImage ? (
                                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                                            <img src={file.url} alt={file.name || 'Investigation'} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                                        </a>
                                    ) : (
                                        <a href={file.url} target="_blank" rel="noopener noreferrer" className="w-full h-full flex items-center justify-center text-slate-400 hover:text-primary transition-colors">
                                            <FileText className="h-8 w-8" />
                                        </a>
                                    )}
                                    <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                                        {file.name || 'File'}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="p-8 text-center bg-slate-50 rounded-lg border border-dashed border-slate-300">
                        <p className="text-slate-500 text-sm">No investigations or documents attached.</p>
                    </div>
                )}
            </div>

        </div>
    )
}
