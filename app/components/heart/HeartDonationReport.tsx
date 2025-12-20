import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import StatusIndicator from '../StatusIndicator';
import AiEditModal from '../AiEditModal';
import { DonorData, Persona, RiskAlgorithmFinding } from '../../types';
import { rewriteSection } from '../../utils/gemini';

interface HeartDonationReportProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
    setError: (message: string | null) => void;
    persona: Persona;
}

const getClassificationColor = (classificationText: string) => {
    if (!classificationText) return 'text-gray-800 dark:text-gray-200';
    const lowerText = classificationText.toLowerCase();
    if (lowerText.includes('ideal')) return 'text-green-600 dark:text-green-400';
    if (lowerText.includes('extended')) return 'text-orange-600 dark:text-orange-400';
    if (lowerText.includes('poor')) return 'text-red-600 dark:text-red-400';
    return 'text-gray-800 dark:text-gray-200';
};

const HeartDonationReport: React.FC<HeartDonationReportProps> = ({ donorData, setDonorData, setError, persona }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const { overview, riskAlgorithm } = donorData.heart;
    const { categories = [], totalScore, classification } = riskAlgorithm || {};

    const handleEditClick = () => {
        setIsModalOpen(true);
    };

    const handleModalSubmit = async (instructions: string) => {
        try {
            setError(null);
            const newContent = await rewriteSection(overview.matchMindSummary, instructions);
            setDonorData(prevData => ({ 
                ...prevData, 
                heart: { 
                    ...prevData.heart, 
                    overview: {
                        ...prevData.heart.overview,
                        matchMindSummary: newContent
                    }
                }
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
    
    return (
        <>
            <div className="space-y-8">
                <Card>
                    <Section title="Heart Donation Overview">
                        <div className="space-y-6">
                             <div className="relative group">
                                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    Heart Donation Criteria Summary: <span className={`font-bold ${getClassificationColor(classification || '')}`}>{classification}</span>
                                </h4>
                                <div className="border-l-4 border-orange-500 pl-4 pr-8">
                                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{overview.matchMindSummary}</p>
                                </div>
                                {persona !== 'transplant_center' && <AiEditButton onClick={handleEditClick} />}
                            </div>
                             <div className="relative group">
                                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    MatchMind AI Summary Classification: <span className={`font-bold ${getClassificationColor(overview.geminiSummary.classification)}`}>{overview.geminiSummary.classification}</span>
                                </h4>
                                <div className="border-l-4 border-blue-500 pl-4 pr-8">
                                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{overview.geminiSummary.details}</p>
                                </div>
                                {/* Add edit button for MatchMind AI summary if needed in future */}
                            </div>
                        </div>
                    </Section>
                </Card>

                <Card>
                    <Section title="Heart Risk Algorithm Assessment Findings">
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
                                    {categories.map((category) => (
                                        <React.Fragment key={category.categoryName}>
                                            {category.variables.map((variable, itemIndex) => (
                                                <tr key={`${category.categoryName}-${itemIndex}`} className="divide-x divide-gray-200 dark:divide-gray-700">
                                                    {itemIndex === 0 && (
                                                        <td className="px-4 py-4 font-bold text-gray-800 dark:text-gray-200 align-top bg-gray-50 dark:bg-gray-700/50" rowSpan={category.variables.length + 1}>
                                                            {category.categoryName}
                                                        </td>
                                                    )}
                                                    <td className="px-4 py-4 font-medium text-gray-700 dark:text-gray-300">{variable.variableName}</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{variable.description}</td>
                                                    <td className="px-4 py-4 text-center">
                                                        <div className="flex justify-center">
                                                            {/* FIX: Cast variableColor to any after lowercasing to satisfy StatusColor type. */}
                                                            <StatusIndicator color={(variable.variableColor?.toLowerCase() || 'none') as any} />
                                                        </div>
                                                    </td>
                                                    {itemIndex === 0 && (
                                                        <td className="px-4 py-4 align-middle text-center bg-gray-50 dark:bg-gray-700/50" rowSpan={category.variables.length + 1}>
                                                            <div className="flex justify-center">
                                                                <StatusIndicator color={category.categoryColor?.toLowerCase() as any || 'none'} />
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                             <tr className="divide-x divide-gray-200 dark:divide-gray-700 bg-gray-50 dark:bg-gray-700/50 font-semibold">
                                                <td colSpan={2} className="px-4 py-2 text-right text-gray-600 dark:text-gray-300">Category Score</td>
                                                <td className="px-4 py-2 text-gray-800 dark:text-gray-100">{category.categoryScore}</td>
                                             </tr>
                                        </React.Fragment>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-100 dark:bg-gray-900/50 font-bold">
                                    <tr className="border-t-2 border-gray-300 dark:border-gray-600">
                                        <td colSpan={3} className="px-4 py-3 text-right text-gray-700 dark:text-gray-200 uppercase">Total Score</td>
                                        <td colSpan={2} className="px-4 py-3 text-center text-xl text-gray-900 dark:text-gray-100">{totalScore}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </Section>
                </Card>
            </div>

            <AiEditModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onSubmit={handleModalSubmit}
              sectionTitle="Heart Donation Criteria Summary"
              originalText={overview.matchMindSummary}
            />
        </>
    );
};

export default HeartDonationReport;