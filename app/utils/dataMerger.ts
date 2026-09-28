import { DonorData, VitalSign, ArterialBloodGas, VentilatorSetting, Cbc, RenalPanel, LiverPanel, Hemodynamic, ImagingAnalysis } from '../types';

// This interface defines the shape of the data extracted by the AI document parser.
// It's a partial representation of DonorData, containing only the fields the AI is expected to find.
export interface ExtractedData {
    dcdVsBrainDeath?: string;
    hpi?: string;
    pmh?: string;
    sh?: string;
    newVitals?: VitalSign[];
    newAbgs?: ArterialBloodGas[];
    newVentSettings?: VentilatorSetting[];
    newCbcLabs?: Cbc[];
    newRenalLabs?: RenalPanel[];
    newLiverLabs?: LiverPanel[];
    newHemodynamics?: Hemodynamic[];
    newImagingAnalysis?: ImagingAnalysis[];
}

/**
 * Merges new data extracted from a document into the existing donor data object.
 * It handles appending to arrays, avoiding duplicates, and sorting by date.
 * @param existingData The current, complete DonorData object.
 * @param extractedData The newly parsed data from a document.
 * @returns A new, updated DonorData object.
 */
export const mergeDonorData = (existingData: DonorData, extractedData: ExtractedData): DonorData => {
    // Create a deep copy to avoid mutating the original state directly.
    const newData = JSON.parse(JSON.stringify(existingData));

    // Helper to merge and sort time-series data arrays (like labs, vitals)
    const mergeAndSort = <T extends { dateTime: string }>(existing: T[] | undefined, added: T[] | undefined): T[] => {
        if (!added || added.length === 0) {
            return existing || [];
        }
        const combined = [...(existing || []), ...added];
        // Use a Map to ensure uniqueness based on dateTime, keeping the last entry for any duplicates.
        const unique = Array.from(new Map(combined.map(item => [item.dateTime, item])).values());
        // Sort the final array by date, ascending.
        return unique.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    };

    // Helper to append narrative text if new information is found.
    const appendText = (existing: string, added: string | undefined): string => {
        if (!added || typeof added !== 'string' || added.trim() === '') {
            return typeof existing === 'string' ? existing : '';
        }
        const currentText = typeof existing === 'string' ? existing : '';
        const trimmedAdded = added.trim();
        // Avoid duplicating content if the new text is already included.
        if (currentText.includes(trimmedAdded)) {
            return currentText;
        }
        return currentText ? `${currentText}\n\n[New Entry] ${trimmedAdded}` : trimmedAdded;
    };

    // Merge narrative history sections
    newData.history.hpi = appendText(newData.history.hpi, extractedData.hpi);
    newData.history.pmh = appendText(newData.history.pmh, extractedData.pmh);
    newData.history.sh = appendText(newData.history.sh, extractedData.sh);
    
    // Merge summary fields if they are not already set
    if (!newData.summary.dcdVsBrainDeath && extractedData.dcdVsBrainDeath) {
        newData.summary.dcdVsBrainDeath = extractedData.dcdVsBrainDeath;
    }

    // Merge time-series data from the 'variables' section
    newData.variables.vitalSigns = mergeAndSort(newData.variables.vitalSigns, extractedData.newVitals);
    newData.variables.arterialBloodGases = mergeAndSort(newData.variables.arterialBloodGases, extractedData.newAbgs);
    newData.variables.ventilatorSettings = mergeAndSort(newData.variables.ventilatorSettings, extractedData.newVentSettings);
    newData.variables.cbc = mergeAndSort(newData.variables.cbc, extractedData.newCbcLabs);
    newData.variables.renalPanel = mergeAndSort(newData.variables.renalPanel, extractedData.newRenalLabs);
    newData.variables.liverPanel = mergeAndSort(newData.variables.liverPanel, extractedData.newLiverLabs);
    newData.variables.hemodynamics = mergeAndSort(newData.variables.hemodynamics, extractedData.newHemodynamics);
    
    // Merge imaging analysis (part of lung data)
    newData.lung.imagingAnalysis = mergeAndSort(newData.lung.imagingAnalysis, extractedData.newImagingAnalysis);

    return newData;
};
