import { DonorData } from '../types';

/**
 * Checks if a value is present and not empty.
 * Handles null, undefined, empty strings, and empty arrays.
 * @param value The value to check.
 * @returns True if the value is considered to have a value, false otherwise.
 */
const hasValue = (value: any): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string' && value.trim() === '') return false;
    if (Array.isArray(value) && value.length === 0) return false;
    return true;
};

/**
 * Verifies checklist items against the provided donor data.
 * @param donorData The complete donor data object.
 * @returns A Set of checklist item IDs that are confirmed by the data.
 */
export const verifyChecklist = (donorData: DonorData): Set<string> => {
    const checked = new Set<string>();
    const { summary, history, management, variables, lung } = donorData;

    // --- Tier 1: Donor Demographics & Circumstances ---
    if (hasValue(summary.donorId)) checked.add('t1-i1');
    if (hasValue(summary.bloodType)) checked.add('t1-i4');
    if (hasValue(summary.age)) checked.add('t1-i8');
    if (hasValue(summary.sex)) checked.add('t1-i9');
    if (hasValue(summary.height)) checked.add('t1-i10');
    if (hasValue(summary.weight)) checked.add('t1-i11');
    if (hasValue(summary.race)) checked.add('t1-i12');
    if (hasValue(summary.causeOfDeath)) {
        checked.add('t1-i14');
        checked.add('t1-i15');
    }
    if (hasValue(summary.mechanismOfInjury)) checked.add('t1-i16');
    if (hasValue(summary.circumstanceOfDeath)) checked.add('t1-i17');
    if (hasValue(summary.dateOfAdmission)) checked.add('t1-i18');
    if (hasValue(summary.pronouncementOfDeath)) checked.add('t1-i19');
    if (hasValue(history?.hpi)) checked.add('t1-i20');
    if (hasValue(history?.pmh) || hasValue(history?.sh)) checked.add('t1-i21');
    if (hasValue(management?.executiveSummary)) checked.add('t1-i22');

    // --- Tier 2: Medical History ---
    // FIX: Add optional chaining (`?.`) to safely call .toLowerCase()
    if (history && hasValue(history.pmh)) {
        const pmh = history.pmh?.toLowerCase();
        if (pmh?.includes('cancer')) checked.add('t2-i1');
        if (pmh?.includes('hypertension')) checked.add('t2-i2');
        if (pmh?.includes('diabetes')) checked.add('t2-i4');
        if (pmh?.includes('coronary artery disease')) checked.add('t2-i5');
        if (pmh?.includes('myocardial infarction')) checked.add('t2-i9');
    }
    if (history && hasValue(history.sh)) {
        const sh = history.sh?.toLowerCase();
        if (sh?.match(/cigarette|smokes/)) checked.add('t2-i3');
        if (sh?.includes('alcohol')) checked.add('t2-i7');
        if (sh?.match(/iv drug|ivdu/)) checked.add('t2-i8');
    }
    
    // --- Tier 3: Clinical Assessment ---
    if (hasValue(variables?.hemodynamics) && hasValue(variables.hemodynamics[0]?.lvef)) checked.add('t3-i7');
    if (hasValue(variables?.vitalSigns)) {
        // Check for existence of any vital signs data
        checked.add('t3-i9');
        checked.add('t3-i10');
        checked.add('t3-i11');
        checked.add('t3-i12');
        checked.add('t3-i13');
        checked.add('t3-i14');
    }
    if (hasValue(variables?.urineOutput?.last24Hours?.rate)) {
         checked.add('t3-i15');
         checked.add('t3-i16');
    }

    // --- Tier 4: CBC Labs ---
    if (hasValue(variables?.cbc)) {
        checked.add('t4-i1'); // DateTime
        checked.add('t4-i2'); // WBC
        checked.add('t4-i4'); // Hgb
        checked.add('t4-i5'); // Hct
        checked.add('t4-i6'); // Plt
    }

    // --- Tier 5: Metabolic & Coagulation Labs ---
    if (hasValue(variables?.renalPanel) || hasValue(variables?.liverPanel)) {
        checked.add('t5-i1'); // DateTime
    }
    if (hasValue(variables?.renalPanel)) {
        checked.add('t5-i2'); // Sodium
        checked.add('t5-i4'); // BUN
        checked.add('t5-i5'); // Creatinine
        checked.add('t5-i8'); // Potassium
    }
    if (hasValue(variables?.liverPanel)) {
         checked.add('t5-i9');  // Total Bili
         checked.add('t5-i11'); // AST
         checked.add('t5-i12'); // ALT
         checked.add('t5-i16'); // Lipase
    }

    // --- Tier 6: Serology / Infectious Disease ---
    if (hasValue(variables?.microbiology)) {
        // FIX: Safely map over microbiology array, handling potential null items or missing 'test' properties.
        const tests = variables.microbiology.filter(Boolean).map(m => m.test?.toLowerCase() || '');
        if (tests.some(t => t.includes('hbc'))) checked.add('t6-i1');
        if (tests.some(t => t.includes('hcv'))) checked.add('t6-i2');
        if (tests.some(t => t.includes('hiv'))) checked.add('t6-i3');
        if (tests.some(t => t.includes('htlv'))) checked.add('t6-i4');
        if (tests.some(t => t.includes('ebv'))) {
            checked.add('t6-i5');
            checked.add('t6-i6');
        }
        if (tests.some(t => t.includes('hbsag'))) checked.add('t6-i7');
        if (tests.some(t => t.includes('cmv'))) checked.add('t6-i8');
        if (tests.some(t => t.includes('toxo'))) checked.add('t6-i9');
        if (tests.some(t => t.includes('syphilis') || t.includes('rpr'))) checked.add('t6-i10');
        if (tests.some(t => t.includes('hbv nat'))) checked.add('t6-i11');
        if (tests.some(t => t.includes('hcv nat'))) checked.add('t6-i12');
        if (tests.some(t => t.includes('hiv nat'))) checked.add('t6-i13');
    }

    // --- Tier 8: Ventilator & ABG ---
    if (hasValue(variables?.arterialBloodGases)) {
        checked.add('t8-i1'); // DateTime
        checked.add('t8-i2'); // pH
        checked.add('t8-i3'); // PaO2
        checked.add('t8-i4'); // PCO2
    }
    if (hasValue(variables?.ventilatorSettings)) {
        checked.add('t8-i7'); // Mode
        checked.add('t8-i8'); // FiO2
        checked.add('t8-i9'); // Resp Rate
        checked.add('t8-i10'); // Tidal Volume
        checked.add('t8-i11'); // PEEP
    }

    // --- Tier 9: Imaging ---
    // FIX: Safely check for imaging analysis, handling potential null items or missing 'study' properties.
    if (hasValue(lung?.imagingAnalysis) && lung?.imagingAnalysis?.filter(Boolean).some(img => img.study?.toLowerCase().includes('ct'))) {
        checked.add('t9-i1'); // CT scan
    }
    if (hasValue(variables?.hemodynamics)) {
        checked.add('t9-i2'); // Cardiac Echo
    }

    return checked;
};
