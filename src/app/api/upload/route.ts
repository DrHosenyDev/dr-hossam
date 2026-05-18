
import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { writeFile, mkdir } from 'fs/promises'
import fs from 'fs'

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json({ error: 'No file received.' }, { status: 400 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())

        // Create unique filename
        const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`

        // Ensure uploads directory exists
        const uploadDir = path.join(process.cwd(), 'public/uploads')

        try {
            await mkdir(uploadDir, { recursive: true });
        } catch (e) {
            // Ignore error if directory exists, or handle specific errors
        }

        const filePath = path.join(uploadDir, filename)

        await writeFile(filePath, buffer)

        return NextResponse.json({
            message: 'Success',
            url: `/api/uploads/${filename}`,
            name: file.name
        })

    } catch (error: any) {
        console.error('Upload error:', error)
        return NextResponse.json({ error: 'Failed to upload file.' }, { status: 500 })
    }
}
