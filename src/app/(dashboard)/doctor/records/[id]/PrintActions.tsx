'use client'

import { Printer, Download } from 'lucide-react'

export function PrintButton() {
    return (
        <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white border border-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
            <Printer className="h-4 w-4" />
            Print Record
        </button>
    )
}

export function DownloadPdfButton() {
    return (
        <button
            onClick={() => {
                // Hint the user if needed, or just print
                window.print()
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
            title="Use 'Save as PDF' in the print dialog"
        >
            <Download className="h-4 w-4" />
            Download PDF
        </button>
    )
}
