// FIX: Removed circular import from './types'. The types are now correctly imported from the fixed types.ts file.
import { ChecklistTier, Recipient, DonorData } from './types';

// Mock data for the OPO Coordinator checklist
export const COORDINATOR_CHECKLIST_DATA: ChecklistTier[] = [
    {
        title: 'Tier 1: Donor Demographics & Circumstances',
        description: 'Initial information required for all donors.',
        items: [
            { id: 't1-i1', text: 'Donor ID' },
            { id: 't1-i2', text: 'Referral Number', required: false },
            { id: 't1-i3', text: 'Match ID / UNOS ID' },
            { id: 't1-i4', text: 'Blood Type (ABO)' },
            { id: 't1-i5', text: 'Next of Kin Contacted', required: false },
            { id: 't1-i6', text: 'Consent Obtained', required: false },
            { id: 't1-i7', text: 'DCD vs Brain Death' },
            { id: 't1-i8', text: 'Age' },
            { id: 't1-i9', text: 'Sex' },
            { id: 't1-i10', text: 'Height' },
            { id: 't1-i11', text: 'Weight' },
            { id: 't1-i12', text: 'Race / Ethnicity' },
            { id: 't1-i13', text: 'KDPI Score' },
            { id: 't1-i14', text: 'Cause of Death' },
            { id: 't1-i15', text: 'Primary Diagnosis' },
            { id: 't1-i16', text: 'Mechanism of Injury' },
            { id: 't1-i17', text: 'Circumstance of Death' },
            { id: 't1-i18', text: 'Date/Time of Admission' },
            { id: 't1-i19', text: 'Date/Time of Brain Death' },
            { id: 't1-i20', text: 'History of Present Illness (HPI)' },
            { id: 't1-i21', text: 'PMH / SH Summary' },
            { id: 't1-i22', text: 'Initial Management Summary' },
        ],
    },
    {
        title: 'Tier 2: Medical History',
        description: 'Detailed past medical and social history.',
        items: [
            { id: 't2-i1', text: 'History of Cancer' },
            { id: 't2-i2', text: 'History of Hypertension' },
            { id: 't2-i3', text: 'Smoking History' },
            { id: 't2-i4', text: 'History of Diabetes' },
            { id: 't2-i5', text: 'History of CAD' },
            { id: 't2-i6', text: 'History of CVA/Stroke', required: false },
            { id: 't2-i7', text: 'History of Alcohol Use' },
            { id: 't2-i8', text: 'History of IV Drug Use' },
            { id: 't2-i9', text: 'History of MI', required: false },
        ],
    },
    {
        title: 'Tier 3: Clinical Assessment',
        description: 'Physical exam and hemodynamic data.',
        items: [
            { id: 't3-i1', text: 'Physical Exam', required: false },
            { id: 't3-i2', text: 'EKG / ECG', required: false },
            { id: 't3-i3', text: 'Chest X-Ray (Initial)' },
            { id: 't3-i4', text: 'Chest X-Ray (24h)', required: false },
            { id: 't3-i5', text: 'Bronchoscopy' },
            { id: 't3-i6', text: 'CT Scan', required: false },
            { id: 't3-i7', text: 'Cardiac Echo' },
            { id: 't3-i8', text: 'Vasopressor Use' },
            { id: 't3-i9', text: 'Blood Pressure' },
            { id: 't3-i10', text: 'Heart Rate' },
            { id: 't3-i11', text: 'Temperature' },
            { id: 't3-i12', text: 'MAP' },
            { id: 't3-i13', text: 'CVP', required: false },
            { id: 't3-i14', text: 'PA Pressures', required: false },
            { id: 't3-i15', text: 'Urine Output (Last Hour)' },
            { id: 't3-i16', text: 'Urine Output (24h Total)' },
        ],
    },
    {
        title: 'Tier 4: CBC Labs',
        description: 'Complete Blood Count results.',
        items: [
            { id: 't4-i1', text: 'Date/Time' },
            { id: 't4-i2', text: 'WBC' },
            { id: 't4-i3', text: 'RBC', required: false },
            { id: 't4-i4', text: 'Hgb' },
            { id: 't4-i5', text: 'Hct' },
            { id: 't4-i6', text: 'Plt' },
        ],
    },
    {
        title: 'Tier 5: Metabolic & Coagulation Labs',
        description: 'Chemistry, renal, liver, and coagulation panels.',
        items: [
            { id: 't5-i1', text: 'Date/Time' },
            { id: 't5-i2', text: 'Sodium (Na)' },
            { id: 't5-i3', text: 'Chloride (Cl)', required: false },
            { id: 't5-i4', text: 'BUN' },
            { id: 't5-i5', text: 'Creatinine (Cr)' },
            { id: 't5-i6', text: 'Glucose', required: false },
            { id: 't5-i7', text: 'CO2', required: false },
            { id: 't5-i8', text: 'Potassium (K)' },
            { id: 't5-i9', text: 'Total Bilirubin' },
            { id: 't5-i10', text: 'Direct Bilirubin', required: false },
            { id: 't5-i11', text: 'AST' },
            { id: 't5-i12', text: 'ALT' },
            { id: 't5-i13', text: 'Alk Phos', required: false },
            { id: 't5-i15', text: 'Albumin', required: false },
            { id: 't5-i16', text: 'Lipase' },
            { id: 't5-i17', text: 'PT/INR', required: false },
            { id: 't5-i18', text: 'PTT', required: false },
        ],
    },
    {
        title: 'Tier 6: Serology / Infectious Disease',
        description: 'Viral markers and other infectious disease screening.',
        items: [
            { id: 't6-i1', text: 'Hepatitis B Core Ab' },
            { id: 't6-i2', text: 'Hepatitis C Ab' },
            { id: 't6-i3', text: 'HIV I/II' },
            { id: 't6-i4', text: 'HTLV I/II', required: false },
            { id: 't6-i5', text: 'EBV IgG' },
            { id: 't6-i6', text: 'EBV IgM' },
            { id: 't6-i7', text: 'Hepatitis B Surface Ag' },
            { id: 't6-i8', text: 'CMV' },
            { id: 't6-i9', text: 'Toxoplasma' },
            { id: 't6-i10', text: 'Syphilis (RPR)' },
            { id: 't6-i11', text: 'HBV NAT' },
            { id: 't6-i12', text: 'HCV NAT' },
            { id: 't6-i13', text: 'HIV NAT' },
        ],
    },
    {
        title: 'Tier 7: Cultures',
        description: 'Microbiology cultures.',
        items: [
            { id: 't7-i1', text: 'Blood Culture', required: false },
            { id: 't7-i2', text: 'Sputum Culture', required: false },
            { id: 't7-i3', text: 'Urine Culture', required: false },
        ],
    },
    {
        title: 'Tier 8: Ventilator & ABG',
        description: 'Respiratory support parameters and arterial blood gas results.',
        items: [
            { id: 't8-i1', text: 'Date/Time' },
            { id: 't8-i2', text: 'pH' },
            { id: 't8-i3', text: 'PaO2' },
            { id: 't8-i4', text: 'PCO2' },
            { id: 't8-i5', text: 'HCO3', required: false },
            { id: 't8-i6', text: 'Base Excess', required: false },
            { id: 't8-i7', text: 'Vent Mode' },
            { id: 't8-i8', text: 'FiO2' },
            { id: 't8-i9', text: 'Resp. Rate' },
            { id: 't8-i10', text: 'Tidal Volume' },
            { id: 't8-i11', text: 'PEEP' },
        ],
    },
     {
        title: 'Tier 9: Imaging',
        description: 'Radiology reports and findings.',
        items: [
            { id: 't9-i1', text: 'CT Scan Report' },
            { id: 't9-i2', text: 'Cardiac Echo Report' },
        ],
    },
];

export const CONSULTATION_PREREQUISITES = {
    required: [
        { id: 'history', text: 'HPI, PMH, & SH' },
        { id: 'smokingHistory', text: 'Smoking History' },
        { id: 'basicLabs', text: 'Basic Labs (BUN, Cr, Na)' },
        { id: 'bloodGases', text: 'Blood Gases' },
        { id: 'ventSettings', text: 'Ventilator Settings' },
        { id: 'vitalSigns', text: 'Vital Signs' },
        { id: 'cxr', text: 'CXR (within 24h)' },
    ],
    optional: [
        { id: 'ctReport', text: 'CT Report' },
        { id: 'cardiacEcho', text: 'Cardiac Echo' },
    ],
};

// Mock recipient data for the transplant center
export const TRANSPLANT_CENTER_RECIPIENTS: Recipient[] = [
  { id: 'R001', name: 'James Anderson', age: 58, sex: 'M', bloodType: 'A+', height: 175, weight: 82, ptlc: 5.1, hasHlaData: true, hasSabData: true },
  { id: 'R002', name: 'Maria Garcia', age: 62, sex: 'F', bloodType: 'O-', height: 160, weight: 65, ptlc: 4.2, hasHlaData: true, hasSabData: true },
  { id: 'R003', name: 'David Smith', age: 49, sex: 'M', bloodType: 'B+', height: 180, weight: 95, ptlc: 5.8, hasHlaData: true, hasSabData: false },
  { id: 'R004', name: 'Linda Johnson', age: 65, sex: 'F', bloodType: 'A-', height: 168, weight: 72, ptlc: 4.7, hasHlaData: true, hasSabData: true },
  { id: 'R005', name: 'Robert Williams', age: 55, sex: 'M', bloodType: 'AB+', height: 178, weight: 88, ptlc: 5.5, hasHlaData: false, hasSabData: false },
  { id: 'R006', name: 'Patricia Brown', age: 60, sex: 'F', bloodType: 'O+', height: 163, weight: 68, ptlc: 4.4, hasHlaData: true, hasSabData: true },
  { id: 'R007', name: 'Michael Jones', age: 52, sex: 'M', bloodType: 'B-', height: 182, weight: 90, ptlc: 5.6, hasHlaData: true, hasSabData: true },
  { id: 'R008', name: 'Jennifer Miller', age: 67, sex: 'F', bloodType: 'A+', height: 165, weight: 70, ptlc: 4.5, hasHlaData: true, hasSabData: true },
  { id: 'R009', name: 'William Davis', age: 59, sex: 'M', bloodType: 'O+', height: 177, weight: 85, ptlc: 5.3, hasHlaData: true, hasSabData: true },
  { id: 'R010', name: 'Elizabeth Wilson', age: 63, sex: 'F', bloodType: 'AB-', height: 170, weight: 75, ptlc: 4.9, hasHlaData: true, hasSabData: true },
  { id: 'R011', name: 'Richard Martinez', age: 50, sex: 'M', bloodType: 'A+', height: 173, weight: 80, ptlc: 5.0, hasHlaData: true, hasSabData: true },
  { id: 'R012', name: 'Susan Taylor', age: 68, sex: 'F', bloodType: 'O-', height: 158, weight: 63, ptlc: 4.0, hasHlaData: true, hasSabData: true },
];

// Mock UNOS match run order. In a real system, this would be fetched from an API.
export const UNOS_MATCH_RUN_ORDER: string[] = [
    'R001', 'R002', 'R003', 'R004', 'R005', 'R006', 'R007', 'R008', 'R009', 'R010', 'R011', 'R012'
];

export const DONOR_DATA_TEMPLATE: DonorData = {
    "summary": {
        "donorId": "",
        "age": 0,
        "sex": "",
        "bloodType": "",
        "kdpi": "",
        "dateOfAdmission": "",
        "pronouncementOfDeath": "",
        "orDate": "",
        "height": "",
        "weight": "",
        "bmi": "",
        "idealBodyWeight": "",
        "causeOfDeath": "",
        "mechanismOfInjury": "",
        "matchId": "",
        "dcdVsBrainDeath": "",
        "race": "",
        "totalDaysOnVent": 0,
        "circumstanceOfDeath": ""
    },
    "history": {
        "hpi": "",
        "pmh": "",
        "sh": ""
    },
    "management": {
        "executiveSummary": "",
        "alert": null,
        "recommendedOrders": []
    },
    "variables": {
        "vitalSigns": [],
        "arterialBloodGases": [],
        "ventilatorSettings": [],
        "bronchoscopy": { "findings": "", "impression": "" },
        "hemodynamics": [],
        "vasopressors": [],
        "urineOutput": { "last24Hours": { "rate": "", "total": "", "netFluid": "", "serumCreatinine": "" } },
        "microbiology": [],
        "cbc": [],
        "renalPanel": [],
        "liverPanel": []
    },
    "lung": {
        "overview": {
            "saltSummary": { "classification": "", "details": "" },
            "geminiSummary": { "classification": "", "details": "" }
        },
        "findings": {
            "summary": "",
            "table": [],
            "lobeSummary": { "right": "", "left": "" }
        },
        "imagingAnalysis": [],
        "saltAssessment": []
    },
    "heart": {
        "overview": {
            "matchMindSummary": "",
            "geminiSummary": { "classification": "", "details": "" }
        },
// FIX: Changed riskAlgorithm from an array to an object to match the RiskAlgorithmFindings type.
        "riskAlgorithm": {
            "totalScore": "",
            "classification": "",
            "categories": []
        }
    },
    "kidney": {
        "overview": {
            "matchMindSummary": "",
            "geminiSummary": { "classification": "", "details": "" }
        },
// FIX: Changed riskAlgorithm from an array to an object to match the RiskAlgorithmFindings type.
        "riskAlgorithm": {
            "totalScore": "",
            "classification": "",
            "categories": []
        }
    },
    "liver": {
        "overview": {
            "liverDonationOverview": "",
            "geminiSummary": { "classification": "", "details": "" }
        },
// FIX: Changed riskAlgorithm from an array to an object to match the LiverRiskAlgorithmFindings type.
        "riskAlgorithm": {
            "totalStaticScore": 0,
            "staticClassification": "",
            "categories": []
        },
        "dynamicViability": [],
        "classification": ""
    },
    "hla": {
        "classI": [],
        "classII": []
    }
}
