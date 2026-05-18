
'use client'

import { createPatient } from '../actions'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import { AgeInput } from '../AgeInput'

export default function NewPatientPage() {
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        await createPatient(formData)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/secretary/patients" className="rounded-full p-2 hover:bg-white">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                </Link>
                <h2 className="text-2xl font-bold tracking-tight">Register New Patient</h2>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="full_name" className="text-sm font-medium">Full Name</label>
                            <input name="full_name" id="full_name" required className="flex h-10 w-full rounded-md border border-input px-3" placeholder="e.g. Ahmed Mohamed" />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="medical_id" className="text-sm font-medium">Medical ID / الرقم الطبي (Optional)</label>
                            <input name="medical_id" id="medical_id" className="flex h-10 w-full rounded-md border border-input px-3" placeholder="e.g. 12345" />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="phone" className="text-sm font-medium">Phone Number</label>
                            <input name="phone" id="phone" type="tel" className="flex h-10 w-full rounded-md border border-input px-3" placeholder="01xxxxxxxxx" />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="gender" className="text-sm font-medium">Gender</label>
                            <select name="gender" id="gender" className="flex h-10 w-full rounded-md border border-input px-3 bg-white">
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>
                    </div>

                    {/* Unified Age Input */}
                    <AgeInput />

                    <div className="space-y-2">
                        <label htmlFor="address" className="text-sm font-medium">Address</label>
                        <textarea name="address" id="address" className="flex min-h-[80px] w-full rounded-md border border-input px-3 py-2" placeholder="Street, City..." />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Link href="/secretary/patients" className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-gray-50">Cancel</Link>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 flex items-center gap-2">
                            <Save className="h-4 w-4" />
                            {loading ? 'Saving...' : 'Save Patient'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
