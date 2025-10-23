import { DonorData, UploadedFile } from '../types';

// Mock file objects to simulate the state of the uploader for this case.
// In a real app, these would not be hardcoded.
export const UPLOADED_FILES_2025_22206: UploadedFile[] = [
    { id: 'file1', file: new File([''], 'ERIE COUNTY MEDICAL CENTER CORPORATION.pdf'), status: 'success', progress: 100, mediaType: 'Donor Summary, Labs, CT, CXR' },
    { id: 'file2', file: new File([''], 'UDRAI - DONOR > 12 YRS OLD.pdf'), status: 'success', progress: 100, mediaType: 'Patient Interview Notes' },
    { id: 'file3', file: new File([''], 'Hospital_CT_CTA Chest, Abdomen and Pelvis (2).pdf'), status: 'success', progress: 100, mediaType: 'CT, CXR' },
    { id: 'file4', file: new File([''], 'ERIE COUNTY MEDICAL CENTER DIVISION OF CARDIOLOGY.pdf'), status: 'success', progress: 100, mediaType: 'ECHO, Cardiac Assessment' },
    { id: 'file5', file: new File([''], 'Transthoracic Echocardiogram Study Report.pdf'), status: 'success', progress: 100, mediaType: 'ECHO' },
    { id: 'file6', file: new File([''], 'Transthoracic Echocardiogram Study Report (1).pdf'), status: 'success', progress: 100, mediaType: 'ECHO' },
    { id: 'file7', file: new File([''], 'Cardio Cath - Misc Study Report.pdf'), status: 'success', progress: 100, mediaType: 'ECHO, Cardiac' },
    { id: 'file8', file: new File([''], 'Image_1.jpeg'), status: 'success', progress: 100, mediaType: 'CT' },
    { id: 'file9', file: new File([''], 'Image_7.jpeg'), status: 'success', progress: 100, mediaType: 'Vital Signs' },
    { id: 'file10', file: new File([''], 'Image_9.jpeg'), status: 'success', progress: 100, mediaType: 'Ventilator Settings' },
    { id: 'file11', file: new File([''], 'Image_11.jpeg'), status: 'success', progress: 100, mediaType: 'Lab Results' },
    { id: 'file12', file: new File([''], 'Screenshot 2025-10-14 010215.png'), status: 'success', progress: 100, mediaType: 'CXR' },
];

export const DONOR_DATA_2025_22206: DonorData = {
    "summary": {
        "donorId": "2025-22206",
        "age": 39,
        "sex": "F",
        "bloodType": "O",
        "kdpi": "46%",
        "dateOfAdmission": "10/11/2025 / 04:48",
        "pronouncementOfDeath": "10/14/2025 / Not explicitly stated",
        "orDate": "Not Available",
        "height": "67 in (170.18 cm)",
        "weight": "263 lbs (119.3 kg)",
        "bmi": "41.19",
        "idealBodyWeight": "61.6 kg",
        "causeOfDeath": "Anoxic brain injury",
        "mechanismOfInjury": "Hanging",
        "matchId": "AMJL416",
        "dcdVsBrainDeath": "Brain Death",
        "race": "Not Reported",
        "totalDaysOnVent": 3,
        "circumstanceOfDeath": "Suicide Attempt"
    },
    "history": {
        "hpi": "The donor is a 39-year-old female with a past medical history of anxiety, depression, PTSD, ADD, hyperlipidemia, GERD, polysubstance abuse, and a history of pulmonary embolism, who was found hanging in her jail cell. Per documentation, she was hanging for approximately 6-10 minutes before being found pulseless. CPR was initiated, and Return of Spontaneous Circulation (ROSC) was achieved after an estimated downtime of 25 minutes. She was intubated and transferred to Erie County Medical Center (ECMC) on 10/11/2025 for a higher level of care. A CT scan of the head revealed a diffuse global ischemic-anoxic brain injury.",
        "pmh": "The donor's past medical history is significant for anxiety, depression, PTSD, ADD, hyperlipidemia, a history of pulmonary embolism, and GERD. The Uniform Donor Risk Assessment Interview (UDRAI) also notes a history of methadone for addiction, Adderall for ADHD, gabapentin for pain, clonidine for anxiety, and valacyclovir for herpes. She had hereditary migraines for the past 10 years and herpes in her eye. A tonsillectomy was performed 29 years ago.",
        "sh": "The social history indicates a history of polysubstance abuse, including heroin, fentanyl, cocaine, meth, and marijuana, with intravenous drug use. The last use of fentanyl was reported as 5 months prior to the event, and meth use was in 2024. She was a smoker for 8 years (1/2 pack per day) and drank alcohol (beer, vodka, whiskey) approximately once a month since she was 16."
    },
    "management": {
        "executiveSummary": "This 39-year-old brain-dead donor is hemodynamically stable and presents a valuable opportunity for multi-organ donation. The most immediate area for optimization is pulmonary management, where adjustments to the ventilator settings can improve lung recruitment and normalize gas exchange. Hemodynamic and renal functions are currently stable but require vigilant monitoring and adherence to protocols to prevent deterioration. The following recommendations are prioritized to address the most active clinical needs first.",
        "alert": null,
        "recommendedOrders": [
            {
                "title": "1. Pulmonary Management",
                "rationale": "The primary focus at this time should be on optimizing the donor's pulmonary status. The most recent P/F ratio is 302, which is good, but the chest imaging shows basilar atelectasis, and the pCO2 is mildly elevated at 46 mmHg. The current ventilator settings are using a low tidal volume and PEEP, which may be contributing to derecruitment. Our goal is to implement a lung-protective strategy that improves aeration of the lung bases and normalizes ventilation, which will increase the likelihood of successful lung transplantation. Below are two options to achieve this. Both aim to deliver a higher tidal volume (around 8 cc/kg of ideal body weight) and increase the PEEP to 8 cmH2O. Please select one of these strategies.",
                "options": [
                    {
                        "title": "Option 1: Volume Control (VC-AC)",
                        "settings": [
                            { "label": "Mode", "value": "VC-AC" },
                            { "label": "Tidal Volume", "value": "500 mL (~8.1 cc/kg IBW)" },
                            { "label": "Respiratory Rate", "value": "18 bpm" },
                            { "label": "PEEP", "value": "8 cmH₂O" },
                            { "label": "FiO2", "value": "Start at 40%, titrate to keep SpO2 > 92%" },
                            { "label": "Inspiratory Time / I:E Ratio", "value": "Set Inspiratory Time to 1.2 seconds" }
                        ]
                    },
                    {
                        "title": "Option 2: Pressure Control (PC-AC)",
                        "settings": [
                            { "label": "Mode", "value": "PC-AC" },
                            { "label": "Tidal Volume", "value": "Target ~500 mL by adjusting Inspiratory Pressure" },
                            { "label": "Respiratory Rate", "value": "18 bpm" },
                            { "label": "PEEP", "value": "8 cmH₂O" },
                            { "label": "FiO2", "value": "Start at 40%, titrate to keep SpO2 > 92%" },
                            { "label": "Inspiratory Time / I:E Ratio", "value": "Set I:E Ratio to 1:2" }
                        ]
                    }
                ],
                "followUp": "After implementing one of these changes, the desired outcome is to see a pCO2 between 35-40 mmHg, a P/F ratio remaining >300, and peak airway pressures below 30 cmH2O. Please send a picture of the new ventilator settings and obtain a repeat ABG in 1-2 hours for re-assessment."
            },
            { "title": "2. Hemodynamic Support", "items": ["The donor is currently hemodynamically stable with a MAP of 75 mmHg off all vasopressors, which is excellent. The primary goal here is maintenance. It is crucial to maintain a MAP consistently above 65 mmHg to ensure adequate perfusion to all organs, especially the kidneys and liver.", "Continue to manage fluid status with balanced crystalloids to a target CVP of 6-8 mmHg, being careful not to fluid overload, which could compromise the lungs.", "Regarding hormonal therapy, it is important to follow the specific OPO's internal protocols. The use of these therapies is not universally standardized due to limited evidence from large clinical trials. As a consideration, the protocol may include corticosteroids (e.g., Methylprednisolone 1000 mg IV).", "For refractory hypotension, T3 may be an option, but it's important to note a recent major clinical trial did not show a benefit in the number of hearts transplanted.", "An insulin infusion should be used to maintain tight glycemic control (80-150 mg/dL)."] },
            { "title": "3. Renal & Electrolyte Management", "items": ["The donor's renal function is stable, with a creatinine of 1.3 mg/dL and no evidence of significant acute kidney injury. The main focus is continued monitoring and proactive management of potential complications of brain death.", "The most recent sodium is 149 mEq/L, which is slightly elevated. It is critical to monitor serum sodium every 4-6 hours.", "If the sodium level rises above 155 mEq/L, particularly with high urine output (>4 mL/kg/hr), this would be concerning for Diabetes Insipidus (DI), a common complication. If DI develops, the standard treatment is Desmopressin (DDAVP).", "Please continue to avoid all nephrotoxic medications."] },
            { "title": "4. Antibiotic Management", "items": ["To minimize the risk of infection transmission and treat any potential brewing ventilator-associated pneumonia, it is recommended to continue the current regimen of broad-spectrum antibiotics (Vancomycin and Zosyn). This coverage is standard practice in donor management, and we will await culture results to see if therapy can be narrowed."] }
        ]
    },
    "variables": {
        "vitalSigns": [
            { "dateTime": "2025-10-14T05:27:00Z", "bp": "114/57", "map": "75", "hr": "101", "temp": "98.4°F / 36.9°C", "uo": "Not Reported" },
            { "dateTime": "2025-10-14T03:43:00Z", "bp": "123/59", "map": "79", "hr": "105", "temp": "98.1°F / 36.7°C", "uo": "Not Reported" }
        ],
        "arterialBloodGases": [
            { "dateTime": "2025-10-14T01:16:00Z", "ph": "7.31 L", "paco2": "46 H", "pao2": "302 H", "fio2": "1.00", "pfr": "302.0", "peep": "5.0" },
            { "dateTime": "2025-10-13T21:34:00Z", "ph": "7.26 L", "paco2": "48 H", "pao2": "250 H", "fio2": "1.00", "pfr": "250.0", "peep": "5.0" },
            { "dateTime": "2025-10-13T03:27:00Z", "ph": "7.52 H", "paco2": "27 L", "pao2": "136", "fio2": "0.40", "pfr": "340.0", "peep": "5.0" }
        ],
        "ventilatorSettings": [
            { "dateTime": "2025-10-14T03:03:00Z", "mode": "VC-AC", "fio2": "30", "peep": "5.1", "tidalVolume": "400", "respRate": "20" },
            { "dateTime": "2025-10-14T01:45:00Z", "mode": "VC-AC", "fio2": "100", "peep": "5.2", "tidalVolume": "416", "respRate": "16" }
        ],
        "bronchoscopy": { "findings": "Not Reported", "impression": "Not Reported" },
        "hemodynamics": [
            { "dateTime": "2025-10-13T00:00:00Z", "lvef": "60-65%", "lvSizeFunction": "Normal size, normal global wall motion", "rvSizeFunction": "Normal size and function", "pulmonaryArteryPressure": "Not Assessed", "otherFindings": "LVEF has increased significantly from prior study." },
            { "dateTime": "2025-10-13T00:00:00Z", "lvef": ">55%", "lvSizeFunction": "Preserved wall motion", "rvSizeFunction": "Normal", "pulmonaryArteryPressure": "25/6 (Mean 12)", "otherFindings": "Normal hemodynamics at rest via cardiac catheterization." },
            { "dateTime": "2025-10-11T00:00:00Z", "lvef": "30-35%", "lvSizeFunction": "Normal size, global hypokinesis", "rvSizeFunction": "Normal size, reduced function", "pulmonaryArteryPressure": "23 (RVSP)", "otherFindings": "Grade I (impaired) diastolic dysfunction." }
        ],
        "vasopressors": [{ "medication": "Norepinephrine", "beginDateTime": "Not specified", "endDateTime": "Not specified", "doseUnits": "Started, weaned off shortly after admission", "duration": "Brief" }],
        "urineOutput": { "last24Hours": { "rate": "Not explicitly documented", "total": "Not explicitly documented", "netFluid": "Not Reported", "serumCreatinine": "1.3" } },
        "microbiology": [
            { "dateTime": "2025-10-11T00:00:00Z", "sourceType": "Blood", "test": "Culture", "result": "Ordered, pending" },
            { "dateTime": "2025-10-11T00:00:00Z", "sourceType": "Tracheal Aspirate", "test": "Culture", "result": "Ordered, pending" },
            { "dateTime": "2025-10-11T00:00:00Z", "sourceType": "Urine", "test": "Culture", "result": "Ordered, pending" }
        ],
        "cbc": [
            { "dateTime": "2025-10-14T03:35:00Z", "wbc": "9.0", "hgb": "9.7 L", "hct": "30.8 L", "plt": "136" },
            { "dateTime": "2025-10-13T21:37:00Z", "wbc": "6.9", "hgb": "9.3 L", "hct": "28.9 L", "plt": "135" },
            { "dateTime": "2025-10-13T16:35:00Z", "wbc": "9.5", "hgb": "9.6 L", "hct": "29.1 L", "plt": "140" },
            { "dateTime": "2025-10-13T03:27:00Z", "wbc": "9.6", "hgb": "10.9 L", "hct": "32.2 L", "plt": "159" },
            { "dateTime": "2025-10-11T02:30:00Z", "wbc": "9.0", "hgb": "13.8", "hct": "41.3", "plt": "205" }
        ],
        "renalPanel": [
            { "dateTime": "2025-10-13T21:37:00Z", "na": "149 H", "k": "3.1 L", "bun": "14", "creatinine": "1.3" },
            { "dateTime": "2025-10-11T01:30:00Z", "na": "135", "k": "4.8", "bun": "22", "creatinine": "1.3" }
        ],
        "liverPanel": [
            { "dateTime": "2025-10-13T21:37:00Z", "ast": "46", "alt": "139 H", "totalBili": "0.2", "lipase": "Not Reported" },
            { "dateTime": "2025-10-11T01:30:00Z", "ast": "649 H", "alt": "436 H", "totalBili": "0.3", "lipase": "62 H" }
        ]
    },
    "lung": {
        "overview": {
            "saltSummary": { "classification": "Extended", "details": "This donor is a 39-year-old female with a good age for donation. Oxygenation has been variable, with an initial PFR of 272, an average PFR of 312, and a final PFR of 302, with a final PCO2 of 46. Radiographically, the lungs show evidence of a dominant pathology of mild atelectasis and resolving airspace consolidation in the right lower and left lower lobes, which is considered a low-risk finding. The bronchoscopy was not performed. Cardiac function is preserved, with a recent LVEF of 60-65% and no evidence of pulmonary hypertension. The donor has been managed on a protective ventilator strategy with a tidal volume of approximately 6.4 cc/kg (IBW) and low peak pressures. Key risk factors include a history of polysubstance abuse, including IV drug use and smoking, a history of treated herpes, and metabolic acidosis. These risks are counterbalanced by the donor's young age, excellent final cardiac function, and stable, acceptable gas exchange on a protective ventilation strategy." },
            "geminiSummary": { "classification": "Extended", "details": "This is an extended criteria donor due to the cause of death (hanging), history of polysubstance abuse including IV drug use, smoking history, and initial chest imaging findings. The primary risk is the anoxic brain injury and potential secondary lung injury from the hanging event. However, these risks are mitigated by several positive factors, including the donor's young age (39), preserved cardiac function with an LVEF of 60-65%, and acceptable and improving gas exchange with a final P/F ratio of 302 on protective ventilator settings. The initial airspace disease has shown improvement. Overall, this organ profile represents an extended option where the favorable physiology and age must be weighed against the mechanism of injury and social history, making it potentially suitable for an appropriately selected recipient." }
        },
        "findings": {
            "summary": "The final assessment indicates a dominant pathology of Atelectasis, which is classified as GREEN. The initial airspace consolidation showed significant clearing. All other pathologies (Pneumonia, Edema, Lung Contusion) are classified as GREEN.",
            "table": [
                { "component": "Evolution & Final Findings", "edema": "There were no definitive signs of pulmonary edema throughout the donor's course. The final CT shows clear lung fields without diffuse ground-glass opacities or septal thickening.", "atelectasis": "The initial CT showed airspace consolidation in the right lower lobe and left lower lobe. This improved on subsequent imaging, with the final CT showing only mild residual subsegmental atelectasis in the left lower lobe. The upper and middle lobes are clear.", "pneumonia": "There was an initial concern for aspiration pneumonia given the circumstances. However, there was no significant fever, the white blood cell count remained within normal limits, and the consolidation improved without targeted antibiotic therapy, making pneumonia less likely.", "contusion": "Not Applicable. The mechanism of death was not traumatic." },
                { "component": "Prognostic Factors & Potential for Improvement", "edema": "The absence of significant pulmonary edema is a positive factor.", "atelectasis": "The observed atelectasis is mild, segmental, and has shown improvement. This type of atelectasis is often reversible with recruitment maneuvers and bronchoscopy.", "pneumonia": "The lack of evidence for an active, uncontrolled infection is a favorable finding for transplant.", "contusion": "Not Applicable." },
                { "component": "Radiology Classification", "edema": "NONE", "atelectasis": "MILD", "pneumonia": "MILD", "contusion": "N/A" },
                { "component": "Pathology Classification", "edema": "GREEN", "atelectasis": "GREEN", "pneumonia": "GREEN", "contusion": "NONE", "edemaStatus": "green", "atelectasisStatus": "green", "pneumoniaStatus": "green", "contusionStatus": "none" }
            ],
            "lobeSummary": { "right": "RUL and RML are clear. The RLL shows resolution of previous consolidation with no significant residual pathology.", "left": "The left upper lobe is clear. The LLL shows significant improvement of previous consolidation with minimal residual subsegmental atelectasis." }
        },
        "imagingAnalysis": [
            // FIX: Changed 'date' to 'dateTime' and converted to ISO 8601 format for consistency.
            { "study": "Baseline CXR", "dateTime": "2025-10-11T01:32:00.000Z", "radiologistReport": "\"Lungs: Airspace consolidation of the dependent right lower lobe.\"", "aiVisionInterpretation": "The portable AP supine chest x-ray demonstrates bilateral airspace opacities, more pronounced in the lower lobes, consistent with consolidation or atelectasis. The heart size appears normal. Endotracheal and nasogastric tubes are in satisfactory position.", "conclusion": "This initial CXR establishes a baseline of bilateral lower lobe airspace disease, likely atelectasis and/or aspiration." },
            // FIX: Changed 'date' to 'dateTime' and converted to ISO 8601 format for consistency.
            { "study": "Baseline/Final CT", "dateTime": "2025-10-11T02:00:00.000Z", "radiologistReport": "\"CHEST: Lungs: Airspace consolidation of the dependent right lower lobe. Pleural spaces: No pleural effusion or pneumothorax.\"", "aiVisionInterpretation": "Axial CT images demonstrate consolidation and atelectasis, predominantly in the posterior aspects of the lower lobes, particularly the left lower lobe. The majority of the lung parenchyma in the upper and middle lobes is well-aerated. There are no significant pleural effusions.", "conclusion": "Anchor Study: This scan confirms the presence of dependent consolidation and atelectasis in the lower lobes, with otherwise clear lungs." }
        ],
        "saltAssessment": [
            { "no": "1", "characteristic": "Age", "value": "39 years old", "classification": "green" },
            { "no": "2", "characteristic": "Smoking Hx", "value": "4 pack-years", "classification": "green" },
            { "no": "3", "characteristic": "Initial PFR", "value": "P/F 272", "classification": "yellow" },
            { "no": "4", "characteristic": "Average PFR < 36hr", "value": "P/F ~312.3", "classification": "green" },
            { "no": "5", "characteristic": "Last PFR (PaO2/FiO2 Ratio)", "value": "P/F 302", "classification": "green" },
            { "no": "6", "characteristic": "Last PCO2", "value": "46", "classification": "yellow" },
            { "no": "7", "characteristic": "Lung Disease and Comorbidities Hx", "value": "Morbid obesity with BMI over 40", "classification": "yellow" },
            { "no": "8", "characteristic": "Cancer Hx", "value": "No history", "classification": "green" },
            { "no": "9", "characteristic": "Reported Labs", "value": "WBC 9.0, Na 131", "classification": "green" },
            { "no": "10", "characteristic": "Infection", "value": "No significant active infection", "classification": "green" },
            { "no": "11", "characteristic": "CXR 10/11/2025", "value": "Lungs: Airspace consolidation of the dependent right lower lobe.", "classification": "green" },
            { "no": "12", "characteristic": "CT Scan 10/11/2025", "value": "Airspace consolidation of the dependent right lower lobe.", "classification": "green" },
            { "no": "13", "characteristic": "CPR Duration", "value": "~25 minutes", "classification": "green" },
            { "no": "14", "characteristic": "Bronchoscopy Findings", "value": "Not Reported", "classification": "none" },
            { "no": "15", "characteristic": "Hemodynamics and Cardiac Function", "value": "LVEF 60-65%", "classification": "green" },
            { "no": "16", "characteristic": "Mechanical Ventilation", "value": "VC-AC, Vt ~6.4 cc/kg", "classification": "green" }
        ]
    },
    "heart": {
        "overview": "The heart donor assessment results in a classification of Ideal Donor. The evaluation of age and interacting risk factors is favorable, with the donor's age of 39 and a low-risk CAD profile resulting in a score of 0. Cardiac function is also favorable; despite an initial severe depression of LVEF to 30-35% following the anoxic injury, function completely recovered to 60-65% on a subsequent echocardiogram, yielding a score of 0. The cardiac structure is non-ideal due to trace tricuspid regurgitation, scoring 1 point. Coronary anatomy is favorable, with a cardiac catheterization showing no significant coronary artery disease, scoring 0 points. There are no non-cardiac other factors of concern, resulting in a score of 0. The donor and recipient size matching is non-ideal based on an estimated recipient size, with a predicted heart mass ratio of 1.27, which scores 1 point. Overall, this organ profile is classified as an Ideal Donor. The primary favorable characteristics are the donor's young age, documented recovery to normal cardiac function, and normal coronary arteries, which are balanced against the minor non-ideal factors of trace valvular regurgitation and size matching.",
        "riskAlgorithm": [
            { "category": "AGE AND INTERACTING RISK FACTORS", "variable": "Donor Age", "description": "39 years old", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "AGE AND INTERACTING RISK FACTORS", "variable": "Risk of CAD", "description": "High Risk (Hyperlipidemia, Morbid Obesity)", "colorForVariable": "yellow" },
            { "category": "AGE AND INTERACTING RISK FACTORS", "variable": "Ischemic time", "description": "Assumed < 4 hours", "colorForVariable": "green" },
            { "category": "AGE AND INTERACTING RISK FACTORS", "score": "0" },
            { "category": "CARDIAC FUNCTION AND CORRELATES", "variable": "LVEF Current", "description": "60-65% (10/13/2025)", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "CARDIAC FUNCTION AND CORRELATES", "variable": "Previous ECHO LVEF", "description": "30-35% (10/11/2025)", "colorForVariable": "yellow" },
            { "category": "CARDIAC FUNCTION AND CORRELATES", "variable": "Wall motion abnormalities", "description": "None on final ECHO; initial global hypokinesis", "colorForVariable": "green" },
            { "category": "CARDIAC FUNCTION AND CORRELATES", "score": "0" },
            { "category": "CARDIAC STRUCTURE", "variable": "LVH", "description": "10 mm", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "CARDIAC STRUCTURE", "variable": "Other variables", "description": "Trace tricuspid regurgitation", "colorForVariable": "yellow" },
            { "category": "CARDIAC STRUCTURE", "score": "1" },
            { "category": "CORONARY ANATOMY", "variable": "Other Variables", "description": "Normal coronaries per catheterization", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "CORONARY ANATOMY", "score": "0" },
            { "category": "NON CARDIAC OTHER FACTORS", "variable": "Variables", "description": "No variables with score >0", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "NON CARDIAC OTHER FACTORS", "score": "0" },
            { "category": "SIZE MATCHING", "variable": "Predicted Heart Mass Ratio", "description": "1.27 (Estimated Recipient)", "colorForVariable": "yellow", "colorForCategory": "green" },
            { "category": "SIZE MATCHING", "variable": "Donor PHM", "description": "115.3 g", "colorForVariable": "green" },
            { "category": "SIZE MATCHING", "variable": "Recipient PHM", "description": "90.9 g", "colorForVariable": "green" },
            { "category": "SIZE MATCHING", "score": "1" },
            { "category": "TOTAL SCORE", "totalScore": "2" }
        ]
    },
    "kidney": {
        "overview": "The kidney donor assessment results in a classification of Ideal Donor. The evaluation of donor quality and baseline risk is favorable, with the donor's age of 39 and no history of hypertension or diabetes, contributing to a KDPI of 46%, which scores 1 point. The assessment of acute injury and terminal function is favorable, with a stable terminal serum creatinine of 1.3 mg/dL and no requirement for dialysis, resulting in a score of 0. The kidney structure and anatomy are favorable, with imaging showing unremarkable kidneys and no biopsy performed, which scores 0 points. Procurement and ischemia factors are also favorable, as this is a Donation after Brain Death (DBD) donor, scoring 0 points. There are no systemic or transmissible diseases identified that would increase risk, yielding a score of 0. Donor and recipient size matching is a non-ideal factor based on an estimated recipient, with a donor/recipient weight ratio of 1.7, scoring 2 points. Overall, this organ profile is classified as an Ideal Donor. The primary favorable characteristics are the donor's young age, low KDPI, and stable renal function, which are balanced against the non-ideal factor of the size mismatch with an estimated standard recipient.",
        "riskAlgorithm": [
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "Donor Age", "description": "39 years old", "colorForVariable": "green", "colorForCategory": "yellow" },
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "Comorbidities", "description": "Hyperlipidemia, Morbid Obesity (BMI 41.19)", "colorForVariable": "green" },
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "KDPI", "description": "46%", "colorForVariable": "yellow" },
            { "category": "DONOR QUALITY & BASELINE RISK", "score": "1" },
            { "category": "ACUTE INJURY & TERMINAL FUNCTION", "variable": "Terminal SCr", "description": "1.3 mg/dL (stable)", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "ACUTE INJURY & TERMINAL FUNCTION", "variable": "Urine Output", "description": "Not explicitly documented but no concerns noted", "colorForVariable": "green" },
            { "category": "ACUTE INJURY & TERMINAL FUNCTION", "variable": "Dialysis", "description": "No", "colorForVariable": "green" },
            { "category": "ACUTE INJURY & TERMINAL FUNCTION", "score": "0" },
            { "category": "KIDNEY STRUCTURE & ANATOMY", "variable": "Biopsy Glomerulosclerosis", "description": "Not Performed", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "KIDNEY STRUCTURE & ANATOMY", "variable": "Biopsy IF/TA", "description": "Not Performed", "colorForVariable": "green" },
            { "category": "KIDNEY STRUCTURE & ANATOMY", "variable": "Other variables", "description": "Kidneys unremarkable on CT", "colorForVariable": "green" },
            { "category": "KIDNEY STRUCTURE & ANATOMY", "score": "0" },
            { "category": "PROCUREMENT & ISCHEMIA", "variable": "Donor Type", "description": "DBD", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "PROCUREMENT & ISCHEMIA", "variable": "Cold Ischemia Time", "description": "Assumed ≤ 24 hours", "colorForVariable": "green" },
            { "category": "PROCUREMENT & ISCHEMIA", "score": "0" },
            { "category": "SYSTEMIC & TRANSMISSIBLE DISEASE", "variable": "Variables", "description": "No variables with score >0", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "SYSTEMIC & TRANSMISSIBLE DISEASE", "score": "0" },
            { "category": "SIZE MATCHING", "variable": "Donor/Recipient Weight Ratio", "description": "1.70 (Estimated Recipient)", "colorForVariable": "yellow", "colorForCategory": "yellow" },
            { "category": "SIZE MATCHING", "score": "2" },
            { "category": "TOTAL SCORE", "totalScore": "3" }
        ]
    },
    "liver": {
        "overview": "The Total Static Score is 3, resulting in a classification of Ideal Donor. The evaluation of donor quality and baseline risk is non-ideal due to a BMI over 35, contributing 1 point. The assessment of terminal liver function is non-ideal, with admission liver enzymes greater than 3 times the upper limit of normal that showed a downward trend, scoring 2 points. The assessment of liver structure is favorable as no biopsy was performed and there were no adverse findings on imaging, resulting in a score of 0. Procurement and ischemia factors are favorable for this Donation after Brain Death (DBD) donor, scoring 0 points. There are no systemic or transmissible diseases of concern, yielding a score of 0. Size matching is favorable, scoring 0 points. As the total static score is less than 4, machine perfusion was not required. Overall, this organ profile is classified as an Ideal Donor. The primary favorable characteristics are the donor's young age and absence of major comorbidities, which are balanced against the non-ideal factors of morbid obesity and a significant but resolving transaminitis from the initial anoxic injury.",
        "riskAlgorithm": [
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "Donor Age & Type", "description": "39 (DBD)", "colorForVariable": "green", "colorForCategory": "yellow" },
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "D-MELD Score", "description": "780", "colorForVariable": "green" },
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "DRI", "description": "N/A", "colorForVariable": "none" },
            { "category": "DONOR QUALITY & BASELINE RISK", "variable": "Comorbidities", "description": "BMI > 35", "colorForVariable": "yellow" },
            { "category": "DONOR QUALITY & BASELINE RISK", "score": "1" },
            { "category": "TERMINAL LIVER FUNCTION & STABILITY", "variable": "AST/ALT", "description": "Initial >6x ULN, with downward trend", "colorForVariable": "yellow", "colorForCategory": "yellow" },
            { "category": "TERMINAL LIVER FUNCTION & STABILITY", "variable": "Total Bilirubin", "description": "< 2 mg/dL", "colorForVariable": "green" },
            { "category": "TERMINAL LIVER FUNCTION & STABILITY", "variable": "Hemodynamics", "description": "Stable with minimal/no pressors", "colorForVariable": "green" },
            { "category": "TERMINAL LIVER FUNCTION & STABILITY", "score": "2" },
            { "category": "LIVER STRUCTURE & HISTOLOGY", "variable": "Macrosteatosis", "description": "Not Assessed", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "LIVER STRUCTURE & HISTOLOGY", "variable": "Fibrosis/Cholestasis", "description": "Not Assessed", "colorForVariable": "green" },
            { "category": "LIVER STRUCTURE & HISTOLOGY", "score": "0" },
            { "category": "PROCUREMENT & ISCHEMIA", "variable": "Donor Type / DWIT", "description": "DBD", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "PROCUREMENT & ISCHEMIA", "variable": "Cold Ischemia Time", "description": "Assumed < 8 hours", "colorForVariable": "green" },
            { "category": "PROCUREMENT & ISCHEMIA", "score": "0" },
            { "category": "SYSTEMIC & TRANSMISSIBLE DISEASE", "variable": "Variables", "description": "No active infections or high-risk serologies", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "SYSTEMIC & TRANSMISSIBLE DISEASE", "score": "0" },
            { "category": "SIZE MATCHING", "variable": "GRWR", "description": "N/A (Recipient Info Unavailable)", "colorForVariable": "green", "colorForCategory": "green" },
            { "category": "SIZE MATCHING", "score": "0" },
            { "category": "TOTAL SCORE", "totalScore": "3 (Ideal Donor)" }
        ],
        "dynamicViability": [{ "status": "Not Required", "lactate": "N/A", "ph": "N/A", "bile": "N/A", "outcome": "PASS" }]
    },
    "hla": {
        "classI": [{ "locus": "A", "allele1": "24", "allele2": "33" }, { "locus": "B", "allele1": "65", "allele2": "35" }, { "locus": "BW4", "allele1": "Negative", "allele2": "" }, { "locus": "BW6", "allele1": "Positive", "allele2": "" }],
        "classII": [{ "locus": "C", "allele1": "04", "allele2": "08" }, { "locus": "DR", "allele1": "17", "allele2": "8" }, { "locus": "DR51", "allele1": "N-Negative", "allele2": "" }, { "locus": "DR52", "allele1": "52", "allele2": "N-Negative" }, { "locus": "DR53", "allele1": "N-Negative", "allele2": "" }, { "locus": "DQB1", "allele1": "2", "allele2": "4" }, { "locus": "DQA1", "allele1": "04", "allele2": "05" }, { "locus": "DPB1", "allele1": "105:01", "allele2": "04:02" }, { "locus": "DPA1", "allele1": "01", "allele2": "03" }]
    }
}
