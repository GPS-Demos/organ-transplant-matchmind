import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DonorData, Recipient, MatchResult } from '../../types';
import { runMatch } from '../../utils/matchingProcessor';
import RecipientResultsTable from './RecipientResultsTable';
import ImmunologyReport from '../matching/ImmunologyReport';
import SizingReport from '../matching/SizingReport';
import TabButton from '../TabButton';

interface MatchingRunPageProps {
    donorData: DonorData;
    recipients: Recipient[];
}

type ReportTab = 'immunology' | 'sizing';
type MatchView = 'summary' | 'details';

const MatchingRunPage: React.FC<MatchingRunPageProps> = ({ donorData, recipients }) => {
    const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
    const [view, setView] = useState<MatchView>('summary');
    const [selectedIdsForDetails, setSelectedIdsForDetails] = useState<Set<string>>(new Set());
    
    // State for the detailed view
    const [activeRecipientId, setActiveRecipientId] = useState<string | null>(null);
    const [activeReportTab, setActiveReportTab] = useState<ReportTab>('immunology');
    const [isRecipientSelectorOpen, setIsRecipientSelectorOpen] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const recipientSelectorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let active = true;
        const processMatches = async () => {
            setIsLoading(true);
            const results = await runMatch(donorData, recipients);
            if (active) {
                setMatchResults(results);
                setIsLoading(false);
            }
        };
        
        processMatches();
        return () => {
            active = false;
        };
    }, [donorData, recipients]);
    
    // Pre-select the first recipient when results are loaded
    useEffect(() => {
        if (matchResults.length > 0 && selectedIdsForDetails.size === 0) {
            setSelectedIdsForDetails(new Set([matchResults[0].recipient.id]));
        }
    }, [matchResults, selectedIdsForDetails.size]);


    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (recipientSelectorRef.current && !recipientSelectorRef.current.contains(event.target as Node)) {
                setIsRecipientSelectorOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleToggleRecipient = (id: string) => {
        setSelectedIdsForDetails(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleRunFullReports = () => {
        if (selectedIdsForDetails.size > 0) {
            const firstId = Array.from(selectedIdsForDetails)[0];
            setActiveRecipientId(firstId);
            setView('details');
        }
    };

    const selectedMatchResultsForDetails = useMemo(() => {
        // Preserve the original selection order
        return matchResults.filter(r => selectedIdsForDetails.has(r.recipient.id));
    }, [matchResults, selectedIdsForDetails]);

    const activeMatchResult = useMemo(() => {
        return selectedMatchResultsForDetails.find(r => r.recipient.id === activeRecipientId);
    }, [selectedMatchResultsForDetails, activeRecipientId]);


    const handleEditSection = async (path: (string|number)[], title: string, content: string, instructions: string) => {
        console.log("AI Edit requested for:", { path, title, instructions });
        alert("AI editing is not implemented in this view for the demo.");
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="mt-4 text-slate-600 dark:text-slate-300 font-medium">Running Match Analysis...</p>
                </div>
            </div>
        );
    }
    
    if (view === 'details' && activeMatchResult) {
        return (
            <div>
                 <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                    <button onClick={() => setView('summary')} className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" /></svg>
                        Back to Summary
                    </button>
                    
                    <div className="relative" ref={recipientSelectorRef}>
                         <button
                            type="button"
                            onClick={() => setIsRecipientSelectorOpen(prev => !prev)}
                            className="flex items-center space-x-2 text-lg font-semibold text-gray-800 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                            <span>Viewing Report for: <span className="text-blue-600 dark:text-blue-400">{activeMatchResult.recipient.name}</span></span>
                            <svg className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${isRecipientSelectorOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        </button>

                         {isRecipientSelectorOpen && (
                            <div className="absolute z-10 mt-2 w-72 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 dark:ring-gray-600 focus:outline-none origin-top-right right-0">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                    {selectedMatchResultsForDetails.map(result => (
                                         <button
                                            key={result.recipient.id}
                                            onClick={() => {
                                                setActiveRecipientId(result.recipient.id);
                                                setActiveReportTab('immunology');
                                                setIsRecipientSelectorOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2 text-sm flex justify-between items-center ${
                                                activeRecipientId === result.recipient.id
                                                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-900 dark:text-blue-200'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                            }`}
                                            role="menuitem"
                                        >
                                            <span>{result.recipient.name}</span>
                                            {activeRecipientId === result.recipient.id && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 dark:text-blue-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                 </div>
    
                <div>
                     <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Report Tabs">
                            <TabButton
                                onClick={() => setActiveReportTab('immunology')}
                                isActive={activeReportTab === 'immunology'}
                            >
                                Immunology Report
                            </TabButton>
                             <TabButton
                                onClick={() => setActiveReportTab('sizing')}
                                isActive={activeReportTab === 'sizing'}
                            >
                                Sizing Report
                            </TabButton>
                        </nav>
                    </div>

                    <div>
                        {activeReportTab === 'immunology' && (
                            <ImmunologyReport 
                                immunologyData={activeMatchResult.immunology} 
                                onEditSection={handleEditSection}
                                setError={(msg) => console.error(msg)}
                            />
                        )}
                        {activeReportTab === 'sizing' && (
                            <SizingReport sizingData={activeMatchResult.sizing} />
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <RecipientResultsTable 
                results={matchResults}
                selectedRecipientIds={selectedIdsForDetails}
                onToggleRecipient={handleToggleRecipient}
                onRunFullReports={handleRunFullReports}
            />
        </div>
    );
};

export default MatchingRunPage;