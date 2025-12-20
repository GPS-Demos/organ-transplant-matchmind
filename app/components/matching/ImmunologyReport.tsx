import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import AiEditModal from '../AiEditModal';
import { ImmunologyData } from '../../types';
import TabButton from '../TabButton';

interface ImmunologyReportProps {
    immunologyData: ImmunologyData;
    onEditSection: (path: (string | number)[], title: string, content: string, instructions: string) => Promise<void>;
    setError: (message: string | null) => void;
}

const Table: React.FC<{ headers: string[], children: React.ReactNode, className?: string }> = ({ headers, children, className = '' }) => (
    <div className={`overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg ${className}`}>
        <table className="min-w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                    {headers.map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>)}
                </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">{children}</tbody>
        </table>
    </div>
);

const HighlightedText: React.FC<{ text: string }> = ({ text }) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
        <>
            {parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    const content = part.substring(2, part.length - 2);
                    const isRed = content.toLowerCase() === 'positive';
                    const isYellow = content.toLowerCase().includes('yellow risk');
                    const isHigh = content.toLowerCase().includes('high risk');
                    
                    let colorClass = 'text-black dark:text-white';
                    if (isRed) colorClass = 'text-red-600 dark:text-red-400';
                    if (isYellow) colorClass = 'text-yellow-600 dark:text-yellow-400';
                    if (isHigh) colorClass = 'text-red-600 dark:text-red-400';

                    return <strong key={i} className={`font-bold ${colorClass}`}>{content}</strong>;
                }
                return part;
            })}
        </>
    );
};

interface EditableSection {
    path: (string | number)[];
    title: string;
    content: string;
}

const AiEditButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute top-0 right-0 p-1 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
    title="Edit with AI"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
      <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
  </button>
);

const ImmunologyReport: React.FC<ImmunologyReportProps> = ({ immunologyData, onEditSection, setError }) => {
    type ImmunologySection = 'summary' | 'crossmatch' | 'eplet';
    const [activeSection, setActiveSection] = useState<ImmunologySection>('summary');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState<EditableSection | null>(null);
    
    const data = immunologyData;

    const handleEditClick = (path: (string | number)[], title: string) => {
        let content: any = data;
        path.forEach(p => { content = content[p]; });
        setEditingSection({ path, title, content });
        setIsModalOpen(true);
    };
    
    const handleModalSubmit = async (instructions: string) => {
        if (!editingSection) return;
        try {
            await onEditSection(editingSection.path, editingSection.title, editingSection.content, instructions);
        } finally {
            setIsModalOpen(false);
            setEditingSection(null);
        }
    };

    const riskColorClass = data.executiveSummary.risk.toLowerCase().includes('high') ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400';
    const recommendationColorClass = data.executiveSummary.recommendation.toLowerCase().includes('not recommended') ? 'text-red-600 dark:text-red-400 font-bold' : 'text-gray-600 dark:text-gray-300';

    const renderDSACell = (dsa: { text: string; isGroup?: boolean }) => {
        const isYes = dsa.text.toLowerCase() === 'yes';
        return (
            <td className={`px-4 py-4 text-gray-600 dark:text-gray-400 ${isYes ? 'font-bold text-red-600 dark:text-red-400' : ''}`}>
                {dsa.text} {dsa.isGroup && <span className="font-normal text-gray-500 dark:text-gray-500">(Group)</span>}
            </td>
        );
    };

    const renderSummaryAndHla = () => (
        <div className="space-y-8">
            <Card>
                <Section title="1. Executive Summary and Final Recommendation">
                    <div className="border-l-4 border-blue-500 pl-4 space-y-4">
                        <div className="relative group">
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed pr-8"><HighlightedText text={data.executiveSummary.main} /></p>
                            <AiEditButton onClick={() => handleEditClick(['executiveSummary', 'main'], 'Executive Summary')} />
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                            <span className="font-semibold text-gray-800 dark:text-gray-100">Final Immunologic Risk Classification:</span> <span className={`font-bold ${riskColorClass}`}>{data.executiveSummary.risk}</span>
                        </p>
                         <div className="relative group">
                            <p className={`${recommendationColorClass} leading-relaxed pr-8`}>
                                <span className="font-semibold">Final Recommendation:</span> <HighlightedText text={data.executiveSummary.recommendation} />
                            </p>
                             <AiEditButton onClick={() => handleEditClick(['executiveSummary', 'recommendation'], 'Final Recommendation')} />
                        </div>
                    </div>
                </Section>
            </Card>

            <Card>
                <Section title="2. Recipient and Donor HLA Comparison">
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">High-Resolution HLA Typing</h4>
                    <Table headers={["Locus", "Donor Allele 1", "Donor Allele 2", "Recipient Allele 1", "Recipient Allele 2"]}>
                        {data.hlaComparison.typing.map((row: any) => (
                            <tr key={row.locus}>
                                <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.locus}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.donorAllele1}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.donorAllele2}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.recipientAllele1}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.recipientAllele2}</td>
                            </tr>
                        ))}
                    </Table>
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mt-6 mb-2">Notes on HLA Typing</h4>
                    <div className="space-y-2 text-gray-600 dark:text-gray-300 leading-relaxed">
                        {data.hlaComparison.notes.map((note: string, i: number) => <p key={i}>{note}</p>)}
                    </div>
                </Section>
            </Card>
        </div>
    );

    const renderCrossmatchAndDsa = () => (
         <div className="space-y-8">
            <Card>
                <Section title="3. Virtual Crossmatch (vXM) Analysis">
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">Part A: High-Resolution Virtual Crossmatch (Primary Analysis)</h4>
                    <Table headers={["Locus", "Donor Antigen (allele)", "Specific Allele MFI", "Group MFI Average", "Group MFI Range", "DSA (>2,000 MFI)"]}>
                       {data.vxmAnalysis.primaryAnalysis.map((row: any, i: number) => (
                           <tr key={i}>
                               <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.locus}</td>
                               <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.donorAntigen}</td>
                               <td className={`px-4 py-4 text-gray-600 dark:text-gray-400 ${parseInt(row.specificAlleleMfi.replace(/,/g, '')) > 2000 ? 'text-red-600 dark:text-red-400 font-bold' : ''}`}>{row.specificAlleleMfi}</td>
                               <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.groupMfiAverage}</td>
                               <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.groupMfiRange}</td>
                               {renderDSACell(row.dsa)}
                           </tr>
                       ))}
                    </Table>
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mt-6 mb-4">MFI Summation (High-Resolution)</h4>
                     <Table headers={["Class", "Total MFI of Positive DSAs"]} className="max-w-md">
                        {data.vxmAnalysis.mfiSummation.map((row: any) => (
                            <tr key={row.class}>
                                <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.class}</td>
                                <td className={`px-4 py-4 text-gray-600 dark:text-gray-400 ${row.class === 'Total' ? 'font-bold' : ''}`}>{row.totalMfi}</td>
                            </tr>
                        ))}
                    </Table>
                     <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mt-6 mb-4">Predicted Flow Crossmatch (FCXM) Outcome (High-Resolution)</h4>
                    <Table headers={["Crossmatch Type", "Predicted Result"]} className="max-w-md">
                       {data.vxmAnalysis.predictedOutcome.map((row: any) => (
                           <tr key={row.crossmatchType}>
                               <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.crossmatchType}</td>
                               <td className="px-4 py-4 font-bold text-red-600 dark:text-red-400">{row.predictedResult}</td>
                           </tr>
                       ))}
                   </Table>
                   <div className="relative group mt-6">
                        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">Interpretation Summary (High-Resolution)</h4>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed pr-8">{data.vxmAnalysis.interpretation}</p>
                        <AiEditButton onClick={() => handleEditClick(['vxmAnalysis', 'interpretation'], 'vXM Interpretation')} />
                   </div>
                </Section>
            </Card>

            <Card>
                <Section title="4. Donor-Specific Antibody (DSA) Titer Analysis by Serum Dilution">
                    <Table headers={["DSA Specificity", "Neat MFI", "1:16 MFI", "1:32 MFI", "1:64 MFI", "1:128 MFI", "Titer Conclusion"]}>
                         {data.dsaTiterAnalysis.titers.map((row: any, i: number) => (
                             <tr key={i}>
                                 <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.specificity}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.neatMfi}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.dilution1_16}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.dilution1_32}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.dilution1_64}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.dilution1_128}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.titerConclusion}</td>
                             </tr>
                         ))}
                    </Table>
                    <div className="relative group mt-6">
                        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">Interpretation of Dilution Study</h4>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed pr-8">{data.dsaTiterAnalysis.interpretation}</p>
                        <AiEditButton onClick={() => handleEditClick(['dsaTiterAnalysis', 'interpretation'], 'DSA Titer Interpretation')} />
                    </div>
                </Section>
            </Card>
        </div>
    );

    const renderEpletAnalysis = () => (
         <div className="space-y-8">
             <Card>
                <Section title="5. Eplet Mismatch Analysis">
                    <div className="relative group">
                        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">1. Eplet Mismatch Analysis</h4>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6 pr-8">{data.epletMismatchAnalysis.intro}</p>
                        <AiEditButton onClick={() => handleEditClick(['epletMismatchAnalysis', 'intro'], 'Eplet Analysis Intro')} />
                    </div>
                    
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">2. Locus-Specific Eplet Mismatch Loads</h4>
                    <Table headers={["HLA Locus", "Total Mismatched Eplets", "Antibody-Verified Mismatches"]} className="mb-6">
                        {data.epletMismatchAnalysis.locusLoads.map((row: any, i: number) => (
                            <tr key={i} className={`${row.hlaLocus.includes('TOTAL') ? 'font-bold bg-gray-50 dark:bg-gray-700/50' : ''}`}>
                                <td className="px-4 py-4 text-gray-900 dark:text-gray-100">{row.hlaLocus}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.totalMismatchedEplets}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.antibodyVerifiedMismatches}</td>
                            </tr>
                        ))}
                    </Table>

                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4">3. Interpretation and Clinical Risk Stratification</h4>
                    <h5 className="font-semibold text-gray-600 dark:text-gray-300 mb-2">Reference Risk Stratification</h5>
                    <Table headers={["Eplet Load Category", "Green Risk (Low)", "Yellow Risk (Intermediate)", "Red Risk (High)"]} className="mb-6">
                        {data.epletMismatchAnalysis.riskStratification.reference.map((row: any, i: number) => (
                             <tr key={i}>
                                 <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.epletLoadCategory}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.greenRisk}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.yellowRisk}</td>
                                 <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.redRisk}</td>
                             </tr>
                        ))}
                    </Table>

                    <h5 className="font-semibold text-gray-600 dark:text-gray-300 mb-2">Calculated Eplet Load Risk</h5>
                     <Table headers={["Eplet Load Category", "Calculated Load", "Risk Classification"]} className="mb-6">
                        {data.epletMismatchAnalysis.riskStratification.calculated.map((row: any, i: number) => {
                            const colorClass = row.riskClassification.color === 'red' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400';
                            return (
                                <tr key={i}>
                                    <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{row.epletLoadCategory}</td>
                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{row.calculatedLoad}</td>
                                    <td className={`px-4 py-4 font-bold ${colorClass}`}>{row.riskClassification.text}</td>
                                </tr>
                            );
                        })}
                    </Table>
                    <div className="relative group">
                        <h5 className="font-semibold text-gray-600 dark:text-gray-300 mb-2">Narrative Interpretation</h5>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed pr-8"><HighlightedText text={data.epletMismatchAnalysis.narrative} /></p>
                        <AiEditButton onClick={() => handleEditClick(['epletMismatchAnalysis', 'narrative'], 'Eplet Narrative Interpretation')} />
                    </div>
                </Section>
            </Card>
        </div>
    );

    const renderContent = () => {
        switch (activeSection) {
            case 'summary':
                return renderSummaryAndHla();
            case 'crossmatch':
                return renderCrossmatchAndDsa();
            case 'eplet':
                return renderEpletAnalysis();
            default:
                return renderSummaryAndHla();
        }
    };

    return (
        <>
            <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Immunology Report Sections">
                    <TabButton
                        onClick={() => setActiveSection('summary')}
                        isActive={activeSection === 'summary'}
                    >
                        Summary & HLA Comparison
                    </TabButton>
                    <TabButton
                        onClick={() => setActiveSection('crossmatch')}
                        isActive={activeSection === 'crossmatch'}
                    >
                        Virtual Crossmatch & DSA Titer
                    </TabButton>
                    <TabButton
                        onClick={() => setActiveSection('eplet')}
                        isActive={activeSection === 'eplet'}
                    >
                        Eplet Mismatch Analysis
                    </TabButton>
                </nav>
            </div>
            <div>
                {renderContent()}
            </div>
            {editingSection && (
                <AiEditModal
                  isOpen={isModalOpen}
                  onClose={() => setIsModalOpen(false)}
                  onSubmit={handleModalSubmit}
                  sectionTitle={editingSection.title}
                  originalText={editingSection.content}
                />
            )}
        </>
    );
};

export default ImmunologyReport;