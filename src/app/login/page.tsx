'use client';

import { useState } from 'react';
import { login } from './actions';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (formData: FormData) => {
        setLoading(true);
        setError(null);

        try {
            const result = await login(formData);
            if (result && result.error) {
                setError(result.error);
                setLoading(false);
            }
            // If success, `login` action redirects, so we don't need to do anything.
        } catch (e: any) {
            // Next.js redirect() throws an internal error — ignore it and let the redirect happen
            if (e?.digest?.startsWith('NEXT_REDIRECT')) return;
            setError('An unexpected error occurred');
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-100 px-4 py-8 sm:p-6 lg:p-10">
            <div className="w-full max-w-sm space-y-6 sm:space-y-8 rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-gray-100">
                <div className="flex flex-col items-center gap-3 text-center">
                    <img
                        src="/logo.jpg"
                        alt="Dr. Hossam Eye Clinic"
                        className="h-16 w-16 sm:h-20 sm:w-20 rounded-full object-cover border-4 border-cyan-200 shadow-lg"
                    />
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">Dr. Hossam Eye Clinic</h1>
                    <p className="text-sm text-gray-500">Sign in to your account</p>
                </div>

                <form action={handleSubmit} className="space-y-5 sm:space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center border border-red-200">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none text-gray-700" htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            className="flex h-11 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2"
                            placeholder="name@clinic.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium leading-none text-gray-700" htmlFor="password">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className="flex h-11 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex h-11 w-full items-center justify-center rounded-md bg-cyan-700 px-8 text-sm font-medium text-white shadow transition-colors hover:bg-cyan-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-8 text-center text-xs text-gray-400">
                    &copy; 2025 Dr. Hossam Eye Clinic System. All rights reserved.
                </div>
            </div>
        </div>
    );
}
