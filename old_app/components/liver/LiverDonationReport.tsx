import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import StatusIndicator from '../StatusIndicator';
import AiEditModal from '../AiEditModal';
import { DonorData, Persona, RiskAlgorithmFinding } from '../../types';
import { rewriteSection } from '../../utils/gemini';

interface LiverDonationReportProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
    setError: (message: string | null) => void;
    persona: Persona;
}

const LiverDonationReport: React.FC<LiverDonationReportProps> = ({ donorData, setDonorData, setError, persona }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const { overview, riskAlgorithm, dynamicViability } = donorData.liver;

    const handleEditClick = () => {
        setIsModalOpen(true);
    };

    const handleModalSubmit = async (instructions: string) => {
        try {
            setError(null);
            const newContent = await rewriteSection(overview, instructions);
            setDonorData(prevData => ({ 
                ...prevData, 
                liver: { ...prevData.liver, overview: newContent }
            }));
        } catch (error) {
            console.error("Failed to update section:", error);
            setError("There was an error updating the section. The AI service may be unavailable or the request could not be completed.");
        } finally {
            setIsModalOpen(false);
        }
    };
    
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
    
    const groupedData: Record<string, RiskAlgorithmFinding[]> = riskAlgorithm.reduce((acc: Record<string, RiskAlgorithmFinding[]>, item: RiskAlgorithmFinding) => {
        const key = item.category || 'TOTAL STATIC SCORE';
        (acc[key] = acc[key] || []).push(item);
        return acc;
    }, {});

    return (
        <>
            <div className="space-y-8">
                <Card>
                    <Section title="Liver Donation Overview">
                        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Liver Risk Algorithm Summary Classification
                        </h4>
                        <div className="relative group">
                            <div className="border-l-4 border-blue-500 pl-4 pr-8">
                                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{overview}</p>
                            </div>
                            {persona !== 'transplant_center' && <AiEditButton onClick={handleEditClick} />}
                        </div>
                    </Section>
                </Card>

                <Card>
                    <Section title="Liver Risk Algorithm Assessment Findings">
                        <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">CATEGORY</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/4">Variable</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-2/4">Description / Score</th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Var Color</th>
                                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cat Color</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800">
                                    {Object.entries(groupedData).map(([category, items]) => (
                                        <React.Fragment key={category}>
                                            {items.map((item, itemIndex) => (
                                                <tr key={`${category}-${itemIndex}`} className="divide-x divide-gray-200 dark:divide-gray-700">
                                                    {itemIndex === 0 && (
                                                        <td className="px-4 py-4 font-bold text-gray-800 dark:text-gray-200 align-top bg-gray-50 dark:bg-gray-700/50" rowSpan={items.length}>
                                                            {category}
                                                        </td>
                                                    )}
                                                    {item.totalScore === undefined && (
                                                        <>
                                                            <td className="px-4 py-4 font-medium text-gray-700 dark:text-gray-300">{item.variable || 'Score'}</td>
                                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.description || item.score}</td>
                                                            <td className="px-4 py-4 text-center">
                                                                <div className="flex justify-center">
                                                                    <StatusIndicator color={item.colorForVariable || 'none'} />
                                                                </div>
                                                            </td>
                                                        </>
                                                    )}
                                                    {item.totalScore !== undefined && (
                                                        <td colSpan={3} className="px-4 py-4 font-bold text-lg text-right text-green-600 dark:text-green-400">{item.totalScore}</td>
                                                    )}
                                                    {itemIndex === 0 && (
                                                        <td className="px-4 py-4 align-middle text-center bg-gray-50 dark:bg-gray-700/50" rowSpan={items.length}>
                                                            <div className="flex justify-center">
                                                                <StatusIndicator color={items[0].colorForCategory || 'none'} />
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </Card>
                
                <Card>
                    <Section title="Dynamic Viability Assessment">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Source: Not Applicable</p>
                         <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Perfusate Lactate @ 4hr (mmol/L)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Perfusate pH (stable)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bile Production</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Outcome</th>
                                    </tr>
                                </thead>
                                 <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {dynamicViability.map((item, index) => (
                                        <tr key={index}>
                                            <td className="px-4 py-4 text-gray-800 dark:text-gray-200">{item.status}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.lactate}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.ph}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.bile}</td>
                                            <td className="px-4 py-4 font-semibold text-green-600 dark:text-green-400">{item.outcome}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </Card>
            </div>
            <AiEditModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onSubmit={handleModalSubmit}
              sectionTitle="Liver Donation Overview"
              originalText={overview}
            />
        </>
    );
};

export default LiverDonationReport;