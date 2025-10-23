import React, { useState, useEffect } from 'react';
import Card from '../Card';
import Section from '../Section';
import AiEditModal from '../AiEditModal';
import { DonorData, Persona, ReportType } from '../../types';
import { rewriteSection, generateReportSummary } from '../../utils/gemini';
import ConsultationActions from '../consultation/ConsultationActions';

interface ManagementReportProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
    setError: (message: string | null) => void;
    persona?: Persona;
    onApplyChanges?: (note: string) => Promise<void>;
    onFinalizeConsultation?: () => void;
    coordinatorNote?: string;
}

const ManagementReport: React.FC<ManagementReportProps> = ({ donorData, setDonorData, setError, persona, onApplyChanges, onFinalizeConsultation, coordinatorNote }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    
    const data = donorData.management;

    useEffect(() => {
        // Only OPO coordinator should trigger auto-regeneration
        if (persona === 'opo') {
            const regenerateSummary = async () => {
                setIsRegenerating(true);
                try {
                    setError(null);
                    const newSummary = await generateReportSummary('management', donorData);
                    setDonorData(prev => ({
                        ...prev,
                        management: { ...prev.management, executiveSummary: newSummary }
                    }));
                } catch (error) {
                    console.error("Failed to regenerate summary", error);
                    setError("Failed to automatically regenerate the management summary. The AI service may be temporarily unavailable.");
                } finally {
                    setIsRegenerating(false);
                }
            };
            regenerateSummary();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [donorData.variables, persona]);


    const handleEditClick = () => {
        setIsModalOpen(true);
    };

    const handleModalSubmit = async (instructions: string) => {
        try {
            setError(null);
            const newSummary = await rewriteSection(data.executiveSummary, instructions);
            setDonorData(prevData => ({ 
                ...prevData, 
                management: { ...prevData.management, executiveSummary: newSummary }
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
        className="absolute top-0 right-0 mt-[-8px] mr-[-8px] p-1 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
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
                    <Section title="Executive Summary and Recommended Orders">
                        <div className="relative group">
                            {isRegenerating && (
                                <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex items-center justify-center rounded-md z-10">
                                    <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Regenerating summary with new data...</p>
                                </div>
                            )}
                            <div className="border-l-4 border-blue-500 pl-4 mb-6">
                                <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic">{data.executiveSummary}</p>
                            </div>
                            {persona !== 'transplant_center' && <AiEditButton onClick={handleEditClick} />}
                        </div>

                        {data.alert && (
                             <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-500/50 text-red-700 dark:text-red-300 px-4 py-3 rounded-md relative mb-6" role="alert">
                                <p className="font-bold">ALERT</p>
                                <p>{data.alert}</p>
                            </div>
                        )}
                        <div>
                            <h4 className="font-semibold text-lg mb-4 text-gray-700 dark:text-gray-300">Recommended Orders:</h4>
                            <div className="space-y-6">
                                {data.recommendedOrders.map((order, index) => (
                                    <div key={index}>
                                        <h5 className="font-semibold text-md text-gray-700 dark:text-gray-300">{index + 1}. {order.title}</h5>
                                        {order.rationale && <p className="text-sm text-gray-500 dark:text-gray-400 my-2"><span className="font-semibold">Rationale:</span> {order.rationale}</p>}
                                        {order.items && (
                                            <ul className="list-disc list-inside space-y-1 mt-2 text-gray-600 dark:text-gray-400">
                                                {order.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
                                            </ul>
                                        )}
                                        {order.options && order.options.map((option, optionIndex) => (
                                            <div key={optionIndex} className="mt-4 pl-4 border-l-2 border-gray-200 dark:border-gray-600">
                                                <h6 className="font-semibold">{option.title}</h6>
                                                <ul className="list-disc list-inside space-y-1 mt-2 text-gray-600 dark:text-gray-400">
                                                    {option.settings && option.settings.map((setting, settingIndex) => (
                                                        <li key={settingIndex}>
                                                            <span className="font-semibold">{setting.label}:</span> {setting.value}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                        {order.followUp && <p className="mt-2 text-gray-600 dark:text-gray-400"><span className="font-semibold">Follow-up:</span> {order.followUp}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Section>
                     {persona === 'consulting_doctor' && onFinalizeConsultation && onApplyChanges && (
                        <ConsultationActions 
                            onApplyChanges={onApplyChanges} 
                            onFinalize={onFinalizeConsultation}
                            coordinatorNote={coordinatorNote}
                        />
                    )}
                </Card>
            </div>
            
            <AiEditModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleModalSubmit}
                sectionTitle="Executive Summary"
                originalText={data.executiveSummary}
            />
        </>
    );
};

export default ManagementReport;
