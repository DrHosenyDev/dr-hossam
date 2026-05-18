import { NextRequest, NextResponse } from 'next/server'

// Official ICD-11 ophthalmology codes database
const ICD11_DATABASE = [
    {
        "category": "Disorders of the eyelid",
        "category_ar": "اضطرابات الجفن",
        "items": [
            { "code": "9A00", "en": "Blepharitis", "ar": "التهاب الجفن" },
            { "code": "9A01", "en": "Hordeolum", "ar": "شحاذ العين (الجليجل)" },
            { "code": "9A02", "en": "Chalazion", "ar": "البردة (كيس دهني بالجفن)" },
            { "code": "9A03", "en": "Entropion", "ar": "شتر داخلي (انقلاب الجفن للداخل)" },
            { "code": "9A04", "en": "Ectropion", "ar": "شتر خارجي (انقلاب الجفن للخارج)" },
            { "code": "9A06", "en": "Ptosis of eyelid", "ar": "تدلي الجفن (إطراق)" }
        ]
    },
    {
        "category": "Disorders of the lacrimal system",
        "category_ar": "اضطرابات الجهاز الدمعي",
        "items": [
            { "code": "9A10", "en": "Dacryoadenitis", "ar": "التهاب الغدة الدمعية" },
            { "code": "9A11.0", "en": "Acute dacryocystitis", "ar": "التهاب كيس الدمع الحاد" },
            { "code": "9A12", "en": "Dry eye disease", "ar": "مرض جفاف العين" }
        ]
    },
    {
        "category": "Disorders of the conjunctiva",
        "category_ar": "اضطرابات الملتحمة",
        "items": [
            { "code": "9A60.0", "en": "Acute allergic conjunctivitis", "ar": "التهاب الملتحمة التحسسي الحاد" },
            { "code": "9A60.1", "en": "Chronic allergic conjunctivitis", "ar": "التهاب الملتحمة التحسسي المزمن" },
            { "code": "9A61.1", "en": "Pterygium", "ar": "الظفرة (لحمية العين)" },
            { "code": "9A61.0", "en": "Pinguecula", "ar": "شحيمة العين" },
            { "code": "9A62.0", "en": "Subconjunctival haemorrhage", "ar": "نزيف تحت الملتحمة" }
        ]
    },
    {
        "category": "Disorders of the cornea",
        "category_ar": "اضطرابات القرنية",
        "items": [
            { "code": "9A70", "en": "Keratitis", "ar": "التهاب القرنية" },
            { "code": "9A73.0", "en": "Corneal ulcer", "ar": "قرحة القرنية" },
            { "code": "9A78.0", "en": "Keratoconus", "ar": "القرنية المخروطية" },
            { "code": "9A79.0", "en": "Corneal abrasion", "ar": "خدش القرنية" }
        ]
    },
    {
        "category": "Disorders of the lens",
        "category_ar": "اضطرابات العدسة",
        "items": [
            { "code": "9B10.0", "en": "Age-related cataract", "ar": "المياه البيضاء الشيخوخية" },
            { "code": "9B10.20", "en": "Traumatic cataract", "ar": "مياه بيضاء إصابية" },
            { "code": "9B10.21", "en": "Diabetic cataract", "ar": "مياه بيضاء سكرية" },
            { "code": "9B10.1", "en": "Congenital cataract", "ar": "مياه بيضاء خلقية" },
            { "code": "9B30", "en": "Aphakia", "ar": "انعدام العدسة" },
            { "code": "9B31", "en": "Dislocation of lens", "ar": "خلع العدسة" }
        ]
    },
    {
        "category": "Disorders of the retina",
        "category_ar": "اضطرابات الشبكية",
        "items": [
            { "code": "9B71.0", "en": "Diabetic retinopathy", "ar": "اعتلال الشبكية السكري" },
            { "code": "9B71.00", "en": "Non-proliferative diabetic retinopathy", "ar": "اعتلال شبكية سكري غير تكاثري" },
            { "code": "9B71.01", "en": "Proliferative diabetic retinopathy", "ar": "اعتلال شبكية سكري تكاثري" },
            { "code": "9B71.1", "en": "Hypertensive retinopathy", "ar": "اعتلال الشبكية بفرط ضغط الدم" },
            { "code": "9B73.0", "en": "Rhegmatogenous retinal detachment", "ar": "انفصال شبكية شقي (تمزقي)" },
            { "code": "9B75.0", "en": "Age-related macular degeneration (AMD)", "ar": "الضمور البقعي المرتبط بالعمر" },
            { "code": "9B78.0", "en": "Retinal vascular occlusion", "ar": "انسداد الأوعية الدموية الشبكية (جلطة العين)" }
        ]
    },
    {
        "category": "Glaucoma",
        "category_ar": "الجلوكوما (المياه الزرقاء)",
        "items": [
            { "code": "9C61.0", "en": "Primary open-angle glaucoma", "ar": "جلوكوما الزاوية المفتوحة الأولية" },
            { "code": "9C61.1", "en": "Primary angle-closure glaucoma", "ar": "جلوكوما الزاوية المغلقة الأولية" },
            { "code": "9C61.2", "en": "Secondary glaucoma", "ar": "جلوكوما ثانوية" },
            { "code": "9C61.4", "en": "Ocular hypertension", "ar": "ارتفاع ضغط العين (دون تلف العصب)" }
        ]
    },
    {
        "category": "Strabismus",
        "category_ar": "الحول",
        "items": [
            { "code": "9C80.0", "en": "Esotropia", "ar": "حول أنسي (للداخل)" },
            { "code": "9C80.1", "en": "Exotropia", "ar": "حول وحشي (للخارج)" },
            { "code": "9C80.2", "en": "Hypertropia", "ar": "حول فوقي (للأعلى)" }
        ]
    },
    {
        "category": "Refractive errors",
        "category_ar": "عيوب الإبصار",
        "items": [
            { "code": "9D00.0", "en": "Myopia", "ar": "قصر النظر" },
            { "code": "9D00.1", "en": "Hypermetropia", "ar": "طول النظر" },
            { "code": "9D00.2", "en": "Astigmatism", "ar": "اللابؤرية (استجماتيزم)" },
            { "code": "9D00.3", "en": "Presbyopia", "ar": "قصور البصر الشيخوخي" }
        ]
    }
]

// Build flat lookup map with synonyms
const buildLookupMap = () => {
    const map: Record<string, { code: string; en: string; ar: string; category: string }> = {}

    for (const category of ICD11_DATABASE) {
        for (const item of category.items) {
            // English name (lowercase)
            map[item.en.toLowerCase()] = { ...item, category: category.category }

            // Arabic name
            map[item.ar] = { ...item, category: category.category }

            // Add common synonyms/abbreviations
            const synonyms: Record<string, string> = {
                'stye': 'hordeolum',
                'pink eye': 'acute allergic conjunctivitis',
                'dry eye': 'dry eye disease',
                'dry eye syndrome': 'dry eye disease',
                'des': 'dry eye disease',
                'cataract': 'age-related cataract',
                'senile cataract': 'age-related cataract',
                'white cataract': 'age-related cataract',
                'mature cataract': 'age-related cataract',
                'dr': 'diabetic retinopathy',
                'npdr': 'non-proliferative diabetic retinopathy',
                'pdr': 'proliferative diabetic retinopathy',
                'amd': 'age-related macular degeneration (amd)',
                'armd': 'age-related macular degeneration (amd)',
                'macular degeneration': 'age-related macular degeneration (amd)',
                'glaucoma': 'primary open-angle glaucoma',
                'poag': 'primary open-angle glaucoma',
                'pacg': 'primary angle-closure glaucoma',
                'angle closure': 'primary angle-closure glaucoma',
                'open angle': 'primary open-angle glaucoma',
                'rd': 'rhegmatogenous retinal detachment',
                'retinal detachment': 'rhegmatogenous retinal detachment',
                'conjunctivitis': 'acute allergic conjunctivitis',
                'nearsightedness': 'myopia',
                'farsightedness': 'hypermetropia',
                'hyperopia': 'hypermetropia',
                'lazy eye': 'esotropia',
                'cross-eyed': 'esotropia',
                'squint': 'esotropia',
                'المياه البيضاء': 'age-related cataract',
                'كتاراكت': 'age-related cataract',
                'المياه الزرقاء': 'primary open-angle glaucoma',
                'جلوكوما': 'primary open-angle glaucoma',
            }

            for (const [synonym, target] of Object.entries(synonyms)) {
                if (target.toLowerCase() === item.en.toLowerCase()) {
                    map[synonym.toLowerCase()] = { ...item, category: category.category }
                }
            }
        }
    }

    return map
}

const LOOKUP_MAP = buildLookupMap()

function findMatches(diagnosis: string): { code: string; en: string; ar: string; category: string }[] {
    const normalizedDiagnosis = diagnosis.toLowerCase().trim()
    const results: { code: string; en: string; ar: string; category: string }[] = []
    const addedCodes = new Set<string>()

    // Exact match
    if (LOOKUP_MAP[normalizedDiagnosis] && !addedCodes.has(LOOKUP_MAP[normalizedDiagnosis].code)) {
        results.push(LOOKUP_MAP[normalizedDiagnosis])
        addedCodes.add(LOOKUP_MAP[normalizedDiagnosis].code)
    }

    // Also check Arabic
    if (LOOKUP_MAP[diagnosis] && !addedCodes.has(LOOKUP_MAP[diagnosis].code)) {
        results.push(LOOKUP_MAP[diagnosis])
        addedCodes.add(LOOKUP_MAP[diagnosis].code)
    }

    // Partial matches
    for (const [key, value] of Object.entries(LOOKUP_MAP)) {
        if (addedCodes.has(value.code)) continue

        if (normalizedDiagnosis.includes(key) || key.includes(normalizedDiagnosis)) {
            results.push(value)
            addedCodes.add(value.code)
        }
    }

    // Word-based matching
    if (results.length === 0) {
        const words = normalizedDiagnosis.split(/[\s,،]+/).filter(w => w.length > 2)
        for (const word of words) {
            for (const [key, value] of Object.entries(LOOKUP_MAP)) {
                if (addedCodes.has(value.code)) continue

                if (key.includes(word) || word.includes(key)) {
                    results.push(value)
                    addedCodes.add(value.code)
                }
            }
        }
    }

    return results.slice(0, 5)
}

export async function POST(request: NextRequest) {
    try {
        const { diagnosis } = await request.json()

        if (!diagnosis) {
            return NextResponse.json({ error: 'Diagnosis text is required' }, { status: 400 })
        }

        const matches = findMatches(diagnosis)

        if (matches.length > 0) {
            return NextResponse.json({
                codes: matches.map(m => ({
                    condition: m.en,
                    condition_ar: m.ar,
                    icd11: m.code,
                    description: `${m.en} - ${m.ar}`,
                    category: m.category
                })),
                source: 'local_icd11_database'
            })
        }

        return NextResponse.json({
            codes: [],
            error: 'لم يتم العثور على كود ICD-11 مطابق. جرب استخدام المصطلحات الطبية المعتادة.',
            source: 'local_icd11_database'
        })

    } catch (error) {
        console.error('ICD-11 Lookup Error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
