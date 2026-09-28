import React, { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { UserRole, Persona, DonorData, UploadedFile, Recipient, ActiveConsult, RiskAlgorithmFinding, StatusColor, Comment, AppNotification } from './types';
import { DONOR_DATA_TEMPLATE } from './constants';
import { UPLOADED_FILES_2025_22206, DONOR_DATA_2025_22206 } from './data/donor-2025-22206';
import { parseDocument, runWorkflow } from './utils/gemini';
import { getPersonaInfo, personaToRoleMap } from './utils/personaUtils';

import LoginPage from './components/login/LoginPage';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBanner from './components/ErrorBanner';
import AdminLandingPage from './components/admin/AdminLandingPage';
import OpoLandingPage from './components/coordinator/OpoLandingPage';
import PersonaSelectionPage from './components/persona/PersonaSelectionPage';
import ConsultingDoctorLandingPage from './components/consultation/ConsultingDoctorLandingPage';
import ConsultationOfferPage from './components/consultation/ConsultationOfferPage';
import DonorDataView from './views/DonorDataView';
import TransplantCenterView from './views/TransplantCenterView';
import AiToolsView from './components/tools/AiToolsView';
import ConsultationBanner from './components/ConsultationBanner';
import GenerationStatusModal from './components/coordinator/GenerationStatusModal';
import NotificationContainer from './components/notifications/NotificationContainer';

type DonorCaseState = {
    [key: string]: {
        donorData: DonorData;
        uploadedFiles: UploadedFile[];
        consultationCompleted: boolean;
        coordinatorNote?: string;
    }
};

interface GenerationStatus {
    isOpen: boolean;
    message: string;
    step: number;
    totalSteps: number;
}

// Typing for localStorage collaboration data
type TypingStatus = { persona: Persona; timestamp: number };
type PresenceStatus = { persona: Persona, sessionId: string };


const App: React.FC = () => {
    const [userRole, setUserRole] = useState<UserRole | null>(null);
    const [persona, setPersona] = useState<Persona | null>(null);
    const sessionId = useRef(uuidv4()); // Unique ID for this browser session

    const [donorCases, setDonorCases] = useState<DonorCaseState>({
        "2025-22206": {
            donorData: DONOR_DATA_2025_22206,
            uploadedFiles: UPLOADED_FILES_2025_22206,
            consultationCompleted: false,
        }
    });
    const [activeDonorId, setActiveDonorId] = useState<string | null>(null);

    const [error, setError] = useState<string | null>(null);
    const [showPersonaSelection, setShowPersonaSelection] = useState(false);
    
    const [consultationRequested, setConsultationRequested] = useState(false);
    const [consultationAccepted, setConsultationAccepted] = useState(false);
    const [activeConsults, setActiveConsults] = useState<ActiveConsult[]>([]);
    
    const [generationStatus, setGenerationStatus] = useState<GenerationStatus>({ isOpen: false, message: '', step: 0, totalSteps: 0 });

    const [recipientsToRun, setRecipientsToRun] = useState<Recipient[]>([]);
    
    // --- Real-time Collaboration State ---
    const [comments, setComments] = useState<Comment[]>([]);
    const [typingUsers, setTypingUsers] = useState<Persona[]>([]);
    const [presentUsers, setPresentUsers] = useState<Persona[]>([]);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [notificationPermission, setNotificationPermission] = useState(Notification.permission);


    const activeCase = activeDonorId ? donorCases[activeDonorId] : null;

    // --- Collaboration Logic ---
    const addNotification = useCallback((message: string, author: Persona) => {
        setNotifications(prev => [...prev, { id: uuidv4(), message, author }]);
    }, []);

    const dismissNotification = useCallback((id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);
    
    const commentsLengthRef = useRef(comments.length);
    useEffect(() => {
        commentsLengthRef.current = comments.length;
    }, [comments]);


    // Effect to manage user presence
    useEffect(() => {
        if (!activeDonorId || !persona) return;

        const presenceKey = `matchmind_presence_${activeDonorId}`;

        const updateMyPresence = () => {
            try {
                const existingPresence: PresenceStatus[] = JSON.parse(sessionStorage.getItem(presenceKey) || '[]');
                const otherUsers = existingPresence.filter(p => p.sessionId !== sessionId.current);
                const myPresence: PresenceStatus = { persona, sessionId: sessionId.current };
                const newPresence = [...otherUsers, myPresence];
                sessionStorage.setItem(presenceKey, JSON.stringify(newPresence));
                setPresentUsers([...new Set(newPresence.map(p => p.persona))]); // Update local state
            } catch (e) { console.error("Error updating presence:", e); }
        };
        
        const removeMyPresence = () => {
             try {
                const existingPresence: PresenceStatus[] = JSON.parse(sessionStorage.getItem(presenceKey) || '[]');
                const newPresence = existingPresence.filter(p => p.sessionId !== sessionId.current);
                sessionStorage.setItem(presenceKey, JSON.stringify(newPresence));
                 // No need to set local state, as we are leaving
             } catch (e) { console.error("Error removing presence:", e); }
        };

        updateMyPresence();
        const interval = setInterval(updateMyPresence, 5000); // Re-assert presence every 5 seconds
        window.addEventListener('beforeunload', removeMyPresence);

        return () => {
            clearInterval(interval);
            removeMyPresence();
            window.removeEventListener('beforeunload', removeMyPresence);
        };

    }, [activeDonorId, persona]);


    // Effect to listen for storage events from other tabs
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (!activeDonorId || !persona) return;

            const commentsKey = `matchmind_comments_${activeDonorId}`;
            const typingKey = `matchmind_typing_${activeDonorId}`;
            const presenceKey = `matchmind_presence_${activeDonorId}`;

            if (event.key === commentsKey && event.newValue) {
                const newCommentsList: Comment[] = JSON.parse(event.newValue);
                if (newCommentsList.length > commentsLengthRef.current) {
                    const latestComment = newCommentsList[newCommentsList.length - 1];
                    if (latestComment && latestComment.author !== persona) {
                        const authorInfo = getPersonaInfo(latestComment.author);
                        const currentUserRole = personaToRoleMap[persona] ?? getPersonaInfo(persona).title;
                        
                        // Check if the current user is a recipient of the message
                        const isRecipient = latestComment.recipients.includes('All') || latestComment.recipients.includes(currentUserRole);

                        if(isRecipient) {
                            // In-app toast notification
                            addNotification(`New message from ${authorInfo.title}`, latestComment.author);

                            // Browser notification if tab is not visible
                            if (document.hidden && notificationPermission === 'granted') {
                                new Notification(`New Message in Case ${activeDonorId}`, {
                                    body: `${authorInfo.title}: ${latestComment.message.substring(0, 100)}...`,
                                    // A generic icon URL, in a real app this would be hosted
                                    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>💬</text></svg>'
                                });
                            }
                        }
                    }
                }
                setComments(newCommentsList);
            }

            if (event.key === typingKey && event.newValue) {
                const allTyping: Record<string, TypingStatus> = JSON.parse(event.newValue);
                const now = Date.now();
                const stillTyping = Object.values(allTyping)
                    .filter(t => (now - t.timestamp) < 2000) // User is typing if active in last 2s
                    .map(t => t.persona);
                setTypingUsers([...new Set(stillTyping)]);
            }

            if (event.key === presenceKey && event.newValue) {
                 const allPresent: PresenceStatus[] = JSON.parse(event.newValue);
                 setPresentUsers([...new Set(allPresent.map(p => p.persona))]);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [activeDonorId, addNotification, persona, notificationPermission]);

    // Effect to load initial collaboration state when a donor is selected
    useEffect(() => {
        if (activeDonorId) {
            // Request notification permission if not already granted or denied
            if (notificationPermission === 'default') {
                Notification.requestPermission().then(setNotificationPermission);
            }
            
            const commentsKey = `matchmind_comments_${activeDonorId}`;
            const storedComments = sessionStorage.getItem(commentsKey);
            if (storedComments) {
                setComments(JSON.parse(storedComments));
            } else {
                setComments([]);
            }
        } else {
            // Clear collaboration state when leaving a case
            setComments([]);
            setTypingUsers([]);
            setPresentUsers([]);
        }
    }, [activeDonorId, notificationPermission]);
    
    // Handlers to be passed down to child components
    const handleNewComment = (comment: Comment) => {
        if (!activeDonorId) return;
        const newComments = [...comments, comment];
        setComments(newComments);
        sessionStorage.setItem(`matchmind_comments_${activeDonorId}`, JSON.stringify(newComments));
    };

    const handleTyping = (isTyping: boolean) => {
        if (!activeDonorId || !persona) return;
        const typingKey = `matchmind_typing_${activeDonorId}`;
        const existingTyping: Record<string, TypingStatus> = JSON.parse(sessionStorage.getItem(typingKey) || '{}');
        
        if (isTyping) {
            existingTyping[persona] = { persona, timestamp: Date.now() };
        } else {
            delete existingTyping[persona];
        }
        sessionStorage.setItem(typingKey, JSON.stringify(existingTyping));
        // Also update local state to reflect own typing status change immediately
        const now = Date.now();
        const stillTyping = Object.values(existingTyping)
            .filter(t => (now - t.timestamp) < 2000)
            .map(t => t.persona);
        setTypingUsers([...new Set(stillTyping)]);
    };

    // --- End Collaboration Logic ---

    useEffect(() => {
        if (userRole && userRole !== 'admin') {
            setPersona(userRole);
        }
    }, [userRole]);
    
    const handleLoginSuccess = (role: UserRole) => {
        setUserRole(role);
        if (role === 'admin') setPersona('admin');
        else if (['opo', 'transplant_center', 'consulting_doctor'].includes(role)) setPersona(role);
        else setShowPersonaSelection(true);
    };
    
    const handleLogout = () => {
        if (activeDonorId) {
            // Clean up presence on logout
            const presenceKey = `matchmind_presence_${activeDonorId}`;
            const existingPresence: PresenceStatus[] = JSON.parse(sessionStorage.getItem(presenceKey) || '[]');
            const newPresence = existingPresence.filter(p => p.sessionId !== sessionId.current);
            sessionStorage.setItem(presenceKey, JSON.stringify(newPresence));
        }

        // Full reset and clear client-side storage
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.clear();
        }
        if (typeof localStorage !== 'undefined') {
            localStorage.clear();
        }

        // Full reset
        setUserRole(null);
        setPersona(null);
        setActiveDonorId(null);
        setConsultationRequested(false);
        setConsultationAccepted(false);
        setActiveConsults([]);
        setError(null);
        setGenerationStatus({ isOpen: false, message: '', step: 0, totalSteps: 0 });
    };

    const handleSwitchPersona = (p: Persona) => {
        setPersona(p);
        setActiveDonorId(null);
    };

    const handleSelectDonor = (donorId: string) => {
        if (!donorCases[donorId]) {
            setDonorCases(prev => ({ ...prev, [donorId]: { donorData: { ...DONOR_DATA_TEMPLATE, summary: { ...DONOR_DATA_TEMPLATE.summary, donorId } }, uploadedFiles: [], consultationCompleted: false } }));
        }
        setActiveDonorId(donorId);
    };
    
    const handleBackToHub = () => {
        setActiveDonorId(null);
        setRecipientsToRun([]);
    };
    
    const addFileToCase = useCallback((file: UploadedFile) => {
        if (!activeDonorId) return;
        setDonorCases(prev => ({ ...prev, [activeDonorId]: { ...prev[activeDonorId]!, uploadedFiles: [...prev[activeDonorId]!.uploadedFiles, file] } }));
    }, [activeDonorId]);

    const updateFileStatus = useCallback((id: string, status: UploadedFile['status'], data: Partial<UploadedFile> = {}) => {
        if (!activeDonorId) return;
        setDonorCases(prev => {
            const currentCase = prev[activeDonorId];
            if (!currentCase) return prev;
            return { ...prev, [activeDonorId]: { ...currentCase, uploadedFiles: currentCase.uploadedFiles.map(f => f.id === id ? { ...f, status, ...data } : f) } };
        });
    }, [activeDonorId]);
    
    const handleReportGenerated = (newData: Partial<DonorData>) => {
        if (!activeDonorId || !activeCase) return;
        const updatedDonorData = { ...activeCase.donorData, ...newData };
        setDonorCases(prev => ({ ...prev, [activeDonorId!]: { ...prev[activeDonorId!], donorData: updatedDonorData } }));
    };

    const handleConsultationRequest = async (note: string) => {
        if (!activeDonorId || !activeCase) return;
        
        setDonorCases(prev => ({ ...prev, [activeDonorId]: { ...activeCase, coordinatorNote: note } }));
        setError(null);
        setGenerationStatus({ isOpen: true, message: 'Initializing workflow...', step: 0, totalSteps: 6 });

        try {
            const results = await runWorkflow(
                'donor_report_workflow',
                { donorData: activeCase.donorData, coordinatorNote: note },
                (message, step, totalSteps) => {
                    setGenerationStatus({ isOpen: true, message, step, totalSteps });
                }
            );

            const lungResult = results.lung_json || {};
            const heartResult = results.heart_json?.heartAssessment || {};
            const kidneyResult = results.kidney_json?.kidneyAssessment || {};
            const liverResult = results.liver_json?.liverAssessment || {};
            const managementResult = results.management_plan_json?.managementReport || {};

            const parseLobeSummary = (summary: string) => {
                const rightMatch = summary.match(/Right Lung:\s*(.*?)(?=\s*Left Lung:|$)/i);
                const leftMatch = summary.match(/Left Lung:\s*(.*)/i);
                return {
                    right: rightMatch ? rightMatch[1].trim() : 'N/A',
                    left: leftMatch ? leftMatch[1].trim() : 'N/A',
                };
            };
            
            const newReportData: Partial<DonorData> = {
                summary: {
                    ...activeCase.donorData.summary,
                    generatedTimestamp: new Date().toISOString(),
                },
                lung: {
                    overview: {
                        saltSummary: {
                            classification: lungResult.lungDonationOverview?.saltSummaryClassification || 'Unknown',
                            details: lungResult.lungDonationOverview?.saltSummary || '',
                        },
                        geminiSummary: {
                            classification: lungResult.lungDonationOverview?.geminiSummaryClassification || 'Unknown',
                            details: lungResult.lungDonationOverview?.geminiSummary || '',
                        },
                    },
                    findings: {
                        summary: lungResult.donorLungFindings?.dominantPathologyStatement || '',
                        table: lungResult.donorLungFindings?.findingsTable || [],
                        lobeSummary: parseLobeSummary(lungResult.donorLungFindings?.lobeByLobeSummary || ''),
                    },
                    imagingAnalysis: lungResult.chronologicalImagingAnalysis || [],
                    saltAssessment: lungResult.saltAssessmentFindings?.findingsTable || [],
                },
                heart: {
                    overview: {
                        matchMindSummary: heartResult.summaries?.matchMindSummary || '',
                        geminiSummary: {
                            classification: heartResult.summaries?.geminiSummary?.classification || 'Unknown',
                            details: heartResult.summaries?.geminiSummary?.details || '',
                        },
                    },
                    riskAlgorithm: heartResult.heartRiskAlgorithmAssessmentFindings,
                },
                kidney: {
                    overview: {
                        matchMindSummary: kidneyResult.summaries?.matchMindSummary || '',
                        geminiSummary: {
                            classification: kidneyResult.summaries?.geminiSummary?.classification || 'Unknown',
                            details: kidneyResult.summaries?.geminiSummary?.details || '',
                        },
                    },
                    riskAlgorithm: kidneyResult.kidneyRiskAlgorithmAssessmentFindings,
                },
                liver: {
                     overview: {
                        liverDonationOverview: liverResult.liverDonationOverview?.mainSummary || '',
                        geminiSummary: {
                            classification: liverResult.liverDonationOverview?.geminiSummary?.classification || 'Unknown',
                            details: liverResult.liverDonationOverview?.geminiSummary?.details || '',
                        },
                    },
                    riskAlgorithm: liverResult.liverRiskAlgorithmAssessmentFindings,
                    dynamicViability: liverResult.dynamicViabilityAssessment ? [liverResult.dynamicViabilityAssessment] : [],
                    classification: liverResult.liverDonationOverview?.geminiSummary?.classification || 'Unknown',
                },
                management: {
                    ...activeCase.donorData.management,
                    executiveSummary: managementResult.executiveSummary || '',
                    recommendedOrders: managementResult.recommendedOrders || [],
                },
            };
            
            handleReportGenerated(newReportData);

            setTimeout(() => {
                setGenerationStatus({ isOpen: false, message: '', step: 0, totalSteps: 0 });
                setConsultationRequested(true);
                setActiveConsults(prev => [{ donorId: activeDonorId }, ...prev]);
            }, 1500);

        } catch (e: any) {
            setError(`Workflow failed: ${e.message}`);
            setGenerationStatus({ isOpen: false, message: '', step: 0, totalSteps: 0 });
        }
    };
    
    const handleAcceptConsult = () => {
        setConsultationRequested(false);
        setConsultationAccepted(true);
        setPersona('consulting_doctor');
        setActiveDonorId(activeConsults[0]?.donorId);
    };

    const handleApplyConsultationChanges = async (note: string) => {
        if (!activeDonorId) return;
        console.log("Applying physician changes with note:", note);
        setError("Physician changes workflow not connected yet.");
    };

    const handleFinalizeConsultation = () => {
        if (!activeDonorId || !activeCase) return;
        setDonorCases(prev => ({ ...prev, [activeDonorId]: { ...activeCase, consultationCompleted: true } }));
        setConsultationAccepted(false);
        setPersona('opo');
    };
    
    const handleSubmitToDonorNet = (caseId: string) => {
        if (!donorCases[caseId]) return;
        const timestamp = new Date().toISOString();
        setDonorCases(prev => ({
            ...prev,
            [caseId]: {
                ...prev[caseId]!,
                donorData: {
                    ...prev[caseId]!.donorData,
                    summary: {
                        ...prev[caseId]!.donorData.summary,
                        submittedToDonorNetTimestamp: timestamp
                    }
                }
            }
        }));
    };

    const handleRunMatch = (selectedRecipients: Recipient[]) => {
        setRecipientsToRun(selectedRecipients);
    };

    const renderContent = () => {
        if (!userRole) return <LoginPage onLogin={handleLoginSuccess} />;
        if (showPersonaSelection) return <PersonaSelectionPage userRole='admin' onSelectPersona={handleSwitchPersona} onLogout={handleLogout} />;
        if (persona === 'admin' && !activeDonorId) return <AdminLandingPage onSwitchPersona={handleSwitchPersona} />;
        if (persona === 'ai_tools') return <AiToolsView />;
        if (persona === 'opo' && !activeDonorId) return <OpoLandingPage onSelectDonor={handleSelectDonor} donorCases={donorCases} />;
        
        if (persona === 'transplant_center' && !activeDonorId) {
            setActiveDonorId("2025-22206");
            return null;
        }
        
        if (persona === 'consulting_doctor') {
            if (consultationRequested && !consultationAccepted) return <ConsultationOfferPage onAccept={handleAcceptConsult} onDecline={() => setConsultationRequested(false)} donorId={activeConsults[0]?.donorId ?? null} />;
            if (!activeDonorId) return <ConsultingDoctorLandingPage activeConsults={activeConsults} onSelectConsult={setActiveDonorId} />;
        }
        
        if (activeDonorId && activeCase && persona) {
             if (persona === 'transplant_center') {
                return <TransplantCenterView donorData={activeCase.donorData} recipientsToRun={recipientsToRun} onRunMatch={handleRunMatch} uploadedFiles={activeCase.uploadedFiles} />;
             }
            return <DonorDataView
                donorData={activeCase.donorData}
                setDonorData={(update) => {
                    if (!activeCase) return;
                    const newDonorData = typeof update === 'function' ? update(activeCase.donorData) : update;
                    if (newDonorData) handleReportGenerated(newDonorData);
                }}
                setError={setError}
                uploadedFiles={activeCase.uploadedFiles}
                onAddFile={addFileToCase}
                onUpdateFileStatus={updateFileStatus}
                onReportGenerated={(newData: DonorData) => handleReportGenerated(newData)}
                persona={persona}
                onConsultationRequested={handleConsultationRequest}
                onApplyChanges={handleApplyConsultationChanges}
                onFinalizeConsultation={handleFinalizeConsultation}
                onSubmitToDonorNet={handleSubmitToDonorNet}
                consultationCompleted={activeCase.consultationCompleted}
                coordinatorNote={activeCase.coordinatorNote}
                comments={comments}
                onNewComment={handleNewComment}
                typingUsers={typingUsers.filter(p => p !== persona)}
                onTyping={handleTyping}
                presentUsers={presentUsers.filter(p => p !== persona)}
            />;
        }

        return <p>Loading...</p>;
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
            <NotificationContainer notifications={notifications} onDismiss={dismissNotification} />
            <Header userRole={userRole} persona={persona} onLogout={handleLogout} onSwitchPersona={handleSwitchPersona} donorId={activeDonorId} onBack={handleBackToHub} presentUsers={presentUsers.filter(p => p !== persona)} />
            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
            {consultationRequested && persona === 'opo' && <ConsultationBanner onAccept={handleAcceptConsult} />}
            <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderContent()}
            </main>
            <GenerationStatusModal {...generationStatus} />
            {userRole && <Footer />}
        </div>
    );
};

export default App;
