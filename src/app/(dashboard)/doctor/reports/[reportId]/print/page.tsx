import db from '@/lib/db'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import PrintLayout from './PrintLayout'

export default async function PrintReportPage({ params }: { params: Promise<{ reportId: string }> }) {
    const { reportId } = await params
    // 1. Fetch Report
    const report = db.prepare(`
        SELECT r.*, p.full_name, p.serial_number, p.dob, p.age, p.gender, u.name as doctor_name
        FROM reports r
        JOIN patients p ON r.patient_id = p.id
        LEFT JOIN users u ON r.doctor_id = u.id
        WHERE r.id = ?
    `).get(reportId) as any

    if (!report) return notFound()

    const content = JSON.parse(report.content)

    // Use custom date/time if available, otherwise fall back to creation time
    const dateObj = content.report_date ? new Date(content.report_date) : new Date(report.created_at)
    const date = format(dateObj, 'yyyy/MM/dd')

    let time = ''
    if (content.report_time) {
        const [hours, minutes] = content.report_time.split(':')
        const timeDate = new Date()
        timeDate.setHours(parseInt(hours))
        timeDate.setMinutes(parseInt(minutes))
        time = format(timeDate, 'hh:mm a')
    } else {
        time = format(new Date(report.created_at), 'hh:mm a')
    }

    // Compute patient age
    const patientAge = (() => {
        if (report.dob && report.dob.trim() !== '') {
            return String(differenceInYears(new Date(), new Date(report.dob)))
        } else if (report.age != null) {
            return String(report.age)
        }
        return '-'
    })()

    // 1. INVASIVE PROCEDURE CONSENT
    if (report.type === 'consent') {
        return (
            <PrintLayout>
                <div className="text-center mb-8">
                    <div className="header-title">Hossam Eye Clinic</div>
                    <div className="sub-header">Dr. Hossam Eldin - Consultant Ophthalmologist</div>
                    <div className="font-bold text-2xl mb-4 underline">إقرار بالموافقة على إجراء تداخلي</div>
                </div>

                <div className="field-row">
                    الاسم الكامل: <span data-editable className="font-bold">{content.patient_full_name || report.full_name}</span>
                </div>
                <div className="field-row">
                    الرقم التسلسلي: <span data-editable className="font-bold">{report.serial_number || '-'}</span>
                </div>
                <div className="field-row">
                    الرقم الطبي: <span data-editable className="font-bold">{content.medical_id || '-'}</span>
                </div>

                <div className="mt-4 text-lg text-justify leading-relaxed">
                    إقرار بالموافقة على إجراء تداخلي (Invasive procedure) أقر أنا / وافقت على إجراء إجراء تداخلي:
                    <span data-editable className="font-bold mx-2 underline">{content.procedure_name}</span>
                    تحت المخدر
                    <span data-editable className="font-bold mx-2 underline">{content.anesthesia}</span>.
                </div>

                <div className="mt-3 text-lg text-justify leading-relaxed">
                    كما بأنه قد قام الطبيب المعالج بشرح طبيعة الإجراء والهدف منها وهو:
                    <br />
                    <span data-editable className="font-bold block p-1 border-b border-dotted border-black">{content.purpose}</span>
                </div>

                <div className="mt-3 text-lg text-justify leading-relaxed">
                    وبدائلها مثل:
                    <br />
                    <span data-editable className="font-bold block p-1 border-b border-dotted border-black">{content.alternatives}</span>
                </div>

                <div className="mt-3 text-lg text-justify leading-relaxed">
                    كما قام الأطباء المعالجون بإيضاح المضاعفات التي قد تحدث نتيجة الإجراء مثل:
                    <br />
                    <span data-editable className="font-bold block p-1 border-b border-dotted border-black">{content.risks}</span>
                </div>

                <div className="signature-section mt-8">
                    <div className="text-center">
                        <div>اسم المريض الرباعي</div>
                        <div className="mt-1 font-bold">{content.patient_full_name || report.full_name}</div>
                        <div className="mt-4 border-t border-black w-48 mx-auto pt-1">توقيع المريض</div>
                    </div>
                    <div className="text-center">
                        <div>اسم الشاهد</div>
                        <div data-editable className="mt-1 font-bold">{content.witness_name || '....................'}</div>
                        <div className="mt-4 border-t border-black w-48 mx-auto pt-1">توقيع الشاهد</div>
                    </div>
                </div>

                <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                    <div>
                        <div className="font-bold text-lg mb-8">Doctor's Signature</div>
                        <div className="border-t border-black w-64 pt-2 font-bold text-lg">
                            Dr. Hossam Eldin
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="font-bold text-lg mb-8">Date & Time / التاريخ</div>
                        <div data-editable className="border-t border-black w-64 pt-2 text-lg dir-ltr">
                            {date} - {time}
                        </div>
                    </div>
                </div>
            </PrintLayout>
        )
    }

    // 2. CARE PLAN
    if (report.type === 'care_plan') {
        return (
            <PrintLayout>
                <div className="text-center mb-4">
                    <div className="header-title text-xl mb-1">Hossam Eye Clinic</div>
                    <div className="sub-header text-sm mb-2 pb-2">Dr. Hossam Eldin - Consultant Ophthalmologist</div>
                    <div className="font-bold text-lg mb-2">Plan of care / خطة الرعاية</div>
                </div>

                <div className="mt-4 text-right flex justify-between px-4 text-sm">
                    <div className="field-row mb-2">
                        File No / الرقم التسلسلي: <span data-editable className="font-bold">{report.serial_number || '-'}</span>
                    </div>
                    <div className="field-row mb-2">
                        Patient Name / اسم المريض: <span data-editable className="font-bold">{content.patient_full_name || report.full_name}</span>
                    </div>
                </div>
                <div className="field-row px-4 text-right mb-4 text-sm">
                    Diagnosis / التشخيص: <span data-editable className="font-bold">{content.diagnosis}</span>
                </div>

                <div className="mt-2 border border-black text-sm">
                    <div className="p-4 border-b border-black flex">
                        <div className="font-bold w-1/3 border-l border-black pl-2 text-base">مشكلة المريض</div>
                        <div data-editable className="w-2/3 pr-2 text-base">{content.problem}</div>
                    </div>
                    <div className="p-4 border-b border-black flex">
                        <div className="font-bold w-1/3 border-l border-black pl-2 text-base">التدخل/الإجراء</div>
                        <div data-editable className="w-2/3 pr-2 text-base">{content.intervention}</div>
                    </div>
                    <div className="p-4 border-b border-black flex">
                        <div className="font-bold w-1/3 border-l border-black pl-2 text-base">الهدف القابل للقياس</div>
                        <div data-editable className="w-2/3 pr-2 text-base">{content.goal}</div>
                    </div>
                    <div className="p-4 border-b border-black flex">
                        <div className="font-bold w-1/3 border-l border-black pl-2 text-base">النتيجة</div>
                        <div data-editable className="w-2/3 pr-2 text-base">{content.outcome}</div>
                    </div>
                    <div className="p-4 flex">
                        <div className="font-bold w-1/3 border-l border-black pl-2 text-base">الإطار الزمني</div>
                        <div data-editable className="w-2/3 pr-2 text-base">{content.timeframe}</div>
                    </div>
                </div>

                <div className="absolute bottom-10 left-10">
                    <div className="font-bold text-lg mb-8">Doctor's Signature</div>
                    <div className="border-t border-black w-64 pt-2 font-bold text-lg">
                        Dr. Hossam Eldin
                    </div>
                </div>
            </PrintLayout>
        )
    }

    // 3. REFERRAL FORM
    if (report.type === 'referral') {
        return (
            <PrintLayout>
                <div className="text-center mb-8">
                    <div className="header-title">Hossam Eye Clinic</div>
                    <div className="sub-header">Dr. Hossam Eldin - Consultant Ophthalmologist</div>
                    <div className="font-bold text-2xl mb-8 underline">نموذج استشارة خارجية</div>
                </div>

                <div className="flex justify-between px-4 mb-4">
                    <div className="field-row">
                        الرقم التسلسلي: <span data-editable className="font-bold mx-2">{report.serial_number || '-'}</span>
                    </div>
                    <div className="field-row">
                        اسم المريض: <span data-editable className="font-bold mx-2">{content.patient_full_name || report.full_name}</span>
                    </div>
                </div>
                <div className="field-row px-4">
                    التشخيص: <span data-editable className="font-bold mx-2">{content.diagnosis}</span>
                </div>
                <div className="field-row px-4">
                    التخصص المحول له المريض: <span data-editable className="font-bold mx-2">{content.specialty}</span>
                </div>

                <div className="mt-8 px-4">
                    <div className="font-bold text-lg mb-2">سبب الاستشارة:</div>
                    <div data-editable className="border border-black p-4 min-h-[150px] leading-loose text-justify">
                        {content.reason}
                    </div>
                </div>

                <div className="mt-8 px-4">
                    <div className="font-bold text-lg mb-2">رد السيد الطبيب المحول اليه المريض:</div>
                    <div className="border border-black p-4 min-h-[200px] leading-loose">
                        {/* Empty space for doctor reply */}
                    </div>
                </div>

                <div className="mt-8 flex justify-between items-end px-4">
                    <div>
                        <div data-editable className="mb-2">التاريخ: {date}</div>
                        <div data-editable>الوقت: {time}</div>
                    </div>
                    <div className="text-center">
                        <div className="mb-8">توقيع الطبيب المحول</div>
                        <div>..................................</div>
                        <div className="text-sm font-bold mt-1">Dr. Hossam Eldin</div>
                    </div>
                </div>
            </PrintLayout>
        )
    }

    // 4. MEDICAL REPORT
    if (report.type === 'medical_report') {
        return (
            <PrintLayout>
                <div className="text-center mb-8">
                    <div className="header-title">Hossam Eye Clinic</div>
                    <div className="sub-header">Dr. Hossam Eldin - Consultant Ophthalmologist</div>
                    <div className="font-bold text-3xl mb-12 underline">تقرير طبي</div>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8 px-4">
                    <div className="field-row">
                        اسم المريض: <span data-editable className="font-bold">{content.patient_full_name || report.full_name}</span>
                    </div>
                    <div className="field-row">
                        السن: <span data-editable className="font-bold">{patientAge}</span> سنة
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8 px-4">
                    <div className="field-row">
                        التاريخ: <span data-editable className="font-bold">{date}</span>
                    </div>
                    <div className="field-row">
                        الرقم التسلسلي: <span data-editable className="font-bold">{report.serial_number || '-'}</span>
                    </div>
                </div>

                <div className="field-row mb-12 px-4">
                    جهة التقرير: <span data-editable className="font-bold mx-2">{content.destination}</span>
                </div>

                <div className="mb-8 px-4">
                    <div className="font-bold text-xl mb-2">الحالة العامة للمريض:</div>
                    <div data-editable className="border-b border-dotted border-black leading-loose text-lg min-h-[40px]">
                        {content.condition}
                    </div>
                </div>

                <div className="mb-8 px-4">
                    <div className="font-bold text-xl mb-2">التشخيص:</div>
                    <div data-editable className="border-b border-dotted border-black leading-loose text-lg min-h-[40px]">
                        {content.diagnosis}
                    </div>
                </div>

                <div className="mb-12 px-4">
                    <div className="font-bold text-xl mb-2">التوصية:</div>
                    <div data-editable className="border-b border-dotted border-black leading-loose text-lg min-h-[80px]">
                        {content.recommendation}
                    </div>
                </div>

                <div className="text-left mt-16 pl-12">
                    <div className="font-bold text-xl mb-4">Doctor's Signature</div>
                    <div className="h-20"></div>
                    <div className="border-t border-black w-64 pt-2 font-bold text-lg">
                        Dr. Hossam Eldin
                    </div>
                </div>

            </PrintLayout>
        )
    }

    return <div>Unknown Report Type</div>
}

function differenceInYears(date1: Date, date2: Date): number {
    let years = date1.getFullYear() - date2.getFullYear()
    const m = date1.getMonth() - date2.getMonth()
    if (m < 0 || (m === 0 && date1.getDate() < date2.getDate())) {
        years--
    }
    return years
}
