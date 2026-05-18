import db from '@/lib/db';
import Link from 'next/link';
import { Plus, Search, User } from 'lucide-react';

export default async function PatientsPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string }>
}) {
    // Await searchParams before using
    const { q } = await searchParams;
    const query = q || '';

    let patients = [];

    if (query) {
        patients = db.prepare(`
            SELECT *, COALESCE(age, CASE WHEN dob IS NOT NULL AND dob != '' THEN (strftime('%Y', 'now') - strftime('%Y', dob)) - (strftime('%m-%d', 'now') < strftime('%m-%d', dob)) ELSE NULL END) as display_age 
            FROM patients 
            WHERE full_name LIKE ? OR phone LIKE ? OR CAST(serial_number AS TEXT) LIKE ?
            ORDER BY serial_number ASC
        `).all(`%${query}%`, `%${query}%`, `%${query}%`) as any[];
    } else {
        patients = db.prepare(`
            SELECT *, COALESCE(age, CASE WHEN dob IS NOT NULL AND dob != '' THEN (strftime('%Y', 'now') - strftime('%Y', dob)) - (strftime('%m-%d', 'now') < strftime('%m-%d', dob)) ELSE NULL END) as display_age 
            FROM patients 
            ORDER BY serial_number ASC
        `).all() as any[];
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Patient Management</h2>
                    <p className="text-muted-foreground">Register and manage patient records.</p>
                </div>
                <Link
                    href="/secretary/patients/new"
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Register Patient
                </Link>
            </div>

            {/* Search Bar */}
            <div className="flex w-full items-center space-x-2 rounded-md border bg-white px-3.5 py-2 shadow-sm max-w-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <form className="flex-1">
                    <input
                        name="q"
                        defaultValue={query}
                        className="w-full bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
                        placeholder="Search patients..."
                        autoComplete="off"
                    />
                </form>
            </div>

            <div className="rounded-md border bg-white">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Serial #</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Name</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Phone</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Gender</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Age</th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {patients.map((patient) => (
                                <tr key={patient.id} className="border-b transition-colors hover:bg-muted/50">
                                    <td className="p-4 align-middle">
                                        <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs px-2.5 py-1 min-w-[2.5rem]">
                                            #{patient.serial_number || '-'}
                                        </span>
                                    </td>
                                    <td className="p-4 align-middle font-medium">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                <User className="h-4 w-4" />
                                            </div>
                                            {patient.full_name}
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-muted-foreground">{patient.phone}</td>
                                    <td className="p-4 align-middle text-muted-foreground">{patient.gender}</td>
                                    <td className="p-4 align-middle text-muted-foreground">{patient.display_age || '-'}</td>
                                    <td className="p-4 align-middle text-right">
                                        <Link href={`/secretary/patients/${patient.id}/edit`} className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-3">
                                            Edit
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {(!patients || patients.length === 0) && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                        No patients found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
