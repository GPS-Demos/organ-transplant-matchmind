
import { DonorData, Recipient, MatchResult, ImmunologyData, SizingData } from '../types';

// This is a mock processor. In a real application, this would involve complex
// business logic and likely multiple API calls to HLA, sizing, and risk assessment services.

const generateMockImmunologyData = (donor: DonorData, recipient: Recipient): ImmunologyData => {
    // Simulate some randomness based on recipient ID
    const recipientSeed = parseInt(recipient.id.replace('R',''));
    const isHighRisk = (recipientSeed % 4 === 0) || !recipient.hasHlaData || !recipient.hasSabData;
    const hasDsa = (recipientSeed % 3 === 0);

    const totalMfi = hasDsa ? (Math.floor(Math.random() * 8) * 1000 + 2500) : (Math.floor(Math.random() * 10) * 100);

    return {
        executiveSummary: {
            main: isHighRisk 
                ? `**High immunologic risk** is identified for this potential donor-recipient pair. The primary concern is a **Positive** predicted flow crossmatch, driven by the presence of donor-specific antibodies (DSAs) against donor HLA-A*02:01. The total MFI of identified DSAs is **${totalMfi.toLocaleString()}**, indicating a strong antibody response. Additionally, the eplet mismatch load is in the **Red Risk** category.`
                : `**Low to Intermediate immunologic risk** is identified. The predicted flow crossmatch is **Negative**, and no pre-formed donor-specific antibodies (DSAs) were detected above the 2,000 MFI threshold. However, the calculated eplet mismatch load falls into the **Yellow Risk** category, suggesting a potential for de novo DSA formation post-transplant.`,
            risk: isHighRisk ? "High Immunologic Risk" : "Intermediate Immunologic Risk",
            recommendation: isHighRisk ? "**Not Recommended** without further intervention (e.g., desensitization protocol)." : "Acceptable from an immunologic standpoint. Proceed with caution."
        },
        hlaComparison: {
            typing: [
                { locus: 'A', donorAllele1: 'A*02:01', donorAllele2: 'A*24:02', recipientAllele1: 'A*01:01', recipientAllele2: 'A*02:01' },
                { locus: 'B', donorAllele1: 'B*07:02', donorAllele2: 'B*44:02', recipientAllele1: 'B*08:01', recipientAllele2: 'B*44:03' },
                { locus: 'C', donorAllele1: 'C*07:02', donorAllele2: 'C*05:01', recipientAllele1: 'C*07:01', recipientAllele2: 'C*07:02' },
                { locus: 'DRB1', donorAllele1: 'DRB1*04:01', donorAllele2: 'DRB1*07:01', recipientAllele1: 'DRB1*01:01', recipientAllele2: 'DRB1*15:01' },
                { locus: 'DQB1', donorAllele1: 'DQB1*03:02', donorAllele2: 'DQB1*02:02', recipientAllele1: 'DQB1*05:01', recipientAllele2: 'DQB1*06:02' },
            ],
            notes: ["Allele-level resolution typing performed for all loci.", "One antigen mismatch identified at HLA-A (A*02:01)."]
        },
        vxmAnalysis: {
            primaryAnalysis: [
                { locus: 'A', donorAntigen: 'A2', specificAlleleMfi: hasDsa ? '4,520' : '150', groupMfiAverage: '800', groupMfiRange: '120-1,500', dsa: { text: hasDsa ? 'Yes' : 'No' } },
                { locus: 'B', donorAntigen: 'B7', specificAlleleMfi: '250', groupMfiAverage: '300', groupMfiRange: '100-500', dsa: { text: 'No' } },
            ],
            mfiSummation: [
                { class: 'Class I', totalMfi: hasDsa ? totalMfi.toLocaleString() : '0' },
                { class: 'Class II', totalMfi: '0' },
                { class: 'Total', totalMfi: hasDsa ? totalMfi.toLocaleString() : '0' }
            ],
            predictedOutcome: [
                { crossmatchType: 'T-cell FCXM', predictedResult: hasDsa ? 'Positive' : 'Negative' },
                { crossmatchType: 'B-cell FCXM', predictedResult: hasDsa ? 'Positive' : 'Negative' },
            ],
            interpretation: hasDsa ? 'The virtual crossmatch is POSITIVE due to a high-MFI DSA against HLA-A2.' : 'The virtual crossmatch is NEGATIVE. No pre-formed DSAs were detected.'
        },
        dsaTiterAnalysis: {
            titers: hasDsa ? [{ specificity: 'A*02:01', neatMfi: '4,520', dilution1_16: '1,230', dilution1_32: '450', dilution1_64: '<100', dilution1_128: '<100', titerConclusion: 'High Titer' }] : [],
            interpretation: hasDsa ? 'The dilution study confirms a high-titer DSA that persists to a 1:16 dilution.' : 'Dilution study not performed as no significant DSAs were identified.'
        },
        epletMismatchAnalysis: {
            intro: 'Eplet mismatch analysis was performed to assess the risk of de novo DSA formation.',
            locusLoads: [
                { hlaLocus: 'Class I (A, B, C)', totalMismatchedEplets: isHighRisk ? 35 : 22, antibodyVerifiedMismatches: isHighRisk ? 8 : 2 },
                { hlaLocus: 'Class II (DR, DQ)', totalMismatchedEplets: isHighRisk ? 45 : 28, antibodyVerifiedMismatches: isHighRisk ? 12 : 3 },
                { hlaLocus: 'TOTAL', totalMismatchedEplets: isHighRisk ? 80 : 50, antibodyVerifiedMismatches: isHighRisk ? 20 : 5 },
            ],
            riskStratification: {
                reference: [{epletLoadCategory: "Total Eplet Load", greenRisk: "< 30", yellowRisk: "30-65", redRisk: "> 65"}],
                calculated: [{epletLoadCategory: "Total Eplet Load", calculatedLoad: isHighRisk ? 80: 50, riskClassification: {text: isHighRisk ? 'Red Risk' : 'Yellow Risk', color: isHighRisk ? 'red' : 'yellow'}}]
            },
            narrative: isHighRisk 
                ? 'The total eplet mismatch load is **80**, placing the recipient in the **High Risk** category for developing de novo DSAs post-transplant.' 
                : 'The total eplet mismatch load is **50**, which is in the **Yellow Risk** (Intermediate) category.'
        }
    };
};

const generateMockSizingData = (donor: DonorData, recipient: Recipient): SizingData => {
    // A very simplistic sizing model
    const donorHeight = parseInt(donor.summary.height.split(' ')[0]);
    const heightRatio = recipient.height / donorHeight;
    let score = 100 - Math.abs(1 - heightRatio) * 200; // Penalize large differences
    score = Math.max(30, Math.min(98, Math.round(score)));

    return {
        caseSummary: [
            { parameter: "Height", donor: donor.summary.height, recipient: `${recipient.height} cm` },
            { parameter: "Weight", donor: donor.summary.weight, recipient: `${recipient.weight} kg` },
            { parameter: "Predicted TLC", donor: "5.5 L", recipient: `${recipient.ptlc} L` }
        ],
        sizingAnalysis: {
            strategy: `The sizing analysis is based on a comparison of donor and recipient anthropometrics, primarily height and predicted Total Lung Capacity (pTLC).`,
            metrics: [
                { metric: "Height Ratio (R/D)", calculatedValue: heightRatio.toFixed(2), score: "85/100", rationale: "Ratio is close to 1.0, indicating good height matching." },
                { metric: "pTLC Ratio (R/D)", calculatedValue: (recipient.ptlc / 5.5).toFixed(2), score: "78/100", rationale: "Predicted TLCs are reasonably matched, suggesting appropriate volumetric sizing." }
            ]
        },
        finalResults: {
            scores: [
                { metric: "Overall Sizing Score", score: `${score}` }
            ],
            interpretation: score > 80 ? "Excellent Size Match" : score > 60 ? "Acceptable Size Match" : "Potential Size Mismatch"
        }
    };
};


export const runMatch = async (donorData: DonorData, recipients: Recipient[]): Promise<MatchResult[]> => {
    console.log(`Running match for donor ${donorData.summary.donorId} against ${recipients.length} recipients.`);

    // Simulate async processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const results: MatchResult[] = recipients.map(recipient => ({
        recipient,
        immunology: generateMockImmunologyData(donorData, recipient),
        sizing: generateMockSizingData(donorData, recipient),
    }));

    return results;
};
