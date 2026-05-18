'use client'

import { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { markReadyForDoctor } from './appointments/actions'
import { useRouter } from 'next/navigation'

export function ReadyButton({ appointmentId }: { appointmentId: string }) {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleClick = async () => {
        setLoading(true)
        await markReadyForDoctor(appointmentId)
        setLoading(false)
        router.refresh()
    }

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
        >
            <CheckCircle className="mr-1.5 h-3 w-3" />
            {loading ? 'Processing...' : 'Ready to See Doctor'}
        </button>
    )
}
