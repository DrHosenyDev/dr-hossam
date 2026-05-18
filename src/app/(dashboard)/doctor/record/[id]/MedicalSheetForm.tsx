'use client'

import { saveMedicalRecord, updateMedicalRecord } from '../actions'
import { useState } from 'react'
import { Eye, Save, Printer, Activity, FileText, Wand2, UploadCloud, LayoutDashboard, Stethoscope, ClipboardCheck, ArrowUpRight, Lock } from 'lucide-react'
import { lookupICD11 } from '../icd'
import Link from 'next/link'
import { format } from 'date-fns'



function DiagnosisInput({ defaultValue = '' }: { defaultValue?: string }) {
    const [value, setValue] = useState(defaultValue)
    const [generating, setGenerating] = useState(false)
    const [aiResult, setAiResult] = useState<{ codes: { condition: string; icd11: string; description: string }[]; error?: string } | null>(null)

    const handleGenerate = async () => {
        if (!value) return
        setGenerating(true)
        setAiResult(null)

        try {
            const response = await fetch('/api/icd11', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ diagnosis: value })
            })

            const result = await response.json()
            setAiResult(result)

            // Auto-append codes to diagnosis if found
            if (result.codes && result.codes.length > 0) {
                const codesStr = result.codes.map((c: any) => c.icd11).join(', ')
                if (!value.includes(codesStr)) {
                    setValue(prev => `${prev} [${codesStr}]`)
                }
            }
        } catch (error) {
            console.error('ICD-11 lookup error:', error)
            setAiResult({ codes: [], error: 'Failed to connect to AI service' })
        }

        setGenerating(false)
    }

    return (
        <div className="space-y-3">
            <div className="relative">
                <textarea
                    name="diagnosis"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full rounded-md border p-3 font-medium text-lg pr-32"
                    placeholder="e.g. Senile Cataract..."
                    rows={3}
                />
                <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={generating || !value}
                    className="absolute right-2 bottom-2 inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1.5 rounded-md text-xs font-medium shadow-sm hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all"
                >
                    <Wand2 className="h-3 w-3" />
                    {generating ? 'AI Analyzing...' : '✨ Generate ICD-11'}
                </button>
            </div>

            {/* AI Results */}
            {aiResult && (
                <div className={`rounded-lg border p-3 text-sm ${aiResult.error ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                    {aiResult.error ? (
                        <p className="text-red-600">{aiResult.error}</p>
                    ) : aiResult.codes && aiResult.codes.length > 0 ? (
                        <div className="space-y-2">
                            <p className="font-semibold text-emerald-700 flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                                ICD-11 Codes Found:
                            </p>
                            <div className="space-y-1">
                                {aiResult.codes.map((code, idx) => (
                                    <div key={idx} className="flex items-center gap-2 bg-white rounded px-2 py-1 border border-emerald-100">
                                        <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{code.icd11}</span>
                                        <span className="text-slate-700">{code.description}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <p className="text-amber-600">No ICD-11 codes found for this diagnosis.</p>
                    )}
                </div>
            )}

            <p className="text-xs text-muted-foreground">Type a diagnosis and click "Generate ICD-11" to use AI to find the official WHO code.</p>
        </div>
    )
}


function InvestigationsGallery({ defaultValue = [] }: { defaultValue?: any[] }) {
    const [files, setFiles] = useState<{ name: string; url: string; type: string }[]>(defaultValue)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return

        setUploading(true)
        setError(null)
        const file = e.target.files[0]

        try {
            const formData = new FormData()
            formData.append('file', file)

            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Upload failed')
            }

            const newFile = { name: data.name, url: data.url, type: file.type }

            setFiles(prev => {
                const updated = [...prev, newFile]
                return updated
            })
        } catch (err: any) {
            const errorMsg = err?.message || 'Error uploading file.'
            setError(errorMsg)
            console.error('Upload failed:', err)
        } finally {
            setUploading(false)
        }
    }

    const handleRemove = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    // Helper to check if file is image (by type or URL extension)
    const isImage = (f: any) => {
        if (f.type?.startsWith('image/')) return true
        const ext = f.url?.split('.').pop()?.toLowerCase()
        return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext || '')
    }

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {files.map((f, i) => {
                    if (!f || !f.url) return null
                    return (
                        <div key={i} className="relative group rounded-lg border overflow-hidden aspect-square bg-slate-100 flex items-center justify-center">
                            {isImage(f) ? (
                                <a href={f.url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                                    <img src={f.url} alt={f.name || 'Investigation'} className="object-cover w-full h-full" />
                                </a>
                            ) : (
                                <a href={f.url} target="_blank" rel="noopener noreferrer" className="w-full h-full flex items-center justify-center">
                                    <FileText className="h-8 w-8 text-slate-400" />
                                </a>
                            )}
                            {/* Hover overlay with name */}
                            <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-xs p-2 truncate">
                                {f.name || 'File'}
                            </div>
                            {/* Delete button */}
                            <button
                                type="button"
                                onClick={() => handleRemove(i)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-lg"
                                title="Remove file"
                            >
                                ×
                            </button>
                        </div>
                    )
                })}
                <label className="border-2 border-dashed rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
                    <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} accept="image/*,application/pdf" />
                    {uploading ? (
                        <Activity className="h-6 w-6 text-primary animate-spin" />
                    ) : (
                        <UploadCloud className="h-6 w-6 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground mt-2">Upload</span>
                </label>
            </div>
            {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                </div>
            )}
            <p className="text-xs text-slate-500">Files ready to save: {files.length}</p>
            <input type="hidden" name="investigations" value={JSON.stringify(files)} />
        </div>
    )
}




export default function MedicalSheetForm({ appointment, vitals, patient, initialData, isPrefillMode = false, reports = [], readOnly = false }: { appointment?: any, vitals?: any, patient?: any, initialData?: any, isPrefillMode?: boolean, reports?: any[], readOnly?: boolean }) {
    const [loading, setLoading] = useState(false)

    // Edit mode: editing existing record (from records list) OR continuing from last (update existing record)
    // New mode: creating a brand new record (start fresh examination)
    const isEditMode = !!initialData

    // ... (helper functions same) ...
    const getVal = (path: string, fallback = '') => {
        if (!initialData) return fallback
        const keys = path.split('.')
        let result = initialData
        for (const key of keys) {
            result = result?.[key]
        }
        return result !== undefined && result !== null ? result : fallback
    }

    const getExamVal = (key: string, side: 'od' | 'os') => {
        return initialData?.exam_detailed?.[key]?.[side] || ''
    }

    const handleSubmit = async (formData: FormData) => {
        if (readOnly) return // Prevent submission in read-only mode
        if (loading) return // Prevent double submission
        setLoading(true)
        try {
            const action = isEditMode ? updateMedicalRecord : saveMedicalRecord
            const result = await action(formData)
            // Only show error if we get an explicit error back
            // (If redirect happens, this code won't run - redirect throws)
            if (result && result.error) {
                console.error(result.error)
                alert(`Error: ${result.error}`)
                setLoading(false)
            }
            // If we reach here with no error, the save was successful
            // but redirect didn't happen (unusual case)
        } catch (e: any) {
            // Check if this is a Next.js redirect (which throws an error)
            // Redirects have error.digest starting with "NEXT_REDIRECT"
            if (e?.digest?.startsWith('NEXT_REDIRECT')) {
                // This is a successful redirect, not an error - do nothing
                return
            }
            console.error('Submission error:', e)
            alert('An unexpected error occurred: ' + (e?.message || 'Unknown error'))
            setLoading(false)
        }
    }

    return (
        <form action={handleSubmit} className="space-y-6 pb-24">
            {/* ... hidden inputs ... */}
            {isEditMode ? (
                <input type="hidden" name="record_id" value={initialData.id} />
            ) : (
                <input type="hidden" name="appointment_id" value={appointment?.id} />
            )}
            {isPrefillMode && appointment && (
                <input type="hidden" name="complete_appointment_id" value={appointment.id} />
            )}
            <input type="hidden" name="patient_id" value={patient?.id || initialData?.patient_id} />

            {readOnly && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm">
                    <div className="flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        <p className="font-bold">READ-ONLY MODE ACTIVE</p>
                    </div>
                    <p className="text-sm">You are viewing a past examination. Modifications are disabled.</p>
                </div>
            )}

            <div className="space-y-12">
                {/* Fieldset disables inputs for generic tabs in read-only mode */}
                <fieldset disabled={readOnly} className="block border-none p-0 m-0 min-w-0 space-y-12">

                    {/* SECTION 1: OVERVIEW */}
                    <section id="overview" className="scroll-mt-32 space-y-6">
                        <div className="rounded-xl border bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-lg font-semibold flex items-center gap-2 text-primary border-b pb-2">
                                <FileText className="h-5 w-5" />
                                Medical History & Vitals
                            </h3>
                            <div className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="font-medium text-sm text-slate-700">Presenting Complaint</label>
                                        <textarea name="presenting_complaint" defaultValue={getVal('presenting_complaint')} className="w-full rounded-lg border-slate-200 p-3 min-h-[100px] focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50 disabled:text-slate-500" placeholder="Patient's main complaint..."></textarea>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="font-medium text-sm text-slate-700">General Medical History</label>
                                            <textarea name="medical_history" defaultValue={getVal('medical_history')} className="w-full rounded-lg border-slate-200 p-3 disabled:bg-slate-50 disabled:text-slate-500" placeholder="Diabetes, HTN..."></textarea>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="font-medium text-sm text-slate-700">Allergies</label>
                                            <input name="adverse_drug_reactions" defaultValue={getVal('adverse_drug_reactions')} className="w-full rounded-lg border-slate-200 px-3 py-2 disabled:bg-slate-50 disabled:text-slate-500" placeholder="Drug allergies..." />
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t pt-4 grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="font-medium text-sm text-slate-700">Current Medications</label>
                                        <textarea name="current_medications" defaultValue={getVal('current_medications')} className="w-full rounded-lg border-slate-200 p-3 disabled:bg-slate-50 disabled:text-slate-500" placeholder="List medications..."></textarea>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="font-medium text-sm text-slate-700">Past Surgical History</label>
                                        <textarea name="past_surgical_history" defaultValue={getVal('past_surgical_history')} className="w-full rounded-lg border-slate-200 p-3 disabled:bg-slate-50 disabled:text-slate-500" placeholder="Previous eye surgeries..."></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Investigations Gallery */}
                        <div className="rounded-xl border bg-white p-6 shadow-sm">
                            <label className="font-semibold text-base text-primary flex items-center gap-2 mb-4 border-b pb-2">
                                <UploadCloud className="h-5 w-5" />
                                Investigations (Labs & Imaging)
                            </label>

                            <div className="mb-6 space-y-2">
                                <label className="font-medium text-sm text-slate-700">Order Labs/Investigations</label>
                                <textarea
                                    name="labs_ordered"
                                    defaultValue={getVal('labs_ordered')}
                                    className="w-full rounded-lg border-slate-200 p-3 disabled:bg-slate-50 disabled:text-slate-500"
                                    placeholder="e.g. CBC, Liver Function Test, OCT macula..."
                                    rows={3}
                                />
                                <p className="text-xs text-muted-foreground">List investigations for the patient to perform.</p>
                            </div>

                            <label className="font-medium text-sm text-slate-700 block mb-2">Upload Reports</label>
                            <InvestigationsGallery defaultValue={(() => {
                                try {
                                    if (!initialData?.investigations) return []
                                    let arr = typeof initialData.investigations === 'string'
                                        ? JSON.parse(initialData.investigations)
                                        : initialData.investigations
                                    if (Array.isArray(arr)) {
                                        arr = arr.map((item: any) => {
                                            if (typeof item === 'string') {
                                                try { return JSON.parse(item) } catch { return null }
                                            }
                                            return item
                                        }).filter(Boolean)
                                    }
                                    return arr
                                } catch { return [] }
                            })()} />
                        </div>
                    </section>

                    {/* SECTION 2: EXAMINATION */}
                    <section id="exam" className="scroll-mt-32 space-y-6">
                        {/* Detailed Ocular Exam */}
                        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                            <div className="bg-slate-50 border-b px-6 py-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <Eye className="h-5 w-5 text-primary" />
                                    <h3 className="font-semibold text-primary">Detailed Ocular Examination</h3>
                                </div>
                                {/* Column Headers */}
                                <div className="grid grid-cols-12 text-xs font-bold uppercase tracking-wider">
                                    <div className="col-span-12 sm:col-span-3"></div>
                                    <div className="col-span-6 sm:col-span-4 text-center py-2 bg-blue-50 rounded-t-lg border-l border-r border-t border-blue-200 text-blue-700">
                                        OD (Right Eye)
                                    </div>
                                    <div className="col-span-6 sm:col-span-5 text-center py-2 bg-green-50 rounded-t-lg border-r border-t border-green-200 text-green-700">
                                        OS (Left Eye)
                                    </div>
                                </div>
                            </div>

                            <div className="divide-y text-sm">
                                {[
                                    { label: 'VA (Unc)', name: 'va_unc' },
                                    { label: 'VA (Corr)', name: 'va_corr' },
                                    { label: 'IOP (mmHg)', name: 'iop', type: 'number', step: '0.1' },
                                    { label: 'External Examination', name: 'external' },
                                    { label: 'Eyelid & Ptosis', name: 'lids' },
                                    { label: 'Extraocular Muscles (EOM)', name: 'eom' },
                                    { label: 'Nasolacrimal System', name: 'nld' },
                                    { label: 'Conjunctiva', name: 'conjunctiva' },
                                    { label: 'Cornea & Sclera', name: 'cornea' },
                                    { label: 'Ant. Chamber (Depth & Status)', name: 'ac' },
                                    { label: 'Iris', name: 'iris' },
                                    { label: 'Pupil (Size & Reaction)', name: 'pupil' },
                                    { label: 'Lens', name: 'lens' },
                                    { label: 'Retina (Fundus)', name: 'fundus' },
                                    { label: 'Disc', name: 'disc' },
                                ].map((row) => (
                                    <div key={row.name} className="grid grid-cols-12 hover:bg-slate-50/50 transition-colors">
                                        <div className="col-span-12 sm:col-span-3 p-3 font-medium text-slate-700 bg-slate-50/30 sm:bg-transparent flex items-center">
                                            {row.label}
                                        </div>
                                        <div className="col-span-6 sm:col-span-4 p-2 border-r sm:border-r-0 sm:border-l">
                                            {row.type === 'number' ? (
                                                <input
                                                    name={row.name === 'iop' ? 'iop_od' : `exam_od_${row.name}`}
                                                    type="number"
                                                    step={row.step}
                                                    defaultValue={row.name === 'iop' ? getVal('iop_od') : getExamVal(row.name, 'od')}
                                                    className="w-full rounded border-slate-200 px-3 py-1.5 text-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-400 disabled:bg-slate-50 disabled:text-slate-500"
                                                    placeholder="Normal"
                                                />
                                            ) : (
                                                <textarea
                                                    name={`exam_od_${row.name}`}
                                                    rows={1}
                                                    defaultValue={getExamVal(row.name, 'od')}
                                                    className="w-full rounded border-slate-200 px-3 py-1.5 text-sm focus:border-blue-400 focus:ring-1 focus:ring-blue-400 disabled:bg-slate-50 disabled:text-slate-500 resize-y min-h-[32px]"
                                                    placeholder="Normal"
                                                />
                                            )}
                                        </div>
                                        <div className="col-span-6 sm:col-span-5 p-2 border-l">
                                            {row.type === 'number' ? (
                                                <input
                                                    name={row.name === 'iop' ? 'iop_os' : `exam_os_${row.name}`}
                                                    type="number"
                                                    step={row.step}
                                                    defaultValue={row.name === 'iop' ? getVal('iop_os') : getExamVal(row.name, 'os')}
                                                    className="w-full rounded border-slate-200 px-3 py-1.5 text-sm focus:border-green-400 focus:ring-1 focus:ring-green-400 disabled:bg-slate-50 disabled:text-slate-500"
                                                    placeholder="Normal"
                                                />
                                            ) : (
                                                <textarea
                                                    name={`exam_os_${row.name}`}
                                                    rows={1}
                                                    defaultValue={getExamVal(row.name, 'os')}
                                                    className="w-full rounded border-slate-200 px-3 py-1.5 text-sm focus:border-green-400 focus:ring-1 focus:ring-green-400 disabled:bg-slate-50 disabled:text-slate-500 resize-y min-h-[32px]"
                                                    placeholder="Normal"
                                                />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Auto Ref */}
                        <div className="rounded-xl border bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-base font-semibold text-slate-800 border-b pb-2">Auto Ref</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-center border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-slate-100/50 text-xs uppercase text-slate-500">
                                            <th className="p-3 border-b">Eye</th>
                                            <th className="p-3 border-b"></th>
                                            <th className="p-3 border-b">SPH</th>
                                            <th className="p-3 border-b">CYL</th>
                                            <th className="p-3 border-b">AXIS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-3 border-b font-bold text-blue-700" rowSpan={2}>OD</td>
                                            <td className="p-2 border-b text-xs font-semibold text-slate-500">Pre</td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_pre_sph" defaultValue={getVal('auto_ref_od.pre.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_pre_cyl" defaultValue={getVal('auto_ref_od.pre.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_pre_axis" defaultValue={getVal('auto_ref_od.pre.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                        </tr>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-2 border-b text-xs font-semibold text-slate-500">Post</td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_post_sph" defaultValue={getVal('auto_ref_od.post.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_post_cyl" defaultValue={getVal('auto_ref_od.post.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_od_post_axis" defaultValue={getVal('auto_ref_od.post.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                        </tr>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-3 border-b font-bold text-green-700" rowSpan={2}>OS</td>
                                            <td className="p-2 border-b text-xs font-semibold text-slate-500">Pre</td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_pre_sph" defaultValue={getVal('auto_ref_os.pre.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_pre_cyl" defaultValue={getVal('auto_ref_os.pre.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_pre_axis" defaultValue={getVal('auto_ref_os.pre.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                        </tr>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-2 border-b text-xs font-semibold text-slate-500">Post</td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_post_sph" defaultValue={getVal('auto_ref_os.post.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_post_cyl" defaultValue={getVal('auto_ref_os.post.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="auto_ref_os_post_axis" defaultValue={getVal('auto_ref_os.post.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Refraction */}
                        <div className="rounded-xl border bg-white p-6 shadow-sm">
                            <h3 className="mb-4 text-base font-semibold text-slate-800 border-b pb-2">Refraction</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-center border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-slate-100/50 text-xs uppercase text-slate-500">
                                            <th className="p-3 border-b">Eye</th>
                                            <th className="p-3 border-b">SPH</th>
                                            <th className="p-3 border-b">CYL</th>
                                            <th className="p-3 border-b">AXIS</th>
                                            <th className="p-3 border-b">ADD</th>
                                            <th className="p-3 border-b">VA</th>
                                            <th className="p-3 border-b">IPD</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-3 border-b font-bold text-blue-700">OD</td>
                                            <td className="p-2 border-b"><input name="ref_od_sph" defaultValue={getVal('refraction_od.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_od_cyl" defaultValue={getVal('refraction_od.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_od_axis" defaultValue={getVal('refraction_od.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                            <td className="p-2 border-b"><input name="ref_od_add" defaultValue={getVal('refraction_od.add')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+2.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_od_va" defaultValue={getVal('refraction_od.va')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="6/6" /></td>
                                            <td className="p-2 border-b"><input name="ref_od_ipd" defaultValue={getVal('refraction_od.ipd')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="31" /></td>
                                        </tr>
                                        <tr className="group hover:bg-slate-50">
                                            <td className="p-3 border-b font-bold text-green-700">OS</td>
                                            <td className="p-2 border-b"><input name="ref_os_sph" defaultValue={getVal('refraction_os.sph')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+0.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_os_cyl" defaultValue={getVal('refraction_os.cyl')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="-0.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_os_axis" defaultValue={getVal('refraction_os.axis')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="180" /></td>
                                            <td className="p-2 border-b"><input name="ref_os_add" defaultValue={getVal('refraction_os.add')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="+2.00" /></td>
                                            <td className="p-2 border-b"><input name="ref_os_va" defaultValue={getVal('refraction_os.va')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="6/6" /></td>
                                            <td className="p-2 border-b"><input name="ref_os_ipd" defaultValue={getVal('refraction_os.ipd')} className="w-full text-center bg-transparent hover:bg-white focus:bg-white rounded py-1 disabled:text-slate-500" placeholder="31" /></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    {/* SECTION 3: PLAN */}
                    <section id="plan" className="scroll-mt-32 space-y-6">
                        <div className="rounded-xl border bg-white p-6 shadow-sm space-y-8">
                            <h3 className="text-lg font-semibold text-primary border-b pb-2 flex items-center gap-2">
                                <ClipboardCheck className="h-5 w-5" />
                                Assessment & Plan
                            </h3>

                            {/* Diagnosis */}
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Diagnosis</h3>
                                <DiagnosisInput defaultValue={initialData?.diagnosis?.[0]} />
                            </div>

                            <div className="grid md:grid-cols-2 gap-8">
                                {/* Prescription */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Prescription</h3>
                                    <textarea
                                        name="prescription_text"
                                        defaultValue={getVal('prescription_text')}
                                        className="w-full rounded-lg border-slate-200 p-4 min-h-[160px] text-sm leading-relaxed disabled:bg-slate-50 disabled:text-slate-500"
                                        placeholder="Rx Details..."
                                    ></textarea>
                                </div>

                                {/* Plan of Care */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Plan of Care</h3>
                                    <div className="space-y-4">
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-slate-500">Problem / Diagnosis Note</label>
                                                <textarea name="plan_problem" defaultValue={getVal('plan_of_care.problem')} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500 resize-y min-h-[40px]" placeholder="Main problem..." rows={2}></textarea>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-slate-500">Goal of Treatment</label>
                                                <textarea name="plan_goal" defaultValue={getVal('plan_of_care.goal')} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500 resize-y min-h-[40px]" placeholder="e.g. Reduce IOP < 15..." rows={2}></textarea>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500">Intervention / Procedure</label>
                                            <textarea name="plan_intervention" defaultValue={getVal('plan_of_care.intervention')} className="w-full rounded-lg border-slate-200 p-3 text-sm disabled:bg-slate-50 disabled:text-slate-500" rows={2} placeholder="Intervention..."></textarea>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-slate-500">Expected Outcome</label>
                                                <textarea name="plan_outcome" defaultValue={getVal('plan_of_care.outcome')} className="w-full rounded-lg border-slate-200 p-3 text-sm disabled:bg-slate-50 disabled:text-slate-500" rows={2} placeholder="Expected Outcome..."></textarea>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-slate-500">Timeframe</label>
                                                <textarea name="plan_timeframe" defaultValue={getVal('plan_of_care.timeframe')} className="w-full rounded-lg border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500 resize-y min-h-[40px]" placeholder="e.g. 2 weeks" rows={2}></textarea>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Follow Up */}
                            <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex flex-col sm:flex-row items-end gap-4">
                                <div className="flex-1 w-full space-y-1.5">
                                    <label className="font-bold text-sm text-blue-900 block">Follow Up Date</label>
                                    <input
                                        type="date"
                                        name="follow_up_date"
                                        defaultValue={getVal('follow_up_date')}
                                        className="w-full rounded-lg border-blue-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500"
                                    />
                                </div>
                                <div className="w-32 space-y-1.5">
                                    <label className="font-bold text-sm text-blue-900 block">Time</label>
                                    <input
                                        type="time"
                                        name="follow_up_time"
                                        defaultValue={getVal('follow_up_time') || '10:00'}
                                        className="w-full rounded-lg border-blue-200 px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-500"
                                    />
                                </div>
                                <div className="flex-1 text-sm text-blue-700/80 pb-2">
                                    Auto-books appointment.
                                </div>
                            </div>

                            {/* Patient Education */}
                            <div className="space-y-2">
                                <label className="font-medium text-sm text-slate-700">Patient Education Notes</label>
                                <textarea
                                    name="patient_education"
                                    defaultValue={getVal('patient_education')}
                                    className="w-full rounded-lg border-slate-200 p-3 h-20 text-sm disabled:bg-slate-50 disabled:text-slate-500"
                                    placeholder="Instructions given to patient..."
                                ></textarea>
                            </div>
                        </div>
                    </section>
                </fieldset>

                {/* SECTION 4: REPORTS (Outside Fieldset to remain interactive) */}
                <section id="reports" className="scroll-mt-32">
                    <div className="rounded-xl border bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6 border-b pb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Patient Reports
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">Generated medical documents.</p>
                            </div>
                            <Link
                                href={`/doctor/record/${patient?.id || initialData?.patient_id}/report/new`}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                            >
                                <ArrowUpRight className="h-4 w-4" />
                                Create New
                            </Link>
                        </div>

                        {reports && reports.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {reports.map((report) => (
                                    <div key={report.id} className="flex items-center justify-between p-4 rounded-lg border bg-slate-50/50 hover:bg-white hover:border-blue-200 transition-all group">
                                        <div className="min-w-0">
                                            <div className="font-semibold text-sm capitalize flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                                                {report.type.replace('_', ' ')}
                                            </div>
                                            <div className="text-xs text-muted-foreground mt-0.5 ml-6">
                                                {format(new Date(report.created_at), 'MMM d, yyyy • h:mm a')}
                                            </div>
                                        </div>
                                        <Link
                                            href={`/doctor/reports/${report.id}/print`}
                                            target="_blank"
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                            title="Print Report"
                                        >
                                            <Printer className="h-4 w-4" />
                                        </Link >
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-lg border border-dashed">
                                <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">No reports created yet.</p>
                            </div>
                        )}
                    </div>
                </section>

            </div>

            {/* Sticky Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t flex flex-col sm:flex-row items-center justify-end gap-3 lg:left-64 z-50">
                <button type="button" className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium border rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors">
                    <Printer className="h-4 w-4" />
                    Print Rx
                </button>
                {!readOnly && (
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full sm:w-auto px-6 py-2.5 text-sm font-bold bg-primary text-white rounded-xl hover:bg-primary/90 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Save className="h-4 w-4" />
                        {loading ? 'Saving...' : (isEditMode ? 'Update Record' : 'Save & Finalize')}
                    </button>
                )}
            </div>
        </form>
    )
}
