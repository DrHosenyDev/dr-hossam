
import db from '@/lib/db'
import Link from 'next/link'
import { ArrowLeft, FileText, Plus, Printer, ArrowUpRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'

export default async function PatientReportsPage({
    params
}: {
    params: Promise<{ patientId: string }>
}) {
    const { patientId } = await params

    // Fetch patient details
    const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(patientId) as any

    if (!patient) {
        notFound()
    }

    // Fetch reports
    const reports = db.prepare(`
        SELECT * FROM reports 
        WHERE patient_id = ? 
        ORDER BY created_at DESC
    `).all(patientId) as any[]

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/doctor/reports" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="h-5 w-5 text-slate-500" />
                </Link>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Patient Reports</h2>
                    <p className="text-muted-foreground">Managing reports for <span className="font-semibold text-slate-900">{patient.full_name}</span>{patient.serial_number ? <span className="ml-2 inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs px-2 py-0.5">#{patient.serial_number}</span> : null}</p>
                </div>
                <Link
                    href={`/doctor/record/${patientId}/report/new?from=reports`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    Create New
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {reports.map((report) => (
                    <div key={report.id} className="group flex flex-col justify-between p-5 bg-white rounded-xl border shadow-sm hover:border-blue-300 hover:shadow-md transition-all">
                        <div className="space-y-3">
                            <div className="flex items-start justify-between">
                                <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                    {format(new Date(report.created_at), 'MMM d, yyyy')}
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-slate-900 capitalize flex items-center gap-2">
                                    {report.type.replace('_', ' ')}
                                </h3>
                                <p className="text-sm text-slate-500 line-clamp-2 mt-1">
                                    {format(new Date(report.created_at), 'h:mm a')}
                                </p>
                            </div>
                        </div>

                        <div className="pt-4 mt-4 border-t flex items-center justify-end gap-2">
                            <Link
                                href={`/doctor/reports/${report.id}/print`}
                                target="_blank"
                                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-50 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors"
                            >
                                <Printer className="h-4 w-4" />
                                Print
                            </Link>
                        </div>
                    </div>
                ))}

                {reports.length === 0 && (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed">
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                            <FileText className="h-6 w-6 text-slate-400" />
                        </div>
                        <h3 className="text-sm font-medium text-slate-900">No reports yet</h3>
                        <p className="text-sm text-slate-500 max-w-xs mx-auto mt-1">
                            Use the "Create New" button to generate a medical report, referral, or consent form.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
