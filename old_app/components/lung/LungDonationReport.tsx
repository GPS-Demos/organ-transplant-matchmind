import React, { useState, useEffect } from 'react';
import Card from '../Card';
import Section from '../Section';
import StatusIndicator from '../StatusIndicator';
import AiEditModal from '../AiEditModal';
import { DonorData, Persona, ReportType } from '../../types';
import { rewriteSection, generateReportSummary } from '../../utils/gemini';

interface LungDonationReportProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
    setError: (message: string | null) => void;
    persona: Persona;
}

interface EditableSection {
    path: (string | number)[];
    title: string;
    content: string;
}

const LungDonationReport: React.FC<LungDonationReportProps> = ({ donorData, setDonorData, setError, persona }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSection, setEditingSection] = useState<EditableSection | null>(null);
    const [isRegenerating, setIsRegenerating] = useState(false);
    
    const data = donorData.lung;
    const saltData = data.saltAssessment;

    useEffect(() => {
        const regenerateSummary = async () => {
            setIsRegenerating(true);
            try {
                setError(null);
                const newSummary = await generateReportSummary('lung', donorData);
                setDonorData(prev => ({
                    ...prev,
                    lung: { ...prev.lung, overview: { ...prev.lung.overview, geminiSummary: { ...prev.lung.overview.geminiSummary, details: newSummary } } }
                }));
            } catch (error) {
                console.error("Failed to regenerate lung summary", error);
                setError("Failed to automatically regenerate the lung summary. The AI service may be temporarily unavailable.");
            } finally {
                setIsRegenerating(false);
            }
        };
        regenerateSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [donorData.variables]);

    const handleEditClick = (path: (string | number)[], title: string) => {
        let content: any = data;
        path.forEach(p => { content = content[p]; });
        setEditingSection({ path, title, content });
        setIsModalOpen(true);
    };

    const handleModalSubmit = async (instructions: string) => {
        if (!editingSection) return;
        try {
            setError(null);
            const newContent = await rewriteSection(editingSection.content, instructions);
            
            setDonorData(prevData => {
                const newData = JSON.parse(JSON.stringify(prevData)); // Deep copy
                let target = newData.lung;
                const lastKey = editingSection.path[editingSection.path.length - 1];
                for (let i = 0; i < editingSection.path.length - 1; i++) {
                    target = target[editingSection.path[i]];
                }
                target[lastKey] = newContent;
                return newData;
            });

        } catch (error) {
            console.error("Failed to update section:", error);
            setError("There was an error updating the section. The AI service may be unavailable or the request could not be completed.");
        } finally {
            setIsModalOpen(false);
            setEditingSection(null);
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
                    <Section title="Lung Donor Overview">
                        <div className="space-y-6">
                            <div className="relative group">
                                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    SALT Summary Classification: <span className="font-bold text-yellow-600 dark:text-yellow-400">{data.overview.saltSummary.classification}</span>
                                </h4>
                                <div className="border-l-4 border-yellow-500 pl-4 pr-8">
                                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{data.overview.saltSummary.details}</p>
                                </div>
                                {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick(['overview', 'saltSummary', 'details'], 'SALT Summary')} />}
                            </div>
                             <div className="relative group">
                                {isRegenerating && (
                                    <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex items-center justify-center rounded-md z-10">
                                        <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Regenerating summary with new data...</p>
                                    </div>
                                )}
                                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    Gemini Summary Classification: <span className="font-bold text-yellow-600 dark:text-yellow-400">{data.overview.geminiSummary.classification}</span>
                                </h4>
                                <div className="border-l-4 border-blue-500 pl-4 pr-8">
                                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{data.overview.geminiSummary.details}</p>
                                </div>
                                {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick(['overview', 'geminiSummary', 'details'], 'Gemini Summary')} />}
                            </div>
                        </div>
                    </Section>
                </Card>
                
                <Card>
                    <Section title="Donor Lung Findings">
                        <div className="relative group mb-6">
                             <p className="text-gray-600 dark:text-gray-400 pr-8">{data.findings.summary}</p>
                             {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick(['findings', 'summary'], 'Findings Summary')} />}
                        </div>
                        <div className="overflow-x-auto mb-6 border border-gray-200 dark:border-gray-700 rounded-lg">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Assessment Component</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pulmonary Edema</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Atelectasis</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pneumonia</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Lung Contusion</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {data.findings.table.map((row: any, index: number) => (
                                        <tr key={index}>
                                            <td className="px-4 py-4 font-medium text-gray-800 dark:text-gray-200 align-top">{row.component}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top">{row.edema || <div className="flex justify-start"><StatusIndicator color={row.edemaStatus || 'none'} /></div>}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top">{row.atelectasis || <div className="flex justify-start"><StatusIndicator color={row.atelectasisStatus || 'none'} /></div>}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top">{row.pneumonia || <div className="flex justify-start"><StatusIndicator color={row.pneumoniaStatus || 'none'} /></div>}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top">{row.contusion || <div className="flex justify-start"><StatusIndicator color={row.contusionStatus || 'none'} /></div>}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mb-6">
                             <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Final Lobe-by-Lobe Summary</h4>
                             <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
                                 <li className="relative group"><span className="font-semibold">Right Lung:</span> {data.findings.lobeSummary.right} {persona !== 'transplant_center' && <div className="inline-block"><AiEditButton onClick={() => handleEditClick(['findings', 'lobeSummary', 'right'], 'Right Lung Summary')} /></div>}</li>
                                 <li className="relative group"><span className="font-semibold">Left Lung:</span> {data.findings.lobeSummary.left} {persona !== 'transplant_center' && <div className="inline-block"><AiEditButton onClick={() => handleEditClick(['findings', 'lobeSummary', 'left'], 'Left Lung Summary')} /></div>}</li>
                             </ul>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Chronological Imaging Analysis</h4>
                        <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                             <table className="min-w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Study Date & Time</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Radiologist's Report</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">AI VISION Interpretation</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Study Conclusion</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {data.imagingAnalysis.map((item: any, index: number) => (
                                        <tr key={index}>
                                            {/* FIX: Changed 'item.date' to 'item.dateTime' and formatted the ISO string for display. */}
                                            <td className="px-4 py-4 align-top text-gray-800 dark:text-gray-200"><span className="font-semibold">{item.study}</span><br/>{new Date(item.dateTime).toLocaleString()}</td>
                                            <td className="px-4 py-4 align-top whitespace-pre-wrap text-gray-600 dark:text-gray-400">{item.radiologistReport}</td>
                                            <td className="px-4 py-4 align-top text-gray-600 dark:text-gray-400">{item.aiVisionInterpretation}</td>
                                            <td className="px-4 py-4 align-top relative group text-gray-600 dark:text-gray-400">{item.conclusion} {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick(['imagingAnalysis', index, 'conclusion'], `Conclusion for ${item.study}`)} />}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </Card>

                <Card>
                    <Section title="SALT Assessment Findings">
                        <p className="mb-4 text-gray-600 dark:text-gray-400">The SALT Assessment Classification is <span className="font-bold text-yellow-600 dark:text-yellow-400">YELLOW</span>, triggered by rule **YELLOW-2**.</p>
                        <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">No.</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Characteristic</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Value</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Classification</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {saltData.map((item: any) => (
                                        <tr key={item.no}>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.no}</td>
                                            <td className="px-4 py-4 font-medium text-gray-800 dark:text-gray-200">{item.characteristic}</td>
                                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.value}</td>
                                            <td className="px-4 py-4"><StatusIndicator color={item.classification} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </Card>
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

export default LungDonationReport;
