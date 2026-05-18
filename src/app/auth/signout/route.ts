import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
    const session = await getSession()
    session.destroy()

    revalidatePath('/', 'layout')
    redirect('/login')
}
