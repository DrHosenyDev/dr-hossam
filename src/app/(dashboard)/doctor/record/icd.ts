'use server'

// A basic mapping of common ophthalmic conditions to ICD-11 codes for demonstration.
// In a production app, this would connect to the WHO API or a vector database.
const ICD11_MAP: Record<string, string> = {
    'cataract': '9B10 (Cataract)',
    'senile cataract': '9B10.0 (Age-related cataract)',
    'glaucoma': '9C61 (Glaucoma)',
    'primary open angle glaucoma': '9C61.0 (Primary open angle glaucoma)',
    'myopia': '9D00.0 (Myopia)',
    'short sightedness': '9D00.0 (Myopia)',
    'hypermetropia': '9D00.1 (Hypermetropia)',
    'hyperopia': '9D00.1 (Hypermetropia)',
    'far sightedness': '9D00.1 (Hypermetropia)',
    'astigmatism': '9D00.2 (Astigmatism)',
    'presbyopia': '9D00.3 (Presbyopia)',
    'conjunctivitis': '9A60 (Conjunctivitis)',
    'dry eye': '9A90 (Dry eye disease)',
    'keratitis': '9A70 (Keratitis)',
    'diabetic retinopathy': '9B71 (Diabetic retinopathy)',
    'retinal detachment': '9B73 (Retinal detachment)',
    'macular degeneration': '9B75 (Macular degeneration)',
    'amd': '9B75 (Macular degeneration)',
    'chalazion': '9A21 (Chalazion)',
    'blepharitis': '9A06 (Blepharitis)',
    'pterygium': '9A61.0 (Pterygium)',
    'strabismus': '9C20 (Strabismus)',
    'amblyopia': '9C30 (Amblyopia)'
}

export async function lookupICD11(diagnosis: string) {
    if (!diagnosis) return null

    const lowerQuery = diagnosis.toLowerCase()

    // 1. Exact/Partial Match from Map
    for (const [key, code] of Object.entries(ICD11_MAP)) {
        if (lowerQuery.includes(key)) {
            return code
        }
    }

    // 2. Mock "Generator" response if unknown, to satisfy user "generation" request
    // In real app, this would be "Code not found"
    return null
}
