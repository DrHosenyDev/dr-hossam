'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, LogOut, Users, Calendar, ClipboardList, LayoutDashboard } from 'lucide-react'

interface MobileNavProps {
    isDoctor: boolean
    isSecretary: boolean
    profile: {
        full_name?: string
        role?: string
    } | null
}

export default function MobileNav({ isDoctor, isSecretary, profile }: MobileNavProps) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Open menu"
            >
                <Menu className="h-6 w-6 text-slate-700" />
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Slide-out Menu */}
            <div className={`
                fixed top-0 left-0 bottom-0 w-72 bg-white z-50 transform transition-transform duration-300 ease-in-out lg:hidden
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {/* Header */}
                <div className="flex h-16 items-center justify-between border-b px-4 bg-primary/5">
                    <Link href="#" className="flex items-center gap-3 font-bold text-primary" onClick={() => setIsOpen(false)}>
                        <img
                            src="/logo.jpg"
                            alt="Hossam Eye Clinic"
                            className="h-10 w-10 rounded-full object-cover border-2 border-primary/20 shadow-sm"
                        />
                        <span className="text-sm">Hossam Eye Clinic</span>
                    </Link>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5 text-slate-500" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-6">
                    {/* Main Menu */}
                    <div>
                        <h4 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            Overview
                        </h4>
                        <ul className="space-y-1">
                            {isSecretary && (
                                <li>
                                    <Link
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                        href="/secretary"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <LayoutDashboard className="h-5 w-5" />
                                        Dashboard
                                    </Link>
                                </li>
                            )}
                            {isDoctor && (
                                <li>
                                    <Link
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                        href="/doctor"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <LayoutDashboard className="h-5 w-5" />
                                        Workstation
                                    </Link>
                                </li>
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
                                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/secretary/patients"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            <Users className="h-5 w-5" />
                                            Patients
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                            href="/secretary/appointments"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            <Calendar className="h-5 w-5" />
                                            Appointments
                                        </Link>
                                    </li>
                                </>
                            )}
                            {isDoctor && (
                                <li>
                                    <Link
                                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors text-slate-700"
                                        href="/doctor/records"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <ClipboardList className="h-5 w-5" />
                                        Patient Records
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>
                </nav>

                {/* User Profile Footer */}
                <div className="border-t p-4 bg-gray-50/50">
                    <div className="flex items-center gap-3 mb-4 px-1">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
                            {profile?.full_name?.charAt(0) || 'U'}
                        </div>
                        <div className="text-sm overflow-hidden flex-1">
                            <p className="font-semibold text-slate-900 truncate">{profile?.full_name || 'User'}</p>
                            <p className="text-xs text-muted-foreground capitalize">{profile?.role}</p>
                        </div>
                    </div>
                    <form action="/auth/signout" method="post">
                        <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-destructive hover:text-white hover:border-destructive">
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    </form>
                </div>
            </div>
        </>
    )
}
