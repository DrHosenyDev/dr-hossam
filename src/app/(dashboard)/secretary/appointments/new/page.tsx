
'use client'

import { createAppointment, searchPatients, getAllPatients } from '../actions'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Search, User, Check, Users, X, Hash } from 'lucide-react'

export default function NewAppointmentPage() {
    const [loading, setLoading] = useState(false)

    // Patient Search State
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [selectedPatient, setSelectedPatient] = useState<any>(null)
    const [showAllPatients, setShowAllPatients] = useState(false)
    const [allPatients, setAllPatients] = useState<any[]>([])
    const [loadingAll, setLoadingAll] = useState(false)

    // Date picker state
    const [selectedDay, setSelectedDay] = useState('')
    const [selectedMonth, setSelectedMonth] = useState('')

    // Auto-compute full date (YYYY-MM-DD) from day+month
    const { computedDate, computedDateValue, computedDatePast } = (() => {
        if (!selectedDay || !selectedMonth) return { computedDate: '', computedDateValue: '', computedDatePast: false }
        const now = new Date()
        const day = parseInt(selectedDay)
        const month = parseInt(selectedMonth)
        let year = now.getFullYear()

        // Check if selected date is in the past this year
        const candidate = new Date(year, month - 1, day)
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const isPast = candidate < today

        if (isPast) year += 1

        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        const displayDate = new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

        return { computedDate: displayDate, computedDateValue: dateStr, computedDatePast: isPast }
    })()

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 1 && !selectedPatient) {
                const data = await searchPatients(query)
                setResults(data)
            } else if (!selectedPatient) {
                setResults([])
            }
        }, 200)
        return () => clearTimeout(timer)
    }, [query, selectedPatient])

    const handleSelectPatient = (patient: any) => {
        setSelectedPatient(patient)
        setQuery(patient.full_name)
        setResults([])
        setShowAllPatients(false)
    }

    const handleClearPatient = () => {
        setSelectedPatient(null)
        setQuery('')
        setResults([])
    }

    const handleViewAll = async () => {
        if (allPatients.length === 0) {
            setLoadingAll(true)
            const data = await getAllPatients()
            setAllPatients(data)
            setLoadingAll(false)
        }
        setShowAllPatients(true)
        setResults([])
    }

    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!selectedPatient) return

        setLoading(true)
        setError(null)

        const formData = new FormData(event.currentTarget)

        try {
            const res = await createAppointment(formData)
            if (res?.error) {
                setError(res.error)
                setLoading(false)
            }
        } catch (e: any) {
            // Next.js redirect() throws a special error — let it through
            if (e?.digest?.startsWith('NEXT_REDIRECT')) throw e
            setError('An unexpected error occurred.')
            setLoading(false)
        }
    }

    // Filter all patients by query in View All mode
    const filteredAllPatients = showAllPatients && query && !selectedPatient
        ? allPatients.filter(p =>
            p.full_name?.toLowerCase().includes(query.toLowerCase()) ||
            p.phone?.includes(query) ||
            String(p.serial_number)?.includes(query) ||
            p.medical_id?.includes(query)
        )
        : allPatients

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/secretary/appointments" className="rounded-full p-2 hover:bg-white">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                </Link>
                <h2 className="text-2xl font-bold tracking-tight">Schedule Appointment</h2>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm max-w-2xl">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-200">
                            {error}
                        </div>
                    )}

                    {/* Patient Search Section */}
                    <div className="space-y-2 relative">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium">Select Patient</label>
                            {!showAllPatients ? (
                                <button
                                    type="button"
                                    onClick={handleViewAll}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
                                >
                                    <Users className="h-3.5 w-3.5" />
                                    View All Patients
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setShowAllPatients(false)}
                                    className="text-xs font-medium text-slate-500 hover:text-slate-700 flex items-center gap-1 transition-colors"
                                >
                                    <X className="h-3.5 w-3.5" />
                                    Close List
                                </button>
                            )}
                        </div>

                        {/* Selected Patient Badge */}
                        {selectedPatient && (
                            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                    <User className="h-5 w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-slate-900">{selectedPatient.full_name}</p>
                                        {selectedPatient.serial_number && (
                                            <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] px-2 py-0.5">
                                                #{selectedPatient.serial_number}
                                            </span>
                                        )}
                                        <Check className="h-4 w-4 text-green-600" />
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        {selectedPatient.phone || 'No phone'}
                                        {selectedPatient.medical_id && ` • ID: ${selectedPatient.medical_id}`}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleClearPatient}
                                    className="p-1.5 rounded-full hover:bg-blue-100 text-blue-400 hover:text-blue-600 transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        )}

                        {/* Search Input */}
                        {!selectedPatient && (
                            <>
                                <div className="relative">
                                    <div className="absolute left-3 top-2.5 text-muted-foreground">
                                        <Search className="h-4 w-4" />
                                    </div>
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => {
                                            setQuery(e.target.value)
                                        }}
                                        className="flex h-10 w-full rounded-md border border-input px-9 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        placeholder="Search by name, serial #, medical ID, or phone..."
                                        autoFocus
                                    />
                                </div>

                                {/* Search Results Dropdown */}
                                {results.length > 0 && !showAllPatients && (
                                    <div className="absolute z-10 w-full rounded-xl border bg-white shadow-xl mt-1 overflow-hidden max-h-72 overflow-y-auto">
                                        {results.map((p) => (
                                            <PatientRow key={p.id} patient={p} onSelect={handleSelectPatient} />
                                        ))}
                                    </div>
                                )}

                                {/* No Results */}
                                {query.length >= 1 && results.length === 0 && !showAllPatients && !selectedPatient && (
                                    <p className="text-xs text-slate-400 mt-1">No patients found matching "{query}"</p>
                                )}
                            </>
                        )}

                        {/* View All Patients List */}
                        {showAllPatients && !selectedPatient && (
                            <div className="border rounded-xl overflow-hidden max-h-80 overflow-y-auto bg-white shadow-sm">
                                {loadingAll ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                                        <span className="ml-2 text-sm text-slate-500">Loading patients...</span>
                                    </div>
                                ) : filteredAllPatients.length > 0 ? (
                                    filteredAllPatients.map((p) => (
                                        <PatientRow key={p.id} patient={p} onSelect={handleSelectPatient} />
                                    ))
                                ) : (
                                    <div className="text-center py-6 text-sm text-slate-400">No patients found.</div>
                                )}
                            </div>
                        )}

                        <input type="hidden" name="patient_id" value={selectedPatient?.id || ''} required />
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {/* Day */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Day / اليوم</label>
                            <select
                                value={selectedDay}
                                onChange={(e) => setSelectedDay(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input px-3 bg-white text-sm"
                                required
                            >
                                <option value="">--</option>
                                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                                    <option key={d} value={String(d)}>{d}</option>
                                ))}
                            </select>
                        </div>

                        {/* Month */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Month / الشهر</label>
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input px-3 bg-white text-sm"
                                required
                            >
                                <option value="">--</option>
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => (
                                    <option key={i} value={String(i + 1)}>{m}</option>
                                ))}
                            </select>
                        </div>

                        {/* Time */}
                        <div className="space-y-2">
                            <label htmlFor="time" className="text-sm font-medium">Time / الوقت</label>
                            <input name="time" id="time" type="time" required className="flex h-10 w-full rounded-md border border-input px-3" />
                        </div>
                    </div>

                    {/* Today Button + Computed Date Preview */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            type="button"
                            onClick={() => {
                                const now = new Date()
                                setSelectedDay(String(now.getDate()))
                                setSelectedMonth(String(now.getMonth() + 1))
                            }}
                            className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                            📅 Today
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const tomorrow = new Date()
                                tomorrow.setDate(tomorrow.getDate() + 1)
                                setSelectedDay(String(tomorrow.getDate()))
                                setSelectedMonth(String(tomorrow.getMonth() + 1))
                            }}
                            className="px-3 py-1.5 text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            Tomorrow
                        </button>
                        {computedDate && (
                            <span className="text-sm text-slate-500">
                                → <span className="font-semibold text-slate-800">{computedDate}</span>
                                {computedDatePast && <span className="text-red-500 font-medium ml-1">(Past date — will book for next year)</span>}
                            </span>
                        )}
                    </div>
                    <input type="hidden" name="date" value={computedDateValue} />

                    <div className="space-y-2">
                        <label htmlFor="notes" className="text-sm font-medium">Notes (Optional)</label>
                        <textarea name="notes" id="notes" className="flex min-h-[80px] w-full rounded-md border border-input px-3 py-2" placeholder="Reason for visit..." />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Link href="/secretary/appointments" className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-gray-50">Cancel</Link>
                        <button type="submit" disabled={loading || !selectedPatient} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                            {loading ? 'Scheduling...' : 'Confirm Appointment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

// Reusable Patient Row Component
function PatientRow({ patient, onSelect }: { patient: any; onSelect: (p: any) => void }) {
    return (
        <div
            onClick={() => onSelect(patient)}
            className="flex items-center gap-3 p-3 hover:bg-blue-50 cursor-pointer transition-colors border-b last:border-b-0"
        >
            <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
                <User className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">{patient.full_name}</p>
                    {patient.serial_number && (
                        <span className="inline-flex items-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] px-1.5 py-0.5 flex-shrink-0">
                            #{patient.serial_number}
                        </span>
                    )}
                </div>
                <p className="text-xs text-slate-400">
                    {patient.phone || 'No phone'}
                    {patient.medical_id && ` • ID: ${patient.medical_id}`}
                </p>
            </div>
        </div>
    )
}
