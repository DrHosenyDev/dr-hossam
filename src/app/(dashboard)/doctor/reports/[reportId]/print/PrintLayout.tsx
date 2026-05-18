'use client'

import React, { useState, useRef } from 'react'
import { Pencil, Eye, Printer, ArrowLeft } from 'lucide-react'

interface PrintLayoutProps {
    children: React.ReactNode
    backHref?: string
}

export default function PrintLayout({ children, backHref = '/doctor/reports' }: PrintLayoutProps) {
    const [editMode, setEditMode] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const toggleEditMode = () => {
        if (!containerRef.current) return
        const editables = containerRef.current.querySelectorAll('[data-editable]')
        if (!editMode) {
            // Enter edit mode
            editables.forEach((el) => {
                const span = el as HTMLElement
                span.contentEditable = 'true'
                span.style.outline = '2px dashed #3b82f6'
                span.style.borderRadius = '3px'
                span.style.minWidth = '30px'
                span.style.display = 'inline-block'
                span.style.padding = '1px 4px'
                span.style.cursor = 'text'
            })
        } else {
            // Exit edit mode
            editables.forEach((el) => {
                const span = el as HTMLElement
                span.contentEditable = 'false'
                span.style.outline = ''
                span.style.borderRadius = ''
                span.style.minWidth = ''
                span.style.display = ''
                span.style.padding = ''
                span.style.cursor = ''
            })
        }
        setEditMode(!editMode)
    }

    return (
        <div className="min-h-screen bg-gray-100 p-8 print:p-0 print:bg-white font-serif">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { margin: 0; size: A4; }
                    body { -webkit-print-color-adjust: exact; background: white; }
                    .no-print { display: none !important; }
                    .page-break { page-break-after: always; }
                    [data-editable] {
                        outline: none !important;
                        padding: 0 !important;
                        cursor: default !important;
                        min-width: unset !important;
                    }
                }
                .report-container {
                    direction: rtl;
                    font-family: 'Times New Roman', serif;
                    width: 210mm;
                    height: 297mm;
                    max-height: 297mm;
                    overflow: hidden;
                    margin: 0 auto;
                    background: white;
                    padding: 10mm;
                    position: relative;
                    box-sizing: border-box;
                    page-break-after: avoid;
                    page-break-inside: avoid;
                    box-shadow: 0 4px 32px rgba(0,0,0,0.15);
                    border-radius: 4px;
                }
                
                .report-frame {
                    height: 100%;
                    width: 100%;
                    padding: 10mm;
                    position: relative;
                }

                .dotted-line {
                    border-bottom: 1px dotted #000;
                    display: inline-block;
                    min-width: 50px;
                    padding: 0 5px;
                }
                .header-title {
                    text-align: center;
                    font-weight: bold;
                    font-size: 28px;
                    margin-bottom: 10px;
                    color: #1e3a8a;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .sub-header {
                    text-align: center;
                    font-size: 16px;
                    color: #64748b;
                    margin-bottom: 40px;
                    border-bottom: 2px solid #e2e8f0;
                    padding-bottom: 20px;
                }
                .field-row {
                    margin-bottom: 24px;
                    font-size: 18px;
                    line-height: 1.8;
                }
                .signature-section {
                    margin-top: 60px;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                }
            `}} />

            {/* Print Controls Bar */}
            <div className="no-print fixed top-24 right-8 flex flex-col gap-3 z-50">
                <button
                    onClick={() => window.location.href = backHref}
                    className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-lg font-bold shadow-md hover:bg-slate-50 transition-colors text-sm"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Reports
                </button>

                <button
                    onClick={toggleEditMode}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold shadow-md transition-all text-sm ${
                        editMode
                            ? 'bg-green-600 text-white hover:bg-green-700 ring-2 ring-green-400'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    {editMode ? (
                        <>
                            <Eye className="h-4 w-4" />
                            Done Editing
                        </>
                    ) : (
                        <>
                            <Pencil className="h-4 w-4" />
                            Edit Report
                        </>
                    )}
                </button>

                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition-colors text-sm"
                >
                    <Printer className="h-4 w-4" />
                    Print Report
                </button>
            </div>

            {/* Edit mode banner */}
            {editMode && (
                <div className="no-print fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-2 rounded-full shadow-xl text-sm font-bold flex items-center gap-2 animate-pulse">
                    <Pencil className="h-4 w-4" />
                    وضع التعديل مفعّل — اضغط على أي نص في التقرير لتعديله
                </div>
            )}

            <div className="report-container" ref={containerRef}>
                <div className="report-frame">
                    {children}
                </div>
            </div>
        </div>
    )
}
