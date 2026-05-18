import { getIronSession, IronSession } from 'iron-session';
import { cookies } from 'next/headers';

export const sessionOptions = {
    password: process.env.SESSION_SECRET || 'complex_password_at_least_32_characters_long_default_unsafe',
    cookieName: 'clinic_session',
    cookieOptions: {
        secure: false, // Set to true only if using HTTPS
    },
};

export interface SessionData {
    user?: {
        id: number;
        email: string;
        role: 'doctor' | 'secretary' | 'admin';
        name: string;
    };
}

export async function getSession(): Promise<IronSession<SessionData>> {
    const cookieStore = await cookies();
    return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function getCurrentUser() {
    const session = await getSession();
    if (session.user) {
        return session.user;
    }
    return null;
}
