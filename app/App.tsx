import React, { useState, useEffect, useCallback } from 'react';
import { DonorData, UploadedFile, UserRole, Persona, Recipient, ActiveConsult } from './types';
import { DONOR_DATA_2025_22206, UPLOADED_FILES_2025_22206 } from './data/donor-2025-22206';
import { DONOR_DATA_TEMPLATE } from './constants';
import { runAiTool, extractDataFromFile } from './utils/gemini';
import { mergeDonorData, ExtractedData } from './utils/dataMerger';

import AuthWrapper from './components/AuthWrapper';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBanner from './components/ErrorBanner';
import GenerationStatusModal from './components/coordinator/GenerationStatusModal';
import ConsultationBanner from './components/ConsultationBanner';
import OpoLandingPage from './components/coordinator/OpoLandingPage';
import DonorDataView from './views/DonorDataView';
import AiToolsView from './components/tools/AiToolsView';
import AdminLandingPage from './components/admin/AdminLandingPage';
import ConsultingDoctorLandingPage from './components/consultation/ConsultingDoctorLandingPage';
import ConsultationOfferPage from './components/consultation/ConsultationOfferPage';
import TransplantCenterView from './views/TransplantCenterView';
import OrganSelectionPage from './components/transplant/OrganSelectionPage';


type DonorCase = {
    donorData: DonorData;
    uploadedFiles: UploadedFile[];
};

const App: React.FC = () => {
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const [persona, setPersona] = useState<Persona | null>(null);

    const [allDonorCases, setAllDonorCases] = useState<Record<string, DonorCase>>({
        '2025-22206': { donorData: DONOR_DATA_2025_22206, uploadedFiles: UPLOADED_FILES_2025_22206 }
    });
    const [activeDonorId, setActiveDonorId] = useState<string | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingStatus, setProcessingStatus] = useState({ step: 0, totalSteps: 1, message: '' });
    
    // Consultation Workflow State
    const [consultationState, setConsultationState] = useState<'idle' | 'requested' | 'offered' | 'active'>('idle');
    const [activeConsults, setActiveConsults] = useState<ActiveConsult[]>([]);
    const [coordinatorNote, setCoordinatorNote] = useState<string | undefined>();
    const [consultationCompleted, setConsultationCompleted] = useState(false);
    
    // Transplant Center State
    const [recipientsToRun, setRecipientsToRun] = useState<Recipient[]>([]);
    
    const activeCase = activeDonorId ? allDonorCases[activeDonorId] : null;

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(null), 8000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    // Initialize with OPO role as default after authentication
    useEffect(() => {
        if (!userRole) {
            setUserRole('opo');
            setPersona('opo');
        }
    }, [userRole]);
    
    const handleLogout = () => {
        setUserRole(null);
        setPersona(null);
        setActiveDonorId(null);
        setConsultationState('idle');
        setRecipientsToRun([]);
    };
    
    const switchPersona = (newPersona: Persona) => {
        setPersona(newPersona);
        setActiveDonorId(null);
        setRecipientsToRun([]);
    };

    const handleSelectDonor = (donorId: string) => {
        if (!allDonorCases[donorId]) {
            setAllDonorCases(prev => ({
                ...prev,
                [donorId]: {
                    donorData: { ...DONOR_DATA_TEMPLATE, summary: { ...DONOR_DATA_TEMPLATE.summary, donorId } },
                    uploadedFiles: []
                }
            }));
        }
        setActiveDonorId(donorId);
    };
    
    const handleBackToLanding = () => {
        setActiveDonorId(null);
        setRecipientsToRun([]);
        setConsultationState('idle');
        setCoordinatorNote(undefined);
        setConsultationCompleted(false);
    };

    const updateFileStatus = useCallback((fileId: string, status: UploadedFile['status'], data: Partial<UploadedFile> = {}) => {
        if (!activeDonorId) return;
        setAllDonorCases(prev => {
            const caseData = prev[activeDonorId];
            if (!caseData) return prev;
            
            const updatedFiles = caseData.uploadedFiles.map(f =>
                f.id === fileId ? { ...f, status, ...data } : f
            );

            return { ...prev, [activeDonorId]: { ...caseData, uploadedFiles: updatedFiles } };
        });
    }, [activeDonorId]);

    const handleAddFile = useCallback(async (file: UploadedFile) => {
        if (!activeDonorId) return;

        // Add file to state immediately with 'pending' status
        setAllDonorCases(prev => {
            const caseData = prev[activeDonorId];
            if (!caseData || caseData.uploadedFiles.some(f => f.id === file.id)) return prev;
            return {
                ...prev,
                [activeDonorId]: {
                    ...caseData,
                    uploadedFiles: [...caseData.uploadedFiles, file]
                }
            };
        });

        try {
            updateFileStatus(file.id, 'processing', { description: 'Starting analysis...' });
            
            // This now calls the new, robust extraction pipeline
            const extractedData = await extractDataFromFile(
                file.file,
                (progress) => {
                    // This callback provides real-time, per-page progress updates
                    updateFileStatus(file.id, 'processing', {
                        description: `Analyzing page ${progress.processedPages} of ${progress.totalPages}...`,
                        processedPages: progress.processedPages,
                        totalPages: progress.totalPages,
                    });
                }
            );

            if (!extractedData) {
                throw new Error("AI could not extract any data from the document.");
            }

            updateFileStatus(file.id, 'processing', { description: 'Merging data...' });
            
            setAllDonorCases(prev => {
                const caseData = prev[activeDonorId];
                if (!caseData) return prev;
                const updatedData = mergeDonorData(caseData.donorData, extractedData);
                return { ...prev, [activeDonorId]: { ...caseData, donorData: updatedData } };
            });

            updateFileStatus(file.id, 'success', { progress: 100, description: 'Data extracted successfully.' });

        } catch (err) {
            console.error('File processing error:', err);
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to process file ${file.file.name}: ${errorMessage}`);
            updateFileStatus(file.id, 'error', { error: errorMessage });
        }
    }, [activeDonorId, updateFileStatus]);
    
    const setActiveDonorData = (data: DonorData | ((prevData: DonorData) => DonorData)) => {
        if (!activeDonorId) return;
        setAllDonorCases(prev => {
            const caseData = prev[activeDonorId];
            if (!caseData) return prev;
            const newData = typeof data === 'function' ? data(caseData.donorData) : data;
            return { ...prev, [activeDonorId]: { ...caseData, donorData: newData }};
        });
    };

    const handleReportGenerated = (newData: DonorData) => {
        setActiveDonorData(newData);
    };

    const handleConsultationRequested = async (note: string) => {
        if (!activeDonorId) return;
        
        setCoordinatorNote(note);
        setIsProcessing(true);
        
        try {
            setProcessingStatus({ step: 1, totalSteps: 5, message: 'Analyzing donor variables and history...' });
            
            let currentData = allDonorCases[activeDonorId]!.donorData;
            
            const [lungData, heartData, kidneyData, liverData, managementData] = await Promise.all([
                runAiTool<{ overview: { geminiSummary: { details: string } } }>('lung_analyzer_tool', currentData).then(d => { setProcessingStatus({ step: 2, totalSteps: 5, message: 'Generating Lung Assessment...' }); return d; }),
                runAiTool<{ overview: string, riskAlgorithm: any[] }>('heart_analyzer_tool', currentData).then(d => { setProcessingStatus({ step: 2, totalSteps: 5, message: 'Generating Heart Assessment...' }); return d; }),
                runAiTool<{ overview: string, riskAlgorithm: any[] }>('kidney_analyzer_tool', currentData).then(d => { setProcessingStatus({ step: 3, totalSteps: 5, message: 'Generating Kidney Assessment...' }); return d; }),
                runAiTool<{ overview: string, riskAlgorithm: any[], dynamicViability: any[] }>('liver_analyzer_tool', currentData).then(d => { setProcessingStatus({ step: 3, totalSteps: 5, message: 'Generating Liver Assessment...' }); return d; }),
                runAiTool<DonorData['management']>('management_planner_tool', { ...currentData, coordinatorNote: note }).then(d => { setProcessingStatus({ step: 4, totalSteps: 5, message: 'Generating Management Plan...' }); return d; })
            ]);

            const updatedData = { ...currentData };
            if (lungData) updatedData.lung.overview.geminiSummary.details = lungData.overview.geminiSummary.details;
            if (heartData) updatedData.heart = heartData;
            if (kidneyData) updatedData.kidney = kidneyData;
            if (liverData) updatedData.liver = liverData;
            if (managementData) updatedData.management = managementData;
            
            setProcessingStatus({ step: 5, totalSteps: 5, message: 'Finalizing report...' });
            const finalAssembly = await runAiTool<{ summary: Partial<DonorData['summary']>, management: Partial<DonorData['management']> }>('final_report_assembler_tool', updatedData);

            if (finalAssembly?.management?.executiveSummary) updatedData.management.executiveSummary = finalAssembly.management.executiveSummary;
            if (finalAssembly?.summary) updatedData.summary = { ...updatedData.summary, ...finalAssembly.summary };

            setActiveDonorData(updatedData);
            setConsultationState('requested');

            setTimeout(() => setIsProcessing(false), 1000);
            
        } catch (err) {
            console.error(err);
            setError("Failed to generate the full report. The AI service may be unavailable.");
            setIsProcessing(false);
        }
    };
    
    const handlePhysicianAcceptsConsult = () => {
        if (!activeDonorId) return;
        setConsultationState('active');
        setPersona('consulting_doctor');
        setActiveConsults(prev => [...prev, { donorId: activeDonorId }]);
    };
    
    const handleSelectConsult = (donorId: string) => {
        setActiveDonorId(donorId);
        setConsultationState('active');
    };
    
    const handleApplyChanges = async (note: string) => {
        if (!activeCase) return;
        setIsProcessing(true);
        setProcessingStatus({ step: 1, totalSteps: 1, message: 'Applying physician recommendations...' });
        try {
            const updatedManagement = await runAiTool<DonorData['management']>('management_rewriter_tool', {
                management: activeCase.donorData.management,
                instructions: note
            });
            if (updatedManagement) {
                setActiveDonorData(prev => ({ ...prev, management: updatedManagement }));
            }
        } catch (err) {
            console.error(err);
            setError("Failed to apply changes via AI. Please check the service status.");
        } finally {
            setTimeout(() => setIsProcessing(false), 500);
        }
    };
    
    const handleFinalizeConsultation = () => {
        setConsultationCompleted(true);
        setPersona('opo'); // Switch view back to OPO
        setConsultationState('idle'); // OPO can now take over
    };

    const handleSubmitToDonorNet = (caseId: string) => {
        setActiveDonorData(prev => ({
            ...prev,
            summary: {
                ...prev.summary,
                submittedToDonorNetTimestamp: new Date().toISOString()
            }
        }));
    };

    const handleRunMatch = (selectedRecipients: Recipient[]) => {
        setRecipientsToRun(selectedRecipients);
    };

    const handleOrganSelectionComplete = (donorId: string, matchRunId: string) => {
        const newDonorData = { ...DONOR_DATA_2025_22206 };
        newDonorData.summary.donorId = donorId;
        newDonorData.summary.matchId = matchRunId;

        setAllDonorCases(prev => ({
            ...prev,
            [donorId]: {
                donorData: newDonorData,
                uploadedFiles: UPLOADED_FILES_2025_22206
            }
        }));
        setActiveDonorId(donorId);
    };

    // --- RENDER LOGIC ---

    const renderContent = () => {
        if (!userRole) {
            return null; // AuthWrapper will handle showing the sign-in UI
        }
        if (persona === 'admin' && !activeDonorId) {
            return <AdminLandingPage onSwitchPersona={switchPersona} />;
        }
        
        if (persona === 'ai_tools') {
            return <AiToolsView />;
        }

        if (persona === 'opo' && !activeDonorId) {
            return <OpoLandingPage onSelectDonor={handleSelectDonor} donorCases={allDonorCases} />;
        }

        if (persona === 'consulting_doctor' && !activeDonorId) {
            if (consultationState === 'offered') {
                return <ConsultationOfferPage onAccept={handlePhysicianAcceptsConsult} onDecline={handleLogout} donorId={coordinatorNote ? '2025-22206' : null} />;
            }
            return <ConsultingDoctorLandingPage activeConsults={activeConsults} onSelectConsult={handleSelectConsult} />;
        }
        
        if (persona === 'transplant_center' && !activeDonorId) {
            return <OrganSelectionPage onSelectionComplete={handleOrganSelectionComplete} />;
        }

        if (activeCase) {
             if (persona === 'transplant_center') {
                return <TransplantCenterView 
                    donorData={activeCase.donorData} 
                    recipientsToRun={recipientsToRun} 
                    onRunMatch={handleRunMatch}
                    uploadedFiles={activeCase.uploadedFiles}
                />;
            }
            return <DonorDataView
                donorData={activeCase.donorData}
                setDonorData={setActiveDonorData as any}
                setError={setError}
                uploadedFiles={activeCase.uploadedFiles}
                onAddFile={handleAddFile}
                onUpdateFileStatus={updateFileStatus}
                onReportGenerated={handleReportGenerated}
                persona={persona as Persona}
                onConsultationRequested={handleConsultationRequested}
                onSubmitToDonorNet={handleSubmitToDonorNet}
                onApplyChanges={handleApplyChanges}
                onConsultationFinalized={handleFinalizeConsultation}
                consultationCompleted={consultationCompleted}
                coordinatorNote={coordinatorNote}
            />;
        }

        return <p>No active case selected.</p>;
    };

    return (
        <AuthWrapper>
            <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
                <Header
                    userRole={userRole}
                    persona={persona}
                    onLogout={handleLogout}
                    onSwitchPersona={switchPersona}
                    donorId={activeDonorId}
                    onBack={handleBackToLanding}
                />
                {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
                {consultationState === 'requested' && userRole === 'opo' && (
                    <ConsultationBanner onAccept={() => setConsultationState('offered')} />
                )}
                <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {renderContent()}
                </main>
                <Footer />
                <GenerationStatusModal isOpen={isProcessing} {...processingStatus} />
            </div>
        </AuthWrapper>
    );
};

export default App;
