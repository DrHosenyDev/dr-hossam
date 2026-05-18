'use client'

import { updatePatient } from '../../actions'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import { AgeInput } from '../../AgeInput'

interface EditPatientFormProps {
    patient: {
        id: number
        full_name: string
        serial_number?: number
        medical_id?: string
        phone?: string
        age?: number | null
        dob?: string | null
        gender?: string
        address?: string
    }
}

export default function EditPatientForm({ patient }: EditPatientFormProps) {
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        await updatePatient(formData)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/secretary/patients" className="rounded-full p-2 hover:bg-white">
                    <ArrowLeft className="h-5 w-5 text-muted-foreground" />
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Edit Patient</h2>
                    <p className="text-muted-foreground">Update patient information.</p>
                </div>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
                    <input type="hidden" name="id" value={patient.id} />

                    {/* Serial Number - Read Only */}
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200 mb-2">
                        <span className="text-sm font-medium text-blue-700">Serial Number / الرقم التسلسلي:</span>
                        <span className="inline-flex items-center justify-center rounded-full bg-blue-600 text-white font-bold text-sm px-3 py-1">
                            #{patient.serial_number || '-'}
                        </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="full_name" className="text-sm font-medium">Full Name</label>
                            <input
                                name="full_name"
                                id="full_name"
                                required
                                defaultValue={patient.full_name}
                                className="flex h-10 w-full rounded-md border border-input px-3"
                                placeholder="e.g. Ahmed Mohamed"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="medical_id" className="text-sm font-medium">Medical ID / الرقم الطبي (Optional)</label>
                            <input
                                name="medical_id"
                                id="medical_id"
                                defaultValue={patient.medical_id || ''}
                                className="flex h-10 w-full rounded-md border border-input px-3"
                                placeholder="e.g. 12345"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="phone" className="text-sm font-medium">Phone Number</label>
                            <input
                                name="phone"
                                id="phone"
                                type="tel"
                                defaultValue={patient.phone || ''}
                                className="flex h-10 w-full rounded-md border border-input px-3"
                                placeholder="01xxxxxxxxx"
                            />
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="gender" className="text-sm font-medium">Gender</label>
                            <select
                                name="gender"
                                id="gender"
                                defaultValue={patient.gender || 'Male'}
                                className="flex h-10 w-full rounded-md border border-input px-3 bg-white"
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>
                    </div>

                    {/* Unified Age Input — pre-filled from existing patient data */}
                    <AgeInput
                        initialAge={patient.age}
                        initialDob={patient.dob}
                    />

                    <div className="space-y-2">
                        <label htmlFor="address" className="text-sm font-medium">Address</label>
                        <textarea
                            name="address"
                            id="address"
                            defaultValue={patient.address || ''}
                            className="flex min-h-[80px] w-full rounded-md border border-input px-3 py-2"
                            placeholder="Street, City..."
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Link href="/secretary/patients" className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-gray-50">Cancel</Link>
                        <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 flex items-center gap-2">
                            <Save className="h-4 w-4" />
                            {loading ? 'Saving...' : 'Update Patient'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
