
import db from '@/lib/db'
import { format } from 'date-fns'
import Link from 'next/link'
import { Plus, Calendar as CalendarIcon, History, Clock, CalendarCheck } from 'lucide-react'
import { AppointmentCard } from './AppointmentCard'

export const dynamic = 'force-dynamic'

export default async function AppointmentsPage() {
    const now = new Date()
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    // Fetch all appointments - ORDER BY date DESC to ensure recent ones aren't cut off by LIMIT
    const rawAppointments = db.prepare(`
        SELECT 
            a.*,
            p.full_name as patient_name,
            p.phone as patient_phone
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        ORDER BY a.date DESC, a.time DESC
        LIMIT 500
    `).all() as any[]

    const appointments = rawAppointments.map(apt => ({
        ...apt,
        start_time: `${apt.date}T${apt.time}:00`,
        patients: {
            full_name: apt.patient_name,
            phone: apt.patient_phone
        }
    }))


    // Separate appointments into categories by comparing date strings directly
    // (avoids timezone/UTC parsing bugs with new Date("YYYY-MM-DDTHH:MM:SS"))
    const todayAppointments = appointments?.filter(apt => apt.date === todayStr)
        .sort((a, b) => a.time.localeCompare(b.time)) || []

    const futureAppointments = appointments?.filter(apt => apt.date > todayStr)
        .sort((a, b) => a.date !== b.date ? a.date.localeCompare(b.date) : a.time.localeCompare(b.time)) || []

    const pastAppointments = appointments?.filter(apt => apt.date < todayStr)
        .sort((a, b) => b.date !== a.date ? b.date.localeCompare(a.date) : b.time.localeCompare(a.time)) || [] // Most recent first

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Appointments</h2>
                    <p className="text-muted-foreground text-sm sm:text-base">Manage clinic schedule and patient appointments.</p>
                </div>
                <Link
                    href="/secretary/appointments/new"
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 sm:py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors self-start sm:self-auto"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    New Appointment
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                            <CalendarCheck className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-900">{todayAppointments.length}</p>
                            <p className="text-sm text-slate-500">Today's Appointments</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
                            <Clock className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-900">{futureAppointments.filter(a => a.status !== 'cancelled').length}</p>
                            <p className="text-sm text-slate-500">Upcoming</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                            <History className="h-5 w-5 text-slate-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-slate-900">{pastAppointments.length}</p>
                            <p className="text-sm text-slate-500">Past Appointments</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Today's Appointments Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                        <CalendarCheck className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">Today's Appointments</h3>
                        <p className="text-sm text-slate-500">{format(now, 'EEEE, MMMM do, yyyy')}</p>
                    </div>
                </div>
                <div className="grid gap-3">
                    {todayAppointments.length > 0 ? (
                        todayAppointments.map((apt) => (
                            <AppointmentCard key={apt.id} appointment={apt} showCheckIn={true} />
                        ))
                    ) : (
                        <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                            <CalendarCheck className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-slate-500">No appointments scheduled for today.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Future Appointments Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-green-600 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Upcoming Appointments</h3>
                </div>
                <div className="grid gap-3">
                    {futureAppointments.length > 0 ? (
                        futureAppointments.map((apt) => (
                            <AppointmentCard key={apt.id} appointment={apt} showCheckIn={false} />
                        ))
                    ) : (
                        <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                            <Clock className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-slate-500">No upcoming appointments.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Past Appointments Section */}
            <section className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-slate-400 flex items-center justify-center">
                        <History className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Past Appointments</h3>
                </div>
                <div className="grid gap-3">
                    {pastAppointments.length > 0 ? (
                        pastAppointments.slice(0, 20).map((apt) => (
                            <AppointmentCard key={apt.id} appointment={apt} showCheckIn={false} />
                        ))
                    ) : (
                        <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                            <History className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-slate-500">No past appointments.</p>
                        </div>
                    )}
                    {pastAppointments.length > 20 && (
                        <p className="text-center text-sm text-slate-400">
                            Showing 20 of {pastAppointments.length} past appointments
                        </p>
                    )}
                </div>
            </section>
        </div>
    )
}
