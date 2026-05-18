import db from '@/lib/db'
import Link from 'next/link'
import { FileText, Search, User } from 'lucide-react'

export default async function ReportsIndexPage({
    searchParams
}: {
    searchParams: Promise<{ q?: string }>
}) {
    const params = await searchParams
    const query = params.q || ''

    // Fetch patients matching search
    const patients = db.prepare(`
        SELECT * FROM patients 
        WHERE full_name LIKE ? OR phone LIKE ? OR CAST(serial_number AS TEXT) LIKE ? OR medical_id LIKE ?
        ORDER BY serial_number ASC
    `).all(`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`) as any[]

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Patient Reports</h2>
                    <p className="text-muted-foreground">Select a patient to view or create reports.</p>
                </div>
            </div>

            {/* Search Bar */}
            <form className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                    name="q"
                    defaultValue={query}
                    placeholder="Search by name or phone..."
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-4 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
            </form>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {patients.map((patient) => (
                    <Link
                        key={patient.id}
                        href={`/doctor/reports/patient/${patient.id}`}
                        className="group flex flex-col gap-3 p-4 bg-white rounded-xl border shadow-sm hover:border-blue-300 hover:shadow-md transition-all"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <User className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-slate-900">{patient.full_name}</h3>
                                        {patient.serial_number && (
                                            <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] px-2 py-0.5">
                                                #{patient.serial_number}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{patient.gender}, {patient.phone}</p>
                                </div>
                            </div>
                            <FileText className="h-4 w-4 text-slate-400 group-hover:text-blue-500" />
                        </div>
                        <div className="text-xs bg-slate-50 p-2 rounded text-center text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-700">
                            Click to manage reports
                        </div>
                    </Link>
                ))}

                {patients.length === 0 && (
                    <div className="col-span-full text-center py-12 text-slate-500 bg-slate-50 rounded-xl border border-dashed">
                        No patients found.
                    </div>
                )}
            </div>
        </div>
    )
}
