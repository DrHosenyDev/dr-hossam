'use client'

import { useState, useEffect } from 'react'

type AgeMode = 'years' | 'years_months' | 'months_only'

interface AgeInputProps {
    /** Initial age in years (integer, from DB `age` column) */
    initialAge?: number | null
    /** Initial dob string (YYYY-MM-DD, from DB `dob` column) */
    initialDob?: string | null
}

export function AgeInput({ initialAge, initialDob }: AgeInputProps) {
    const [mode, setMode] = useState<AgeMode>('years')
    const [years, setYears] = useState('')
    const [months, setMonths] = useState('')
    const [dobValue, setDobValue] = useState('')

    // On mount, restore state from existing DB values
    useEffect(() => {
        if (initialDob && initialDob.trim() !== '') {
            // Patient has a DOB → compute age from it
            const dob = new Date(initialDob + 'T12:00:00')
            const now = new Date()
            let y = now.getFullYear() - dob.getFullYear()
            let m = now.getMonth() - dob.getMonth()
            if (m < 0) { y--; m += 12 }
            if (y === 0) {
                setMode('months_only')
                setMonths(String(m))
            } else if (m > 0) {
                setMode('years_months')
                setYears(String(y))
                setMonths(String(m))
            } else {
                setMode('years')
                setYears(String(y))
            }
            setDobValue(initialDob)
        } else if (initialAge != null) {
            setMode('years')
            setYears(String(initialAge))
        }
    }, [])

    // Computed age in years (integer) to store in DB
    const computedAge = (): number | '' => {
        if (mode === 'years') {
            const y = parseInt(years)
            return isNaN(y) ? '' : y
        }
        if (mode === 'years_months') {
            const y = parseInt(years) || 0
            const m = parseInt(months) || 0
            return y // store full years
        }
        if (mode === 'months_only') {
            const m = parseInt(months)
            return isNaN(m) ? '' : 0 // age < 1 year → store 0
        }
        return ''
    }

    // Computed dob (optional) — only set if we can reverse-calculate
    const computedDob = (): string => {
        if (mode === 'years') {
            if (!years) return ''
            const y = parseInt(years)
            if (isNaN(y)) return ''
            const now = new Date()
            now.setFullYear(now.getFullYear() - y)
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
        }
        if (mode === 'years_months') {
            const y = parseInt(years) || 0
            const m = parseInt(months) || 0
            const now = new Date()
            now.setFullYear(now.getFullYear() - y)
            now.setMonth(now.getMonth() - m)
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
        }
        if (mode === 'months_only') {
            const m = parseInt(months) || 0
            const now = new Date()
            now.setMonth(now.getMonth() - m)
            return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
        }
        return ''
    }

    const age = computedAge()
    const dob = computedDob()

    const modeLabels: Record<AgeMode, string> = {
        years: 'سنين / Years',
        years_months: 'سنين وشهور / Years & Months',
        months_only: 'شهور فقط / Months Only',
    }

    return (
        <div className="space-y-3">
            <label className="text-sm font-medium text-slate-700">Age / السن</label>

            {/* Mode Selector */}
            <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs">
                {(Object.keys(modeLabels) as AgeMode[]).map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => { setMode(m); setYears(''); setMonths('') }}
                        className={`flex-1 px-2 py-2 font-medium transition-colors ${
                            mode === m
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {modeLabels[m]}
                    </button>
                ))}
            </div>

            {/* Input Fields */}
            <div className="flex gap-2">
                {(mode === 'years' || mode === 'years_months') && (
                    <div className="flex-1">
                        <div className="relative">
                            <input
                                type="number"
                                min="0"
                                max="130"
                                value={years}
                                onChange={(e) => setYears(e.target.value)}
                                placeholder="0"
                                className="flex h-10 w-full rounded-md border border-input px-3 pr-14 text-sm"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                                سنة/yr
                            </span>
                        </div>
                    </div>
                )}
                {(mode === 'years_months' || mode === 'months_only') && (
                    <div className="flex-1">
                        <div className="relative">
                            <input
                                type="number"
                                min="0"
                                max="11"
                                value={months}
                                onChange={(e) => setMonths(e.target.value)}
                                placeholder="0"
                                className="flex h-10 w-full rounded-md border border-input px-3 pr-14 text-sm"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                                شهر/mo
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Preview */}
            {(age !== '' || months) && (
                <p className="text-xs text-blue-600 font-medium">
                    ✓ السن:{' '}
                    {mode === 'months_only'
                        ? `${months || 0} شهر`
                        : mode === 'years_months'
                        ? `${years || 0} سنة و ${months || 0} شهر`
                        : `${years || 0} سنة`
                    }
                </p>
            )}

            {/* Hidden fields submitted with form */}
            <input type="hidden" name="age" value={age} />
            <input type="hidden" name="dob" value={dob} />
        </div>
    )
}
