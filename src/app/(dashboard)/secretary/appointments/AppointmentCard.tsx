'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { Clock, Edit2, X, Check, Trash2 } from 'lucide-react'
import { cancelAppointment, updateAppointment, markReadyForDoctor } from './actions'
import { useRouter } from 'next/navigation'

interface Appointment {
    id: string
    date: string   // YYYY-MM-DD from DB
    time: string   // HH:MM from DB
    start_time: string
    status: string
    notes: string | null
    patients: {
        full_name: string
        phone: string
    } | null
}

export function AppointmentCard({ appointment, showCheckIn = false }: { appointment: Appointment, showCheckIn?: boolean }) {
    const [isEditing, setIsEditing] = useState(false)
    const [isCancelling, setIsCancelling] = useState(false)
    const [loading, setLoading] = useState(false)
    const [markingReady, setMarkingReady] = useState(false)
    const router = useRouter()

    const handleCancel = async () => {
        if (!confirm('Are you sure you want to cancel this appointment?')) return
        setLoading(true)
        await cancelAppointment(appointment.id)
        setLoading(false)
        router.refresh()
    }

    const handleMarkReady = async () => {
        setMarkingReady(true)
        await markReadyForDoctor(appointment.id)
        setMarkingReady(false)
        router.refresh()
    }

    const handleUpdate = async (formData: FormData) => {
        setLoading(true)
        await updateAppointment(formData)
        setLoading(false)
        setIsEditing(false)
    }

    // Use date/time strings directly from DB — no Date parsing needed for display
    const dateStr = appointment.date   // YYYY-MM-DD
    const timeStr = appointment.time   // HH:MM

    // Only parse for display formatting (month name, day number, 12h time)
    // Use noon UTC to avoid any off-by-one-day from timezone offset
    const aptDateForDisplay = new Date(`${appointment.date}T12:00:00`)
    const [h, m] = appointment.time.split(':').map(Number)
    const hours12 = h % 12 || 12
    const ampm = h < 12 ? 'AM' : 'PM'
    const timeDisplay = `${String(hours12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`

    if (isEditing) {
        return (
            <form action={handleUpdate} className="rounded-lg border bg-white p-4 shadow-sm space-y-4">
                <input type="hidden" name="appointment_id" value={appointment.id} />
                <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{appointment.patients?.full_name}</h4>
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-medium text-gray-500">Date</label>
                        <input
                            type="date"
                            name="date"
                            defaultValue={dateStr}
                            className="w-full rounded-md border px-3 py-2 text-sm"
                            required
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Time</label>
                        <input
                            type="time"
                            name="time"
                            defaultValue={timeStr}
                            className="w-full rounded-md border px-3 py-2 text-sm"
                            required
                        />
                    </div>
                </div>
                <div>
                    <label className="text-xs font-medium text-gray-500">Notes</label>
                    <textarea
                        name="notes"
                        defaultValue={appointment.notes || ''}
                        className="w-full rounded-md border px-3 py-2 text-sm"
                        rows={2}
                        placeholder="Appointment notes..."
                    />
                </div>
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-3 py-1.5 text-sm bg-primary text-white rounded-md hover:bg-primary/90 flex items-center gap-1"
                    >
                        <Check className="h-3 w-3" />
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        )
    }

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border bg-white p-3 sm:p-4 shadow-sm hover:shadow-md transition-shadow gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 flex-col items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
                    <span className="text-[10px] sm:text-xs font-bold uppercase">{format(aptDateForDisplay, 'MMM')}</span>
                    <span className="text-base sm:text-lg font-bold">{format(aptDateForDisplay, 'dd')}</span>
                </div>
                <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-sm sm:text-base truncate">{appointment.patients?.full_name}</h4>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {timeDisplay}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span className={`
                            ${appointment.status === 'completed' ? 'text-green-600' :
                                appointment.status === 'cancelled' ? 'text-red-600' :
                                    appointment.status === 'ready_to_see_doctor' ? 'text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200' :
                                        appointment.status === 'in_queue' ? 'text-amber-600' :
                                            'text-blue-600'
                            } capitalize font-medium
                        `}>
                            {appointment.status === 'ready_to_see_doctor' ? '✓ Ready for Doctor' : appointment.status.replace(/_/g, ' ')}
                        </span>
                    </div>
                    {appointment.notes && (
                        <p className="text-xs text-gray-400 mt-1 truncate max-w-[200px] sm:max-w-xs">{appointment.notes}</p>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap gap-2 ml-auto sm:ml-0">
                {appointment.status === 'scheduled' && (
                    <>
                        {showCheckIn && (
                            <button
                                onClick={handleMarkReady}
                                disabled={markingReady}
                                className="rounded-md bg-emerald-600 px-3 py-2 sm:py-1.5 text-xs font-medium text-white shadow-sm hover:bg-emerald-700 transition-colors flex items-center gap-1"
                            >
                                <Check className="h-3 w-3" />
                                {markingReady ? 'Processing...' : 'Ready to See Doctor'}
                            </button>
                        )}
                        <button
                            onClick={() => setIsEditing(true)}
                            className="rounded-md bg-white border border-slate-200 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-primary transition-colors flex items-center gap-1"
                        >
                            <Edit2 className="h-3 w-3" />
                            <span className="hidden xs:inline sm:inline">Edit</span>
                        </button>
                        <button
                            onClick={handleCancel}
                            disabled={loading}
                            className="rounded-md bg-white border border-red-200 px-3 py-2 sm:py-1.5 text-xs font-medium text-red-600 shadow-sm hover:bg-red-50 transition-colors flex items-center gap-1"
                        >
                            <Trash2 className="h-3 w-3" />
                            <span className="hidden xs:inline sm:inline">{loading ? '...' : 'Cancel'}</span>
                        </button>
                    </>
                )}
                {appointment.status === 'in_queue' && (
                    <span className="rounded-md bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-medium text-amber-700">
                        In Queue
                    </span>
                )}
                {appointment.status === 'ready_to_see_doctor' && (
                    <span className="rounded-lg bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 px-4 py-2 text-sm font-bold text-emerald-700 shadow-sm flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Ready for Doctor
                    </span>
                )}
                {appointment.status === 'completed' && (
                    <span className="rounded-md bg-green-50 border border-green-200 px-3 py-1.5 text-xs font-medium text-green-700 flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        <span className="hidden sm:inline">Completed</span>
                    </span>
                )}
                {appointment.status === 'cancelled' && (
                    <span className="rounded-md bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600">
                        Cancelled
                    </span>
                )}
            </div>
        </div>
    )
}
