import { getSession } from '@/lib/session'
import db from '@/lib/db'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogOut, Users, Calendar, ClipboardList, Activity, LayoutDashboard, Settings, FileText } from 'lucide-react'
import MobileNav from '@/components/MobileNav'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getSession()

    if (!session.user) {
        redirect('/login')
    }

    // Fetch fresh profile data to ensure latest name/role if needed, 
    // or trust session. Let's fetch fresh from DB to be safe and consistent.
    const profile = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user.id) as any

    const isDoctor = profile?.role === 'doctor'
    const isSecretary = profile?.role === 'secretary'

    return (
        <div className="flex h-screen w-full bg-background print:h-auto print:overflow-visible">
            {/* Desktop Sidebar */}
            <aside className="hidden w-64 flex-col border-r bg-white lg:flex shadow-sm z-10 print:hidden">
                <div className="flex h-16 items-center border-b px-6 bg-primary/5">
                    <Link className="flex items-center gap-3 font-bold text-primary text-lg" href="#">
                        <img
                            src="/logo.jpg"
                            alt="Hossam Eye Clinic"
                            className="h-10 w-10 rounded-full object-cover border-2 border-primary/20 shadow-sm"
                        />
                        <span>Hossam Eye Clinic</span>
                    </Link>
                </div>
                <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-6">
                    {/* Main Menu */}
                    <div>
                        <h4 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Overview
                        </h4>
                        <ul className="space-y-1">
                            {isSecretary && (
                                <>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/secretary"
                                        >
                                            <LayoutDashboard className="h-4 w-4" />
                                            Dashboard
                                        </Link>
                                    </li>
                                </>
                            )}
                            {isDoctor && (
                                <>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/doctor"
                                        >
                                            <LayoutDashboard className="h-4 w-4" />
                                            Workstation
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>

                    {/* Management */}
                    <div>
                        <h4 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Management
                        </h4>
                        <ul className="space-y-1">
                            {isSecretary && (
                                <>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/secretary/patients"
                                        >
                                            <Users className="h-4 w-4" />
                                            Patients
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/secretary/appointments"
                                        >
                                            <Calendar className="h-4 w-4" />
                                            Appointments
                                        </Link>
                                    </li>
                                </>
                            )}

                            {isDoctor && (
                                <>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/doctor/records"
                                        >
                                            <ClipboardList className="h-4 w-4" />
                                            Patient Records
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/doctor/reports"
                                        >
                                            <FileText className="h-4 w-4" />
                                            Patient Reports
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </div>
                </nav>

                {/* User Profile Footer */}
                <div className="border-t p-4 bg-gray-50/50">
                    <div className="flex items-center gap-3 mb-4 px-1">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
                            {profile?.full_name?.charAt(0) || 'U'}
                        </div>
                        <div className="text-sm overflow-hidden">
                            <p className="font-semibold text-slate-900 truncate">{profile?.full_name || 'User'}</p>
                            <p className="text-xs text-muted-foreground capitalize">{profile?.role}</p>
                        </div>
                    </div>
                    <form action="/auth/signout" method="post">
                        <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-destructive hover:text-white hover:border-destructive">
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col overflow-hidden bg-muted/30 print:overflow-visible print:h-auto">
                {/* Mobile/Tablet Header */}
                <header className="flex h-14 lg:h-16 items-center gap-3 border-b bg-white/80 backdrop-blur-sm px-4 lg:px-6 sticky top-0 z-20 shadow-sm print:hidden">
                    {/* Mobile Navigation */}
                    <MobileNav isDoctor={isDoctor} isSecretary={isSecretary} profile={profile} />

                    {/* Logo for mobile */}
                    <div className="lg:hidden flex items-center gap-2">
                        <img
                            src="/logo.jpg"
                            alt="Logo"
                            className="h-8 w-8 rounded-full object-cover border border-primary/20"
                        />
                        <span className="font-bold text-primary text-sm">Hossam Eye</span>
                    </div>

                    <div className="flex-1 hidden lg:block">
                        <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                            {isSecretary ? 'Secretary Dashboard' : 'Doctor Workstation'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                        <div className="text-sm text-right">
                            <p className="text-slate-500 text-xs hidden sm:block">Today</p>
                            <p className="font-medium text-xs sm:text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 lg:p-8 print:p-0 print:overflow-visible">
                    {children}
                </main>
            </div>
        </div>
    )
}
