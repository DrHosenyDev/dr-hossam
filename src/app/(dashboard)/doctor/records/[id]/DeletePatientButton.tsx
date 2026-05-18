'use client'

import { Trash2, AlertTriangle, X, Check } from 'lucide-react'
import { deletePatientProfile } from '../actions'
import { useTransition, useState } from 'react'

export default function DeletePatientButton({ patientId }: { patientId: string }) {
    const [isPending, startTransition] = useTransition()
    const [showConfirm, setShowConfirm] = useState(false)

    const handleDelete = () => {
        startTransition(async () => {
            try {
                await deletePatientProfile(patientId)
            } catch (e: any) {
                // If the error is a redirect plain object (Next.js internals), we might catch it, 
                // but usually server actions handle this. 
                // Display real errors only.
                if (e.message !== 'NEXT_REDIRECT') {
                    alert('Failed to delete patient: ' + e.message)
                }
            }
        })
    }

    if (showConfirm) {
        return (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-200">
                <span className="text-xs font-bold text-red-600 flex items-center gap-1 bg-red-50 px-2 py-1.5 rounded-md border border-red-100">
                    <AlertTriangle className="h-3 w-3" />
                    Confirm Delete?
                </span>

                <button
                    type="button"
                    onClick={handleDelete}
                    disabled={isPending}
                    className="flex items-center justify-center p-2 bg-red-600 text-white rounded-md hover:bg-red-700 shadow-sm transition-colors"
                    title="Yes, Delete Permanently"
                >
                    {isPending ? (
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <Check className="h-4 w-4" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setShowConfirm(false)}
                    disabled={isPending}
                    className="flex items-center justify-center p-2 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition-colors"
                    title="Cancel"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 hover:border-red-300 transition-colors shadow-sm"
        >
            <Trash2 className="h-4 w-4" />
            Delete Profile
        </button>
    )
}
