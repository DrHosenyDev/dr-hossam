'use server'

import db from '@/lib/db'
import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcrypt'

export async function login(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
        return { error: 'Email and password are required' }
    }

    let user;

    try {
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any

        if (!user) {
            return { error: 'Invalid credentials' }
        }

        const match = await bcrypt.compare(password, user.password_hash)

        if (!match) {
            return { error: 'Invalid credentials' }
        }

        const session = await getSession()
        session.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name
        }
        await session.save()

    } catch (e: any) {
        console.error('Login error:', e)
        return { error: 'An error occurred during login' }
    }

    revalidatePath('/', 'layout')

    if (user.role === 'doctor') {
        redirect('/doctor')
    } else if (user.role === 'secretary') {
        redirect('/secretary')
    } else {
        redirect('/')
    }
}
