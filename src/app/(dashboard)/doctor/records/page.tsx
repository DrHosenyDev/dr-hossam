
import db from '@/lib/db'
import Link from 'next/link'
import { format } from 'date-fns'
import { Search, FileText, User, Calendar, Eye } from 'lucide-react'

// Helper
function safeParse(json: string) {
    try {
        return JSON.parse(json)
    } catch {
        return []
    }
}

export default async function RecordsListPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>
}) {
    const { q } = await searchParams
    const query = q || ''

    // Fetch records with simple search on patient name
    const rawRecords = db.prepare(`
        SELECT 
            r.*,
            p.full_name as patient_name,
            p.serial_number as patient_serial_number,
            p.gender as patient_gender,
            p.dob as patient_dob
        FROM records r
        JOIN patients p ON r.patient_id = p.id
        WHERE ? = '' OR p.full_name LIKE '%' || ? || '%' OR CAST(p.serial_number AS TEXT) LIKE '%' || ? || '%' OR p.medical_id LIKE '%' || ? || '%'
        ORDER BY r.created_at DESC
        LIMIT 50
    `).all(query, query, query, query) as any[]

    const filteredRecords = rawRecords.map(r => ({
        ...r,
        diagnosis: safeParse(r.diagnosis),
        patients: {
            full_name: r.patient_name,
            gender: r.patient_gender,
            dob: r.patient_dob
        }
    }))

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">Patient Records</h2>
                    <p className="text-muted-foreground mt-1">History of all examinations and prescriptions.</p>
                </div>
            </div>

            {/* Search */}
            <form className="relative max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <input
                    name="q"
                    placeholder="Search by name, serial #, or medical ID..."
                    className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    defaultValue={query}
                />
            </form>

            <div className="grid gap-4">
                {filteredRecords?.map((record: any) => (
                    <Link
                        key={record.id}
                        href={`/doctor/records/${record.id}`}
                        className="group flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-primary/50 hover:shadow-md transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                                <FileText className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                                    {record.patients?.full_name}
                                    {record.patient_serial_number && (
                                        <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] px-2 py-0.5">
                                            #{record.patient_serial_number}
                                        </span>
                                    )}
                                </h4>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {format(new Date(record.created_at), 'PPP')}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <User className="h-3.5 w-3.5" />
                                        {record.patients?.gender}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Diagnosis</p>
                                <div className="flex flex-wrap gap-1 justify-end">
                                    {record.diagnosis && record.diagnosis.length > 0 ? (
                                        record.diagnosis.slice(0, 2).map((d: string, i: number) => (
                                            <span key={i} className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                                                {d}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm text-slate-500 italic">No diagnosis</span>
                                    )}
                                    {record.diagnosis && record.diagnosis.length > 2 && (
                                        <span className="text-xs text-slate-500">+{record.diagnosis.length - 2}</span>
                                    )}
                                </div>
                            </div>
                            <div className="h-8 w-8 rounded-full border flex items-center justify-center text-slate-400 group-hover:text-primary group-hover:border-primary transition-colors">
                                <Eye className="h-4 w-4" />
                            </div>
                        </div>
                    </Link>
                ))}

                {(!filteredRecords || filteredRecords.length === 0) && (
                    <div className="text-center py-12 text-muted-foreground bg-slate-50 rounded-lg border border-dashed text-sm">
                        No records found.
                    </div>
                )}
            </div>
        </div>
    )
}
