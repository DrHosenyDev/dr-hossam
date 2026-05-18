import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { unsealData } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Read and decrypt the session cookie directly (Edge-compatible)
    let user: SessionData['user'] | undefined = undefined;
    const cookieValue = request.cookies.get(sessionOptions.cookieName)?.value;

    if (cookieValue) {
        try {
            const data = await unsealData<SessionData>(cookieValue, {
                password: sessionOptions.password as string,
            });
            user = data.user;
        } catch {
            // Cookie is invalid/expired – treat as logged out
        }
    }

    // 1. Redirect if not logged in
    if (!user && pathname !== '/login' && pathname !== '/' && !pathname.startsWith('/api')) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // 2. Redirect logged-in users away from login page / root
    if (user && (pathname === '/login' || pathname === '/')) {
        if (user.role === 'doctor' || user.role === 'admin') {
            return NextResponse.redirect(new URL('/doctor', request.url));
        } else if (user.role === 'secretary') {
            return NextResponse.redirect(new URL('/secretary', request.url));
        }
    }

    // 3. Role-based protection
    if (pathname.startsWith('/doctor') && user?.role !== 'doctor' && user?.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname.startsWith('/secretary') && user?.role !== 'secretary') {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|logo.jpg).*)',
    ],
};
