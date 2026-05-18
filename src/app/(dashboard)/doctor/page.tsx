
import db from '@/lib/db';
import { format, differenceInYears, parseISO } from 'date-fns';
import Link from 'next/link';
import { Calendar, Clock, User, Activity, Play, ArrowRight, History, FileText, RefreshCw, XCircle, ClipboardList } from 'lucide-react';
import AutoRefresh from '@/components/AutoRefresh';
import PatientHistoryDropdown from '@/components/PatientHistoryDropdown';
import { cancelAppointment } from './actions';

// Types for our local DB
type WaitingAppointment = {
    id: number;
    start_time: string;
    status: string;
    patient_id: number;
    patient_name: string;
    patient_serial_number: number | null;
    patient_medical_id: string | null;
    patient_gender: string;
    patient_dob: string;
    patient_age: number;
    type: string;
};

export default function DoctorDashboard() {
    // Use local date, not UTC
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    // 1. Fetch appointments + patient info + vitals via Join
    const q = db.prepare(`
      SELECT 
        a.id, 
        a.time as start_time, 
        a.status, a.patient_id,
        p.full_name as patient_name,
        p.serial_number as patient_serial_number,
        p.medical_id as patient_medical_id,
        p.gender as patient_gender,
        p.dob as patient_dob,
        p.age as patient_age,
        a.type
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.date = ? 
      AND a.status IN ('waiting', 'in_progress', 'ready_to_see_doctor')
      ORDER BY a.time ASC
    `).all(today) as WaitingAppointment[];

    // 2. Get latest record for each patient
    const patientIds = q.map(a => a.patient_id);
    let patientRecordsMap: Record<number, { id: number, created_at: string, diagnosis: string | null, prescription: string | null, total_visits: number }> = {};

    if (patientIds.length > 0) {
        // Use Set to avoid duplicate IDs in query if patient has multiple appointments (unlikely but safe)
        const uniqueIds = Array.from(new Set(patientIds));
        const placeholders = uniqueIds.map(() => '?').join(',');

        const records = db.prepare(`
         SELECT id, patient_id, created_at, diagnosis, prescription
         FROM records 
         WHERE patient_id IN (${placeholders})
         ORDER BY created_at DESC
       `).all(...uniqueIds) as any[];

        // Count total visits per patient
        const visitCounts: Record<number, number> = {};
        for (const r of records) {
            visitCounts[r.patient_id] = (visitCounts[r.patient_id] || 0) + 1;
        }

        // Map takes the FIRST record found because of DESC order, which is the latest
        for (const r of records) {
            if (!patientRecordsMap[r.patient_id]) {
                patientRecordsMap[r.patient_id] = { id: r.id, created_at: r.created_at, diagnosis: r.diagnosis, prescription: r.prescription, total_visits: visitCounts[r.patient_id] };
            }
        }
    }

    const count = q.length;

    // Helper to calculate age if not stored
    const getAge = (dob: string, storedAge: number) => {
        if (storedAge) return storedAge;
        if (dob) {
            try {
                return differenceInYears(new Date(), parseISO(dob));
            } catch (e) {
                return 'N/A';
            }
        }
        return 'N/A';
    }

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <AutoRefresh intervalMs={5000} />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Workstation</h2>
                    <p className="text-muted-foreground mt-1 text-sm sm:text-base">
                        You have <span className="font-bold text-primary">{count}</span> patient{count !== 1 && 's'} waiting.
                    </p>
                </div>
                <div className="text-sm text-right bg-white p-3 rounded-xl border shadow-sm self-start sm:self-auto">
                    <span className="block text-xs text-muted-foreground">Current Session</span>
                    <span className="font-semibold text-slate-800">{format(new Date(), 'MMM do, yyyy')}</span>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-1">
                {q.map((apt) => {
                    const isReady = apt.status === 'ready_to_see_doctor';
                    const isWaiting = apt.status === 'waiting' || isReady;
                    const lastRecord = patientRecordsMap[apt.patient_id];
                    const isReturningPatient = !!lastRecord;
                    const age = getAge(apt.patient_dob, apt.patient_age);

                    return (
                        <div key={apt.id} className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/20">
                            {/* Status Indicator Bar */}
                            <div className={`absolute left-0 top-0 bottom-0 w-1 sm:w-1.5 rounded-l-2xl ${isReady ? 'bg-emerald-500' : isWaiting ? 'bg-orange-500' : 'bg-blue-500'}`}></div>

                            {/* Returning Patient Badge */}
                            {isReturningPatient && (
                                <div className="mb-3 sm:mb-0 sm:absolute sm:top-4 sm:right-4">
                                    <span className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 border border-purple-200">
                                        <History className="h-3 w-3" />
                                        <span className="hidden xs:inline sm:inline">Returning</span> Patient
                                    </span>
                                </div>
                            )}

                            <div className="flex flex-1 items-start gap-4 sm:gap-6 w-full pl-2 sm:pl-4">
                                {/* Auto-Avatar */}
                                <div className="hidden sm:flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-slate-50 border-4 border-white shadow-sm ring-1 ring-slate-100 font-bold text-2xl md:text-3xl text-slate-400 flex-shrink-0">
                                    {apt.patient_name?.charAt(0)}
                                </div>

                                <div className="flex-1 min-w-0 space-y-3">
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                        <h4 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">{apt.patient_name}</h4>
                                        {apt.patient_serial_number && (
                                            <span className="inline-flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs px-2.5 py-1">
                                                #{apt.patient_serial_number}
                                            </span>
                                        )}
                                        {apt.patient_medical_id && (
                                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                                ID: {apt.patient_medical_id}
                                            </span>
                                        )}
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider flex-shrink-0
                                            ${apt.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                                apt.status === 'ready_to_see_doctor' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                                                    'bg-orange-100 text-orange-800'}
                                        `}>
                                            {apt.status === 'ready_to_see_doctor' ? '✓ Ready' : apt.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded">
                                            <Clock className="h-4 w-4 text-slate-400" />
                                            <span className="font-medium">{apt.start_time}</span>
                                        </div>
                                        <span>{apt.patient_gender}</span>
                                        <span>•</span>
                                        <span className="font-medium">Age: {age}</span>
                                    </div>



                                    {/* Previous Visit Summary */}
                                    {isReturningPatient && lastRecord && (() => {
                                        let diagnosisList: string[] = [];
                                        try {
                                            const parsed = JSON.parse(lastRecord.diagnosis || '[]');
                                            diagnosisList = Array.isArray(parsed) ? parsed : [];
                                        } catch { diagnosisList = []; }

                                        return (
                                            <div className="mt-3 p-3 bg-purple-50/80 rounded-xl border border-purple-100 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2 text-sm font-semibold text-purple-800">
                                                        <ClipboardList className="h-4 w-4" />
                                                        Last Visit — {format(new Date(lastRecord.created_at), 'MMM do, yyyy')}
                                                    </div>
                                                    <span className="text-xs text-purple-500 font-medium">{lastRecord.total_visits} visit{lastRecord.total_visits !== 1 ? 's' : ''} total</span>
                                                </div>

                                                {diagnosisList.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        <span className="text-[10px] uppercase font-bold text-purple-400 w-full">Diagnosis</span>
                                                        {diagnosisList.map((d: string, i: number) => (
                                                            <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium border border-purple-200">
                                                                {d}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                {lastRecord.prescription && (
                                                    <div>
                                                        <span className="text-[10px] uppercase font-bold text-purple-400 block">Last Rx</span>
                                                        <p className="text-xs text-purple-700 line-clamp-2 font-medium">{lastRecord.prescription}</p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-4 sm:mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2 sm:gap-3">

                                {/* View Last Record Button */}
                                {isReturningPatient && lastRecord && (
                                    <Link
                                        href={`/doctor/records/${lastRecord.id}`}
                                        className="flex items-center justify-center rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-medium text-purple-700 transition-all hover:bg-purple-100"
                                    >
                                        <FileText className="mr-2 h-4 w-4" />
                                        View Last Record
                                    </Link>
                                )}

                                {/* Continue from Last Record */}
                                {isReturningPatient && lastRecord && (
                                    <Link
                                        href={`/doctor/record/${apt.id}?prefill=${lastRecord.id}`}
                                        className="flex items-center justify-center rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-medium text-green-700 transition-all hover:bg-green-100"
                                    >
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Continue & Complete
                                    </Link>
                                )}

                                <Link
                                    href={`/doctor/record/${apt.id}`}
                                    className="flex items-center justify-center rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all hover:bg-slate-800 active:scale-[0.98]"
                                >
                                    {isReturningPatient ? 'New Examination' : 'Start Examination'}
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>

                                {/* Cancel Examination */}
                                <form action={cancelAppointment}>
                                    <input type="hidden" name="appointment_id" value={apt.id} />
                                    <button
                                        type="submit"
                                        className="flex items-center justify-center rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition-all hover:bg-red-100 hover:border-red-300"
                                        title="Cancel Appointment"
                                    >
                                        <XCircle className="h-4 w-4" />
                                        <span className="sr-only sm:not-sr-only sm:ml-2">Cancel</span>
                                    </button>
                                </form>
                            </div>

                            {/* Inline History Dropdown */}
                            {isReturningPatient && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <PatientHistoryDropdown patientId={apt.patient_id} />
                                </div>
                            )}
                        </div>
                    )
                })}

                {(!q || q.length === 0) && (
                    <div className="flex h-64 flex-col items-center justify-center text-muted-foreground rounded-3xl border border-dashed border-slate-300 bg-slate-50/50">
                        <div className="h-16 w-16 mb-4 rounded-full bg-white flex items-center justify-center shadow-sm">
                            <Activity className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">All caught up!</h3>
                        <p className="text-slate-500">No patients are currently waiting for examination.</p>
                    </div>
                )}
            </div>
        </div >
    )
}
