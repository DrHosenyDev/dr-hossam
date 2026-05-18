'use client'

import { useState } from 'react'
import { saveVitals } from '../actions'
import Link from 'next/link'

import { Save, Activity } from 'lucide-react'

export default function VitalsForm({ appointmentId }: { appointmentId: string }) {
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (formData: FormData) => {
        setLoading(true)
        try {
            const result = await saveVitals(formData)
            if (result && result.error) {
                alert(result.error)
                setLoading(false)
            }
        } catch (e) {
            console.error(e)
            setLoading(false)
        }
    }

    return (
        <form action={handleSubmit} className="space-y-6">
            <input type="hidden" name="appointment_id" value={appointmentId} />

            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                    <label htmlFor="blood_pressure" className="text-sm font-medium flex items-center gap-2">
                        <Activity className="h-4 w-4 text-red-500" />
                        Blood Pressure (mmHg)
                    </label>
                    <input name="blood_pressure" id="blood_pressure" className="flex h-10 w-full rounded-md border border-input px-3" placeholder="e.g. 120/80" />
                </div>
                <div className="space-y-2">
                    <label htmlFor="heart_rate" className="text-sm font-medium flex items-center gap-2">
                        <Activity className="h-4 w-4 text-green-500" />
                        Heart Rate (bpm)
                    </label>
                    <input name="heart_rate" id="heart_rate" type="number" className="flex h-10 w-full rounded-md border border-input px-3" placeholder="e.g. 72" />
                </div>
                <div className="space-y-2">
                    <label htmlFor="temperature" className="text-sm font-medium flex items-center gap-2">
                        <Activity className="h-4 w-4 text-orange-500" />
                        Temperature (°C)
                    </label>
                    <input name="temperature" id="temperature" type="number" step="0.1" className="flex h-10 w-full rounded-md border border-input px-3" placeholder="e.g. 36.5" />
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6">
                <Link href="/secretary" className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-gray-50">Cancel</Link>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-white rounded-md text-sm font-medium hover:bg-primary/90 flex items-center gap-2 disabled:opacity-50">
                    <Save className="h-4 w-4" />
                    {loading ? 'Saving...' : 'Save & Check-in'}
                </button>
            </div>
        </form>
    )
}
