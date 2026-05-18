
import db from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { Calendar, Clock, User, CheckCircle, XCircle, Plus } from 'lucide-react'
import { ReadyButton } from './ReadyButton'

export const dynamic = 'force-dynamic'

export default async function SecretaryDashboard() {
    // Fetch today's appointments - use local date, not UTC
    const now = new Date()
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    const appointmentsRaw = db.prepare(`
        SELECT 
            a.*,
            p.full_name as patient_name,
            p.gender as patient_gender,
            p.phone as patient_phone
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.date = ?
        ORDER BY a.time ASC
    `).all(today) as any[]

    // Transform data to match component expectation (nested objects)
    const appointments = appointmentsRaw.map(apt => ({
        ...apt,
        patients: {
            full_name: apt.patient_name,
            phone: apt.patient_phone,
            gender: apt.patient_gender
        },
        // Mock vitals for now as table not migrated
        vitals: null,
        // Ensure start_time exists for UI formatting if it relies on it.
        start_time: `${apt.date}T${apt.time}:00`
    }))

    // Calculate stats
    const total = appointments?.length || 0
    const scheduled = appointments?.filter(a => a.status === 'scheduled').length || 0
    const readyToSeeDoctor = appointments?.filter(a => a.status === 'ready_to_see_doctor').length || 0
    const completed = appointments?.filter(a => a.status === 'completed').length || 0
    const cancelled = appointments?.filter(a => a.status === 'cancelled').length || 0

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Overview</h2>
                    <p className="text-muted-foreground mt-1">Manage today's patient flow and appointments.</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/secretary/patients/new"
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-all"
                    >
                        <User className="mr-2 h-4 w-4" />
                        New Patient
                    </Link>
                    <Link
                        href="/secretary/appointments/new"
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-primary/90 transition-all"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Book Appointment
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm card-hover">
                    <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <span className="text-sm font-medium text-muted-foreground">Total Today</span>
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                            <Calendar className="h-4 w-4 text-slate-600" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-slate-900 mt-2">{total}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm card-hover">
                    <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <span className="text-sm font-medium text-muted-foreground">Scheduled</span>
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Clock className="h-4 w-4 text-blue-600" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-blue-600 mt-2">{scheduled}</div>
                    <p className="text-xs text-muted-foreground mt-1">Awaiting Check-in</p>
                </div>
                <div className="rounded-xl border border-green-200 bg-green-50/50 p-6 shadow-sm card-hover">
                    <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <span className="text-sm font-medium text-green-700">Ready for Doctor</span>
                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-green-600 mt-2">{readyToSeeDoctor}</div>
                    <p className="text-xs text-green-600 mt-1">Awaiting Doctor</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm card-hover">
                    <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <span className="text-sm font-medium text-muted-foreground">Completed</span>
                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-green-600 mt-2">{completed}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm card-hover">
                    <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <span className="text-sm font-medium text-muted-foreground">Cancelled</span>
                        <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                            <XCircle className="h-4 w-4 text-red-600" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-red-600 mt-2">{cancelled}</div>
                </div>
            </div>

            {/* Queue List */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-gray-50/30">
                    <h3 className="font-semibold text-lg text-slate-800">Today's Schedule</h3>
                    <div className="text-sm text-slate-500">
                        {format(new Date(), 'EEEE, MMMM do')}
                    </div>
                </div>
                <div className="p-0">
                    {appointments && appointments.length > 0 ? (
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="h-12 px-6 align-middle font-semibold text-slate-500">Time</th>
                                        <th className="h-12 px-6 align-middle font-semibold text-slate-500">Patient</th>
                                        <th className="h-12 px-6 align-middle font-semibold text-slate-500">Contact</th>
                                        <th className="h-12 px-6 align-middle font-semibold text-slate-500">Status</th>
                                        <th className="h-12 px-6 align-middle font-semibold text-slate-500 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {appointments.map((apt) => (
                                        <tr key={apt.id} className="transition-colors hover:bg-slate-50/50">
                                            <td className="p-6 align-middle font-medium text-slate-700">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-4 w-4 text-slate-400" />
                                                    {format(new Date(apt.start_time), 'hh:mm a')}
                                                </div>
                                            </td>
                                            <td className="p-6 align-middle">
                                                <div className="font-semibold text-slate-900">{apt.patients?.full_name}</div>
                                                <div className="text-xs text-slate-500">{apt.patients?.gender}</div>
                                            </td>
                                            <td className="p-6 align-middle text-slate-600">{apt.patients?.phone}</td>
                                            <td className="p-6 align-middle">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                ${apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                        apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                            apt.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                                                                apt.status === 'ready_to_see_doctor' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                                                    apt.status === 'waiting' ? 'bg-orange-100 text-orange-800' :
                                                                        'bg-yellow-100 text-yellow-800'}
                                                `}>
                                                    {apt.status === 'ready_to_see_doctor' ? '✓ Ready for Doctor' : apt.status.replace(/_/g, ' ')}
                                                </span>
                                            </td>

                                            <td className="p-6 align-middle text-right">
                                                {apt.status === 'scheduled' && (
                                                    <ReadyButton appointmentId={apt.id} />
                                                )}
                                                {apt.status === 'ready_to_see_doctor' && (
                                                    <span className="font-medium text-emerald-600 text-xs">✓ Ready for Doctor</span>
                                                )}
                                                {apt.status === 'completed' && (
                                                    <span className="text-xs text-green-600 font-medium flex justify-end items-center gap-1">
                                                        <CheckCircle className="h-3 w-3" /> Done
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex h-64 flex-col items-center justify-center text-muted-foreground bg-slate-50/30">
                            <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                                <Calendar className="h-6 w-6 text-slate-400" />
                            </div>
                            <p className="font-medium">No appointments scheduled for today.</p>
                            <Link
                                href="/secretary/appointments/new"
                                className="mt-4 text-sm text-primary hover:underline"
                            >
                                Schedule the first one
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div >
    )
}
