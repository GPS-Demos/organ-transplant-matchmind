// All type definitions for the application.

export type UserRole = 'admin' | 'opo' | 'transplant_center' | 'consulting_doctor';
export type Persona = UserRole | 'ai_tools';

export type StatusColor = 'green' | 'yellow' | 'red' | 'none';

export interface UploadedFile {
    id: string;
    file: File;
    status: 'pending' | 'processing' | 'success' | 'error' | 'manual-review';
    progress: number;
    displayName?: string;
    description?: string;
    mediaType?: string;
    defaultDateTime?: Date;
    processedPages?: number;
    totalPages?: number;
    error?: string;
}

export interface Recipient {
    id: string;
    name: string;
    age: number;
    sex: string;
    bloodType: string;
    height: number;
    weight: number;
    ptlc: number;
    hasHlaData: boolean;
    hasSabData: boolean;
}

export interface ActiveConsult {
    donorId: string;
}

export interface Comment {
    id: string;
    author: Persona;
    message: string;
    timestamp: string;
    recipients: string[];
}

export interface AppNotification {
    id: string;
    message: string;
    author: Persona;
}

export interface ChecklistItem {
    id: string;
    text: string;
    required?: boolean;
}

export interface ChecklistTier {
    title: string;
    description: string;
    items: ChecklistItem[];
}

export interface HlaAllele {
    locus: string;
    allele1: string;
    allele2: string;
}

// Sub-types for DonorData
export interface VitalSign {
    dateTime: string;
    bp?: string;
    map?: string;
    hr?: string;
    temp?: string;
    uo?: string;
}

export interface ArterialBloodGas {
    dateTime: string;
    ph?: string;
    paco2?: string;
    pao2?: string;
    fio2?: string;
    pfr?: string;
    peep?: string;
}

export interface VentilatorSetting {
    dateTime: string;
    mode?: string;
    fio2?: string;
    peep?: string;
    tidalVolume?: string;
    respRate?: string;
}

export interface Hemodynamic {
    dateTime: string;
    lvef?: string;
    lvSizeFunction?: string;
    rvSizeFunction?: string;
    pulmonaryArteryPressure?: string;
    otherFindings?: string;
}

export interface Vasopressor {
    medication: string;
    beginDateTime: string;
    endDateTime: string;
    doseUnits: string;
    duration: string;
}

export interface Microbiology {
    dateTime: string;
    sourceType: string;
    test: string;
    result: string;
}

export interface Cbc {
    dateTime: string;
    wbc?: string;
    hgb?: string;
    hct?: string;
    plt?: string;
}

export interface RenalPanel {
    dateTime: string;
    na?: string;
    k?: string;
    bun?: string;
    creatinine?: string;
}

export interface LiverPanel {
    dateTime: string;
    ast?: string;
    alt?: string;
    totalBili?: string;
    lipase?: string;
}

export interface ImagingAnalysis {
    study: string;
    dateTime: string;
    radiologistReport: string;
    aiVisionInterpretation: string;
    conclusion: string;
}

export interface RiskAlgorithmFinding {
    variableName: string;
    description: string;
    variableColor: StatusColor | string;
}

export interface RiskAlgorithmCategory {
    categoryName: string;
    categoryScore: string;
    categoryColor: StatusColor | string;
    variables: RiskAlgorithmFinding[];
}

export interface RiskAlgorithmFindings {
    totalScore: string | number;
    classification: string;
    categories: RiskAlgorithmCategory[];
}

export interface LiverRiskAlgorithmFindings {
    totalStaticScore: number;
    staticClassification: string;
    categories: {
        categoryName: string;
        categoryScore: string;
        categoryColor: StatusColor | string;
        variables: {
            variableName: string;
            description: string;
            variableColor: StatusColor | string;
        }[];
    }[];
}


export interface ManagementOrder {
    priority: number;
    title: string;
    recommendationParagraph?: string;
    ventilatorOptionsTable?: {
        headers: string[];
        rows: { [key: string]: string }[];
    };
    followUp?: string;
}

export interface DonorData {
    summary: {
        donorId: string;
        age: number;
        sex: string;
        bloodType: string;
        kdpi: string;
        dateOfAdmission: string;
        pronouncementOfDeath: string;
        orDate: string;
        height: string;
        weight: string;
        bmi: string;
        idealBodyWeight: string;
        causeOfDeath: string;
        mechanismOfInjury: string;
        matchId: string;
        dcdVsBrainDeath: string;
        race: string;
        totalDaysOnVent: number;
        circumstanceOfDeath: string;
        generatedTimestamp?: string;
        submittedToDonorNetTimestamp?: string;
    };
    history: {
        hpi: string;
        pmh: string;
        sh: string;
    };
    management: {
        executiveSummary: string;
        alert: string | null;
        recommendedOrders: ManagementOrder[];
    };
    variables: {
        vitalSigns: VitalSign[];
        arterialBloodGases: ArterialBloodGas[];
        ventilatorSettings: VentilatorSetting[];
        bronchoscopy: { findings: string; impression: string; };
        hemodynamics: Hemodynamic[];
        vasopressors: Vasopressor[];
        urineOutput: { last24Hours: { rate: string; total: string; netFluid: string; serumCreatinine: string; }; };
        microbiology: Microbiology[];
        cbc: Cbc[];
        renalPanel: RenalPanel[];
        liverPanel: LiverPanel[];
    };
    lung: {
        overview: {
            saltSummary: { classification: string; details: string; };
            geminiSummary: { classification: string; details: string; };
        };
        findings: {
            summary: string;
            table: any[];
            lobeSummary: { right: string; left: string; };
        };
        imagingAnalysis: ImagingAnalysis[];
        saltAssessment: any[];
    };
    heart: {
        overview: {
            matchMindSummary: string;
            geminiSummary: { classification: string; details: string; };
        };
        riskAlgorithm: RiskAlgorithmFindings;
    };
    kidney: {
        overview: {
            matchMindSummary: string;
            geminiSummary: { classification: string; details: string; };
        };
        riskAlgorithm: RiskAlgorithmFindings;
    };
    liver: {
        overview: {
            liverDonationOverview: string;
            geminiSummary: { classification: string; details: string; };
        };
        riskAlgorithm: LiverRiskAlgorithmFindings;
        dynamicViability: any[];
        classification: string;
    };
    hla: {
        classI: HlaAllele[];
        classII: HlaAllele[];
    };
}

// For Match reports
export interface ImmunologyData {
    executiveSummary: { main: string; risk: string; recommendation: string; };
    hlaComparison: { typing: any[]; notes: string[]; };
    vxmAnalysis: { primaryAnalysis: any[]; mfiSummation: any[]; predictedOutcome: any[]; interpretation: string; };
    dsaTiterAnalysis: { titers: any[]; interpretation: string; };
    epletMismatchAnalysis: { intro: string; locusLoads: any[]; riskStratification: { reference: any[]; calculated: any[]; }; narrative: string; };
}

export interface SizingData {
    caseSummary: any[];
    sizingAnalysis: { strategy: string; metrics: any[]; };
    finalResults: { scores: any[]; interpretation: string; };
}

export interface MatchResult {
    recipient: Recipient;
    immunology: ImmunologyData;
    sizing: SizingData;
}

export interface ActionReminder {
    id: string;
    title: string;
    message: string;
    urgency: 'info' | 'warning';
}

// Legacy types kept for backward compatibility
export type ReportType = 'management' | 'lung' | 'heart' | 'kidney' | 'liver';

// For backward compatibility with old DonorData structure
export interface RecommendedOrder {
    title: string;
    items?: string[];
    rationale?: string;
    options?: { title: string; settings: { label: string; value: string }[] }[];
    followUp?: string;
}

export interface Management {
    executiveSummary: string;
    alert: string | null;
    recommendedOrders: RecommendedOrder[];
}
