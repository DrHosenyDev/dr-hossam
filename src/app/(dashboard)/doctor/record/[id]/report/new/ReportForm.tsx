'use client'

import { useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { FileText, Save, ArrowLeft, Printer, Download, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { createReport } from '@/app/(dashboard)/doctor/reports/actions'
import { format } from 'date-fns'

interface ReportFormProps {
    patientId: string
    patient: {
        full_name: string
        serial_number?: number
        medical_id?: string
    }
}

export default function ReportForm({ patientId, patient }: ReportFormProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState(searchParams.get('type') || 'medical_report')

    // State for Care Plan fields (to allow fetch & manual edit)
    const [carePlan, setCarePlan] = useState({
        diagnosis: '',
        problem: '',
        intervention: '',
        goal: '',
        outcome: '',
        timeframe: ''
    })
    const [fetchingCarePlan, setFetchingCarePlan] = useState(false)

    const currentDate = format(new Date(), 'yyyy-MM-dd')
    const currentTime = format(new Date(), 'HH:mm')

    // Fetch Plan of Care from patient's latest medical record
    const fetchCarePlanFromRecord = async () => {
        setFetchingCarePlan(true)
        try {
            const res = await fetch(`/api/patient/${patientId}/care-plan`)
            const data = await res.json()
            if (data.success && data.carePlan) {
                setCarePlan({
                    diagnosis: data.diagnosis || '',
                    problem: data.carePlan.problem || '',
                    intervention: data.carePlan.intervention || '',
                    goal: data.carePlan.goal || '',
                    outcome: data.carePlan.outcome || '',
                    timeframe: data.carePlan.timeframe || ''
                })
            } else {
                alert('No care plan found in patient records.')
            }
        } catch (e) {
            console.error(e)
            alert('Failed to fetch care plan')
        } finally {
            setFetchingCarePlan(false)
        }
    }

    const handleSave = async (formData: FormData) => {
        setLoading(true)
        try {
            const res = await createReport(formData)
            if (res?.error) {
                alert(res.error)
            } else if (res?.success) {
                router.push(`/doctor/reports/${res.reportId}/print`)
            }
        } catch (e) {
            console.error(e)
            alert('Failed to save report')
        } finally {
            setLoading(false)
        }
    }

    const backLink = searchParams.get('from') === 'reports'
        ? `/doctor/reports/patient/${patientId}`
        : `/doctor/record/${patientId}`

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <Link
                    href={backLink}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                    <ArrowLeft className="h-5 w-5 text-slate-500" />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create New Report</h2>
                    <p className="text-muted-foreground">Select a template and fill in the details.</p>
                </div>
            </div>

            {/* Template Selector */}
            <div className="flex p-1 bg-slate-100 rounded-xl overflow-x-auto">
                {[
                    { id: 'medical_report', label: 'Medical Report / تقرير طبي' },
                    { id: 'referral', label: 'Referral / استشارة' },
                    { id: 'care_plan', label: 'Care Plan / خطة رعاية' },
                    { id: 'consent', label: 'Consent / إقرار' },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 min-w-[140px] px-4 py-2.5 text-sm font-medium rounded-lg transition-all
                            ${activeTab === tab.id
                                ? 'bg-white text-primary shadow-sm ring-1 ring-slate-200'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                            }
                        `}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Dynamic Form */}
            <form action={handleSave} className="bg-white rounded-xl border shadow-sm p-6 sm:p-8 space-y-6">
                <input type="hidden" name="patient_id" value={patientId} />
                <input type="hidden" name="type" value={activeTab} />

                {/* Common Fields - Row 1: IDs and Dates */}
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Serial # / الرقم التسلسلي</label>
                        <div className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-blue-700 bg-blue-50">
                            #{patient.serial_number || '-'}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Medical ID / الرقم الطبي</label>
                        <input
                            name="medical_id"
                            type="text"
                            defaultValue={patient.medical_id || ''}
                            placeholder="File Number"
                            className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Report Date / التاريخ</label>
                        <input
                            name="report_date"
                            type="date"
                            defaultValue={currentDate}
                            className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Time / الوقت</label>
                        <input
                            name="report_time"
                            type="time"
                            defaultValue={currentTime}
                            className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                {/* Common Fields - Row 2: Patient Full Name */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Patient Full Name / اسم المريض رباعي</label>
                    <input
                        name="patient_full_name"
                        type="text"
                        defaultValue={patient.full_name || ''}
                        placeholder="الاسم الرباعي للمريض"
                        className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm font-medium"
                        dir="auto"
                    />
                    <p className="text-xs text-muted-foreground mt-1">يمكنك تعديل اسم المريض ليظهر في التقرير</p>
                </div>

                {/* 1. MEDICAL REPORT */}
                {activeTab === 'medical_report' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 text-sm mb-6">
                            <h4 className="font-bold flex items-center gap-2 mb-1">
                                <FileText className="h-4 w-4" />
                                Medical Report Template
                            </h4>
                            <p>Standard medical report detailing patient condition and recommendations.</p>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">To Whom It May Concern (Destination)</label>
                                <input name="destination" type="text" className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" placeholder="e.g. School Authority, Employer..." required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis / التشخيص</label>
                                <textarea name="diagnosis" rows={2} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">General Condition / الحالة العامة</label>
                                <textarea name="condition" rows={3} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Recommendation / التوصية</label>
                                <textarea name="recommendation" rows={4} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                        </div>
                    </div>
                )}

                {/* 2. REFERRAL FORM */}
                {activeTab === 'referral' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="p-4 bg-purple-50 border border-purple-100 rounded-lg text-purple-800 text-sm mb-6">
                            <h4 className="font-bold flex items-center gap-2 mb-1">
                                <FileText className="h-4 w-4" />
                                Referral Form (استشارة خارجية)
                            </h4>
                            <p>For referring patients to other specialists.</p>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Referred Specialty / التخصص المحول له</label>
                                <input name="specialty" type="text" className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis / التشخيص</label>
                                <textarea name="diagnosis" rows={2} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Consultation / سبب الاستشارة</label>
                                <textarea name="reason" rows={4} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. CARE PLAN */}
                {activeTab === 'care_plan' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-green-800 text-sm mb-6 flex items-center justify-between">
                            <div>
                                <h4 className="font-bold flex items-center gap-2 mb-1">
                                    <FileText className="h-4 w-4" />
                                    Plan of Care (خطة الرعاية)
                                </h4>
                                <p>Structured care plan with goals and outcomes.</p>
                            </div>
                            <button
                                type="button"
                                onClick={fetchCarePlanFromRecord}
                                disabled={fetchingCarePlan}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                <RefreshCw className={`h-4 w-4 ${fetchingCarePlan ? 'animate-spin' : ''}`} />
                                {fetchingCarePlan ? 'Fetching...' : 'Fetch from Record'}
                            </button>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis / التشخيص</label>
                                <input
                                    name="diagnosis"
                                    type="text"
                                    value={carePlan.diagnosis}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, diagnosis: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Patient Problem / مشكلة المريض</label>
                                <textarea
                                    name="problem"
                                    rows={2}
                                    value={carePlan.problem}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, problem: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right"
                                    dir="rtl"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Intervention / التدخل</label>
                                <textarea
                                    name="intervention"
                                    rows={2}
                                    value={carePlan.intervention}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, intervention: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right"
                                    dir="rtl"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Measurable Goal / الهدف القابل للقياس</label>
                                <textarea
                                    name="goal"
                                    rows={2}
                                    value={carePlan.goal}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, goal: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right"
                                    dir="rtl"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Outcome / النتيجة</label>
                                <textarea
                                    name="outcome"
                                    rows={2}
                                    value={carePlan.outcome}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, outcome: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right"
                                    dir="rtl"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Time Frame / الإطار الزمني</label>
                                <input
                                    name="timeframe"
                                    type="text"
                                    value={carePlan.timeframe}
                                    onChange={(e) => setCarePlan(prev => ({ ...prev, timeframe: e.target.value }))}
                                    className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right"
                                    dir="rtl"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* 4. CONSENT FORM */}
                {activeTab === 'consent' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-red-800 text-sm mb-6">
                            <h4 className="font-bold flex items-center gap-2 mb-1">
                                <FileText className="h-4 w-4" />
                                Invasive Procedure Consent (إقرار موافقة)
                            </h4>
                            <p>Official consent form for surgical or invasive procedures.</p>
                        </div>

                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Procedure Name / اسم الإجراء التداخلي</label>
                                <input name="procedure_name" type="text" className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Anesthesia Type / نوع التخدير</label>
                                <select name="anesthesia" className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm">
                                    <option value="Local / موضعي">Local / موضعي</option>
                                    <option value="General / كلي">General / كلي</option>
                                    <option value="Sedation / مهدئ">Sedation / مهدئ</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Purpose / الهدف من الإجراء</label>
                                <textarea name="purpose" rows={2} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Alternatives / البدائل</label>
                                <textarea name="alternatives" rows={2} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Risks & Complications / المضاعفات والمخاطر</label>
                                <textarea name="risks" rows={3} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm text-right" dir="rtl" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Witness Name / اسم الشاهد</label>
                                <input name="witness_name" type="text" className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm" />
                            </div>
                        </div>
                    </div>
                )}

                <div className="pt-6 border-t flex items-center justify-end gap-3">
                    <Link
                        href={backLink}
                        className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-slate-900 rounded-lg shadow-lg shadow-slate-900/10 hover:bg-slate-800 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : (
                            <>
                                <Save className="h-4 w-4" />
                                Save & Print
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    )
}
