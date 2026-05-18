'use client'

import { useState } from 'react'
import { ClipboardList, ChevronDown, Calendar, Pill, Eye, Stethoscope, FileText, ChevronRight, Activity } from 'lucide-react'

interface ExamData {
    [key: string]: { od?: string; os?: string }
}

interface RefractionEye {
    sph?: string; cyl?: string; axis?: string; add?: string; va?: string; ipd?: string
}

interface AutoRefEye {
    pre?: { sph?: string; cyl?: string; axis?: string }
    post?: { sph?: string; cyl?: string; axis?: string }
}

interface PatientRecord {
    id: number
    created_at: string
    diagnosis: string[]
    prescription: string | null
    follow_up_date: string | null
    follow_up_time: string | null
    labs_ordered: string | null
    iop_re: string | null
    iop_le: string | null
    exam: ExamData
    refraction: { od?: RefractionEye; os?: RefractionEye }
    auto_ref: { od?: AutoRefEye; os?: AutoRefEye }
    plan: { problem?: string; intervention?: string; goal?: string; outcome?: string; timeframe?: string; patient_education?: string }
    history: { presenting_complaint?: string; medical_history?: string; current_medications?: string; adverse_drug_reactions?: string; past_surgical_history?: string }
    investigations: { url: string; type: string; name: string }[]
}

export default function PatientHistoryDropdown({ patientId }: { patientId: number }) {
    const [open, setOpen] = useState(false)
    const [records, setRecords] = useState<PatientRecord[]>([])
    const [loading, setLoading] = useState(false)
    const [fetched, setFetched] = useState(false)
    const [expandedRecord, setExpandedRecord] = useState<number | null>(null)

    const toggle = async () => {
        if (!fetched) {
            setLoading(true)
            try {
                const res = await fetch(`/api/patient/${patientId}/records`)
                const data = await res.json()
                if (data.success) {
                    setRecords(data.records)
                }
            } catch (e) {
                console.error('Failed to fetch records:', e)
            } finally {
                setLoading(false)
                setFetched(true)
            }
        }
        setOpen(prev => !prev)
    }

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr)
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    const formatTime = (dateStr: string) => {
        const d = new Date(dateStr)
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }

    const toggleRecord = (id: number) => {
        setExpandedRecord(prev => prev === id ? null : id)
    }

    const examRows = [
        { label: 'VA (Unc)', key: 'va_unc' },
        { label: 'VA (Corr)', key: 'va_corr' },
        { label: 'Lids', key: 'lids' },
        { label: 'Conjunctiva', key: 'conjunctiva' },
        { label: 'Cornea', key: 'cornea' },
        { label: 'Ant. Chamber', key: 'ac' },
        { label: 'Iris', key: 'iris' },
        { label: 'Pupil', key: 'pupil' },
        { label: 'Lens', key: 'lens' },
        { label: 'Fundus', key: 'fundus' },
        { label: 'Disc', key: 'disc' },
        { label: 'EOM', key: 'eom' },
    ]

    return (
        <div className="w-full">
            <button
                onClick={toggle}
                className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-slate-100 w-full sm:w-auto"
            >
                <ClipboardList className="mr-2 h-4 w-4" />
                {open ? 'Hide' : 'View'} Total History
                <ChevronDown className={`ml-2 h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </button>

            {/* Expandable Dropdown */}
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${open ? 'max-h-[5000px] opacity-100 mt-3' : 'max-h-0 opacity-0'}`}>
                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full"></div>
                        <span className="ml-3 text-sm text-slate-500">Loading history...</span>
                    </div>
                ) : records.length === 0 ? (
                    <div className="text-center py-6 text-sm text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        No previous records found.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {records.map((record, index) => {
                            const isExpanded = expandedRecord === record.id
                            const hasExam = Object.keys(record.exam || {}).length > 0
                            const hasRefraction = record.refraction?.od || record.refraction?.os
                            const hasAutoRef = record.auto_ref?.od || record.auto_ref?.os
                            const hasPlan = record.plan && (record.plan.problem || record.plan.intervention)
                            const hasHistory = record.history && (record.history.presenting_complaint || record.history.medical_history)

                            return (
                                <div
                                    key={record.id}
                                    className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-purple-200 transition-all"
                                    style={{ animation: `slideDown 0.3s ease-out ${index * 0.05}s both` }}
                                >
                                    {/* Record Header — Click to expand */}
                                    <button
                                        onClick={() => toggleRecord(record.id)}
                                        className="w-full flex items-center gap-3 p-3 sm:p-4 text-left hover:bg-slate-50/50 transition-colors"
                                    >
                                        <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform duration-300 flex-shrink-0 ${isExpanded ? 'rotate-90' : ''}`} />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-semibold text-slate-800">
                                                    {formatDate(record.created_at)}
                                                </span>
                                                <span className="text-[10px] text-white font-bold bg-purple-500 px-1.5 py-0.5 rounded">
                                                    Visit #{records.length - index}
                                                </span>
                                                {record.diagnosis.length > 0 && (
                                                    <div className="flex gap-1 flex-wrap">
                                                        {record.diagnosis.slice(0, 3).map((d, i) => (
                                                            <span key={i} className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-medium border border-indigo-100">
                                                                {d}
                                                            </span>
                                                        ))}
                                                        {record.diagnosis.length > 3 && (
                                                            <span className="text-[10px] text-slate-400">+{record.diagnosis.length - 3}</span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </button>

                                    {/* Expanded Full Record */}
                                    <div className={`transition-all duration-400 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[4000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <div className="border-t border-slate-100 p-4 space-y-4">

                                            {/* ─── History ─── */}
                                            {hasHistory && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <FileText className="h-3.5 w-3.5 text-indigo-500" />
                                                        Medical History
                                                    </h5>
                                                    <div className="grid sm:grid-cols-2 gap-3 bg-slate-50 rounded-lg p-3 text-sm">
                                                        {record.history.presenting_complaint && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Complaint</span>
                                                                <p className="text-slate-700">{record.history.presenting_complaint}</p>
                                                            </div>
                                                        )}
                                                        {record.history.medical_history && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Systemic History</span>
                                                                <p className="text-slate-700">{record.history.medical_history}</p>
                                                            </div>
                                                        )}
                                                        {record.history.current_medications && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Medications</span>
                                                                <p className="text-slate-700">{record.history.current_medications}</p>
                                                            </div>
                                                        )}
                                                        {record.history.adverse_drug_reactions && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Allergies</span>
                                                                <p className="text-slate-700">{record.history.adverse_drug_reactions}</p>
                                                            </div>
                                                        )}
                                                        {record.history.past_surgical_history && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Past Surgeries</span>
                                                                <p className="text-slate-700">{record.history.past_surgical_history}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Exam Table ─── */}
                                            {hasExam && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Eye className="h-3.5 w-3.5 text-indigo-500" />
                                                        Ocular Examination
                                                    </h5>
                                                    <div className="border rounded-lg overflow-hidden text-xs">
                                                        <div className="grid grid-cols-12 bg-slate-100 border-b font-bold text-slate-500">
                                                            <div className="col-span-3 sm:col-span-2 p-2">Metric</div>
                                                            <div className="col-span-4 sm:col-span-5 p-2 text-center text-blue-700">OD</div>
                                                            <div className="col-span-4 sm:col-span-5 p-2 text-center text-green-700">OS</div>
                                                        </div>
                                                        {examRows.map(row => {
                                                            const od = record.exam[row.key]?.od
                                                            const os = record.exam[row.key]?.os
                                                            if (!od && !os) return null
                                                            return (
                                                                <div key={row.key} className="grid grid-cols-12 border-b last:border-b-0">
                                                                    <div className="col-span-3 sm:col-span-2 p-2 font-semibold text-slate-600 bg-slate-50">{row.label}</div>
                                                                    <div className="col-span-4 sm:col-span-5 p-2 text-center text-slate-800">{od || '-'}</div>
                                                                    <div className="col-span-4 sm:col-span-5 p-2 text-center text-slate-800">{os || '-'}</div>
                                                                </div>
                                                            )
                                                        })}
                                                        {/* IOP Row */}
                                                        {(record.iop_re || record.iop_le) && (
                                                            <div className="grid grid-cols-12 bg-amber-50/50 border-t">
                                                                <div className="col-span-3 sm:col-span-2 p-2 font-bold text-slate-700">IOP</div>
                                                                <div className="col-span-4 sm:col-span-5 p-2 text-center font-bold text-slate-900">{record.iop_re || '-'}</div>
                                                                <div className="col-span-4 sm:col-span-5 p-2 text-center font-bold text-slate-900">{record.iop_le || '-'}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Auto Ref ─── */}
                                            {hasAutoRef && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Auto Ref</h5>
                                                    <div className="border rounded-lg overflow-hidden text-xs">
                                                        <div className="grid grid-cols-5 bg-slate-100 border-b font-bold text-slate-500">
                                                            <div className="p-2">Eye</div>
                                                            <div className="p-2"></div>
                                                            <div className="p-2 text-center">SPH</div>
                                                            <div className="p-2 text-center">CYL</div>
                                                            <div className="p-2 text-center">AXIS</div>
                                                        </div>
                                                        {record.auto_ref.od && (
                                                            <>
                                                                <div className="grid grid-cols-5 border-b">
                                                                    <div className="p-2 font-bold text-blue-700">OD</div>
                                                                    <div className="p-2 text-xs font-semibold text-slate-500">Pre</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.pre?.sph || '+0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.pre?.cyl || '-0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.pre?.axis || '180'}</div>
                                                                </div>
                                                                <div className="grid grid-cols-5 border-b">
                                                                    <div className="p-2"></div>
                                                                    <div className="p-2 text-xs font-semibold text-slate-500">Post</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.post?.sph || '+0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.post?.cyl || '-0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.od.post?.axis || '180'}</div>
                                                                </div>
                                                            </>
                                                        )}
                                                        {record.auto_ref.os && (
                                                            <>
                                                                <div className="grid grid-cols-5 border-b">
                                                                    <div className="p-2 font-bold text-green-700">OS</div>
                                                                    <div className="p-2 text-xs font-semibold text-slate-500">Pre</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.pre?.sph || '+0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.pre?.cyl || '-0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.pre?.axis || '180'}</div>
                                                                </div>
                                                                <div className="grid grid-cols-5">
                                                                    <div className="p-2"></div>
                                                                    <div className="p-2 text-xs font-semibold text-slate-500">Post</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.post?.sph || '+0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.post?.cyl || '-0.00'}</div>
                                                                    <div className="p-2 text-center">{record.auto_ref.os.post?.axis || '180'}</div>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Refraction ─── */}
                                            {hasRefraction && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Refraction</h5>
                                                    <div className="border rounded-lg overflow-hidden text-xs">
                                                        <div className="grid grid-cols-7 bg-slate-100 border-b font-bold text-slate-500">
                                                            <div className="p-2">Eye</div>
                                                            <div className="p-2 text-center">SPH</div>
                                                            <div className="p-2 text-center">CYL</div>
                                                            <div className="p-2 text-center">AXIS</div>
                                                            <div className="p-2 text-center">ADD</div>
                                                            <div className="p-2 text-center">VA</div>
                                                            <div className="p-2 text-center">IPD</div>
                                                        </div>
                                                        {record.refraction.od && (
                                                            <div className="grid grid-cols-7 border-b">
                                                                <div className="p-2 font-bold text-blue-700">OD</div>
                                                                <div className="p-2 text-center">{record.refraction.od.sph || '+0.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.od.cyl || '-0.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.od.axis || '180'}</div>
                                                                <div className="p-2 text-center">{record.refraction.od.add || '+2.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.od.va || '6/6'}</div>
                                                                <div className="p-2 text-center">{record.refraction.od.ipd || '31'}</div>
                                                            </div>
                                                        )}
                                                        {record.refraction.os && (
                                                            <div className="grid grid-cols-7">
                                                                <div className="p-2 font-bold text-green-700">OS</div>
                                                                <div className="p-2 text-center">{record.refraction.os.sph || '+0.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.os.cyl || '-0.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.os.axis || '180'}</div>
                                                                <div className="p-2 text-center">{record.refraction.os.add || '+2.00'}</div>
                                                                <div className="p-2 text-center">{record.refraction.os.va || '6/6'}</div>
                                                                <div className="p-2 text-center">{record.refraction.os.ipd || '31'}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Diagnosis ─── */}
                                            {record.diagnosis.length > 0 && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Stethoscope className="h-3.5 w-3.5 text-indigo-500" />
                                                        Diagnosis
                                                    </h5>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {record.diagnosis.map((d, i) => (
                                                            <span key={i} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium border border-indigo-100">
                                                                {d}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Prescription ─── */}
                                            {record.prescription && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                                        <Pill className="h-3.5 w-3.5 text-emerald-500" />
                                                        Prescription
                                                    </h5>
                                                    <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 font-mono text-xs text-slate-800 whitespace-pre-line">
                                                        {record.prescription}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Plan of Care ─── */}
                                            {hasPlan && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Plan of Care</h5>
                                                    <div className="grid sm:grid-cols-2 gap-3 bg-slate-50 rounded-lg p-3 text-xs">
                                                        {record.plan.problem && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Problem</span>
                                                                <p className="text-slate-700">{record.plan.problem}</p>
                                                            </div>
                                                        )}
                                                        {record.plan.intervention && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Intervention</span>
                                                                <p className="text-slate-700">{record.plan.intervention}</p>
                                                            </div>
                                                        )}
                                                        {record.plan.goal && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Goal</span>
                                                                <p className="text-slate-700">{record.plan.goal}</p>
                                                            </div>
                                                        )}
                                                        {record.plan.outcome && (
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Outcome</span>
                                                                <p className="text-slate-700">{record.plan.outcome}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* ─── Follow Up ─── */}
                                            {record.follow_up_date && (
                                                <div className="flex items-center gap-2 text-xs">
                                                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                                                    <span className="font-semibold text-slate-600">Follow Up:</span>
                                                    <span className="text-blue-700 font-bold">
                                                        {formatDate(record.follow_up_date)}
                                                        {record.follow_up_time && ` at ${record.follow_up_time}`}
                                                    </span>
                                                </div>
                                            )}

                                            {/* ─── Labs Ordered ─── */}
                                            {record.labs_ordered && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Labs Ordered</h5>
                                                    <p className="text-xs text-slate-700 bg-blue-50 p-2 rounded border border-blue-100">{record.labs_ordered}</p>
                                                </div>
                                            )}

                                            {/* ─── Investigations ─── */}
                                            {record.investigations.length > 0 && (
                                                <div>
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Investigations</h5>
                                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                                        {record.investigations.map((inv, i) => {
                                                            const isImage = inv.type?.startsWith('image/') ||
                                                                ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(inv.url?.split('.').pop()?.toLowerCase() || '')
                                                            return (
                                                                <a
                                                                    key={i}
                                                                    href={inv.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="aspect-square border rounded-lg overflow-hidden bg-slate-100 relative group hover:ring-2 hover:ring-blue-300 transition-all"
                                                                >
                                                                    {isImage ? (
                                                                        <img src={inv.url} alt={inv.name || 'Investigation'} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                                            <FileText className="h-6 w-6" />
                                                                        </div>
                                                                    )}
                                                                    {inv.name && (
                                                                        <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] p-1 truncate">
                                                                            {inv.name}
                                                                        </div>
                                                                    )}
                                                                </a>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-8px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    )
}
