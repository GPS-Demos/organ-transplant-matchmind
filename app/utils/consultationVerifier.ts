
import { DonorData } from '../types';
import { CONSULTATION_PREREQUISITES } from '../constants';

export type ConsultationStatus = 'red' | 'yellow' | 'green';

export interface ConsultationCheckResult {
  status: ConsultationStatus;
  metRequirements: Set<string>;
  missingRequirements: string[];
}

const hasValue = (value: any): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string' && value.trim() === '') return false;
    if (Array.isArray(value) && value.length === 0) return false;
    return true;
};

export const checkConsultationPrerequisites = (donorData: DonorData): ConsultationCheckResult => {
    if (!donorData) {
        return {
            status: 'red',
            metRequirements: new Set(),
            missingRequirements: CONSULTATION_PREREQUISITES.required.map(item => item.text),
        };
    }
    
    const metRequirements = new Set<string>();
    
    // History
    if (hasValue(donorData.history?.hpi) && hasValue(donorData.history?.pmh) && hasValue(donorData.history?.sh)) {
        metRequirements.add('history');
    }
    
    // Smoking History
    // FIX: Safely access social history with optional chaining to prevent crash if `donorData.history` is undefined.
    const socialHistory = donorData.history?.sh;
    if (hasValue(socialHistory) && socialHistory?.toLowerCase().match(/smoke|cigarette|copd|asthma|lung disease/)) {
        metRequirements.add('smokingHistory');
    }

    // Basic Labs
    const latestRenal = donorData.variables?.renalPanel?.[donorData.variables.renalPanel.length - 1];
    // The check now requires Creatinine and at least one of BUN or Sodium.
    if (latestRenal && hasValue(latestRenal.creatinine) && (hasValue(latestRenal.bun) || hasValue(latestRenal.na))) {
        metRequirements.add('basicLabs');
    }
    
    // Blood Gases
    if (hasValue(donorData.variables?.arterialBloodGases)) {
        metRequirements.add('bloodGases');
    }

    // Vent Settings
    if (hasValue(donorData.variables?.ventilatorSettings)) {
        metRequirements.add('ventSettings');
    }
    
    // Vital Signs
    if (hasValue(donorData.variables?.vitalSigns)) {
        metRequirements.add('vitalSigns');
    }

    // CXR within 24 hours (bounded between 24h ago and current time + 1 min clock skew)
    const now = new Date();
    const nowMs = now.getTime();
    const twentyFourHoursAgo = nowMs - (24 * 60 * 60 * 1000);
    const hasRecentCxr = donorData.lung?.imagingAnalysis?.some(img => {
        if (!img?.study || typeof img.study !== 'string' || !img.dateTime) return false;
        const imgTime = new Date(img.dateTime).getTime();
        return (
            img.study.toLowerCase().includes('chest x-ray') && 
            !isNaN(imgTime) &&
            imgTime >= twentyFourHoursAgo &&
            imgTime <= nowMs + (60 * 1000)
        );
    });
    if (hasRecentCxr) {
        metRequirements.add('cxr');
    }

    // Optional: CT Report
    if (donorData.lung?.imagingAnalysis?.some(img => img.study?.toLowerCase().includes('ct'))) {
        metRequirements.add('ctReport');
    }

    // Optional: Cardiac Echo
    if (hasValue(donorData.variables?.hemodynamics) && donorData.variables.hemodynamics.some(h => hasValue(h.lvef))) {
        metRequirements.add('cardiacEcho');
    }

    const requiredItems = CONSULTATION_PREREQUISITES.required;
    const metRequiredCount = requiredItems.filter(item => metRequirements.has(item.id)).length;
    
    let status: ConsultationStatus;
    if (metRequiredCount === requiredItems.length) {
        status = 'green';
    } else if (metRequiredCount >= Math.ceil(requiredItems.length / 2)) {
        status = 'yellow';
    } else {
        status = 'red';
    }
    
    const missingRequirements = requiredItems
        .filter(item => !metRequirements.has(item.id))
        .map(item => item.text);

    return { status, metRequirements, missingRequirements };
};
