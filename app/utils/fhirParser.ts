

import { DonorData, VitalSign, Cbc, RenalPanel, LiverPanel } from '../types';
import { DONOR_DATA_TEMPLATE } from '../constants';

// A simplified FHIR resource type for our parser
interface FhirResource {
    resourceType: string;
    id?: string;
    [key: string]: any;
}

// A simplified FHIR bundle
interface FhirBundle {
    resourceType: 'Bundle';
    entry: { resource: FhirResource }[];
}

// LOINC codes to our internal keys mapping
// FIX: Changed `target` type from `keyof any` to `string` to resolve type errors with `Array.prototype.includes`.
const loincToObservationMap: { [key: string]: { target: string; unit?: string } } = {
    // Vitals
    '8480-6': { target: 'map' }, // Mean blood pressure
    '8462-4': { target: 'hr' }, // Heart rate
    '8310-5': { target: 'temp' }, // Body temperature

    // CBC
    '6690-2': { target: 'wbc' }, // Leukocytes
    '718-7': { target: 'hgb' }, // Hemoglobin
    '4544-3': { target: 'hct' }, // Hematocrit
    '777-3': { target: 'plt' }, // Platelets

    // Renal Panel
    '2947-0': { target: 'na' }, // Sodium
    '2823-3': { target: 'k' }, // Potassium
    '3094-0': { target: 'bun' }, // BUN
    '2160-0': { target: 'creatinine' }, // Creatinine

    // Liver Panel
    '1920-8': { target: 'ast' },
    '1742-6': { target: 'alt' },
    '1975-2': { target: 'totalBili' },
    '14804-9': { target: 'lipase' },
};

export const parseFhirPatientBundle = (bundle: FhirBundle, existingData: DonorData): DonorData => {
    // Deep copy to avoid side effects
    const newData = structuredClone(existingData);

    // Defensively ensure `variables` and its nested arrays exist before proceeding
    newData.variables = {
        ...structuredClone(DONOR_DATA_TEMPLATE.variables),
        ...(newData.variables || {})
    };

    const patientResource = bundle.entry.find(e => e.resource.resourceType === 'Patient')?.resource;
    if (patientResource) {
        if (patientResource.id) newData.summary.donorId = patientResource.id;
        if (typeof patientResource.gender === 'string' && patientResource.gender.length > 0) {
            newData.summary.sex = patientResource.gender.charAt(0).toUpperCase();
        }
        if (patientResource.birthDate) {
            const birthDate = new Date(patientResource.birthDate);
            const ageDifMs = Date.now() - birthDate.getTime();
            const ageDate = new Date(ageDifMs);
            newData.summary.age = Math.abs(ageDate.getUTCFullYear() - 1970);
        }
        // FHIR extensions often hold more detailed data like race
    }
    
    const conditions = bundle.entry.filter(e => e.resource.resourceType === 'Condition').map(e => e.resource);
    if (conditions.length > 0) {
        const pmh = conditions
            .map(c => c.code?.text || c.code?.coding?.[0]?.display)
            .filter(Boolean)
            .join(', ');
        newData.history.pmh = newData.history.pmh ? `${newData.history.pmh}; ${pmh}` : pmh;
    }

    const observations = bundle.entry.filter(e => e.resource.resourceType === 'Observation').map(e => e.resource);
    if (observations.length > 0) {
        const newVitals: { [key: string]: VitalSign } = Object.create(null);
        const newCbc: { [key: string]: Cbc } = Object.create(null);
        const newRenal: { [key: string]: RenalPanel } = Object.create(null);
        const newLiver: { [key: string]: LiverPanel } = Object.create(null);

        for (const obs of observations) {
            const code = obs.code?.coding?.[0]?.code;
            if (!code || !loincToObservationMap[code]) continue;

            const mapping = loincToObservationMap[code];
            const rawDateTime = typeof obs.effectiveDateTime === 'string' ? obs.effectiveDateTime : '';
            const dateTime = (rawDateTime && !['__proto__', 'constructor', 'prototype'].includes(rawDateTime)) ? rawDateTime : new Date().toISOString();
            const numVal = typeof obs.valueQuantity?.value === 'number' ? obs.valueQuantity.value : (obs.valueQuantity?.value ? parseFloat(obs.valueQuantity.value) : NaN);
            const value = !isNaN(numVal) ? numVal.toFixed(1) : 'N/A';
            
            // Group by date time
            if (['map', 'hr', 'temp'].includes(mapping.target)) {
                if (!newVitals[dateTime]) newVitals[dateTime] = { dateTime } as VitalSign;
                (newVitals[dateTime] as any)[mapping.target] = value;
            } else if (['wbc', 'hgb', 'hct', 'plt'].includes(mapping.target)) {
                if (!newCbc[dateTime]) newCbc[dateTime] = { dateTime } as Cbc;
                (newCbc[dateTime] as any)[mapping.target] = value;
            } else if (['na', 'k', 'bun', 'creatinine'].includes(mapping.target)) {
                 if (!newRenal[dateTime]) newRenal[dateTime] = { dateTime } as RenalPanel;
                (newRenal[dateTime] as any)[mapping.target] = value;
            } else if (['ast', 'alt', 'totalBili', 'lipase'].includes(mapping.target)) {
                 if (!newLiver[dateTime]) newLiver[dateTime] = { dateTime } as LiverPanel;
                (newLiver[dateTime] as any)[mapping.target] = value;
            }
        }
        
        // Merge and sort new labs/vitals with existing ones
        const mergeAndSort = <T extends { dateTime: string }>(existing: T[] | undefined, added: { [key: string]: T }): T[] => {
            const combined = [...(existing || []), ...Object.values(added)];
            const unique = Array.from(new Map(combined.map(item => [item.dateTime, item])).values());
            return unique.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
        };

        newData.variables.vitalSigns = mergeAndSort(newData.variables.vitalSigns, newVitals);
        newData.variables.cbc = mergeAndSort(newData.variables.cbc, newCbc);
        newData.variables.renalPanel = mergeAndSort(newData.variables.renalPanel, newRenal);
        newData.variables.liverPanel = mergeAndSort(newData.variables.liverPanel, newLiver);
    }
    
    return newData;
};
