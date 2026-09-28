import React, { useState, useEffect, useMemo, useRef } from 'react';
import Card from '../Card';
import Section from '../Section';
import { Recipient, DonorData } from '../../types';
import { TRANSPLANT_CENTER_RECIPIENTS, UNOS_MATCH_RUN_ORDER } from '../../constants';

interface RecipientHubProps {
    onRunMatch: (selectedRecipients: Recipient[]) => void;
    donorData: DonorData;
}

const HlaIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-purple-600"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5c-1.5 2-1.5 4.5 0 6.5s1.5 4.5 0 6.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 5c1.5 2 1.5 4.5 0 6.5s-1.5 4.5 0 6.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 8h4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 16h4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11.75h.01" />
    </svg>
);

const SabIcon = ({ className }: { className?: string }) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-teal-600"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5h-3v-3" />
    </svg>
);


const RecipientListItem: React.FC<{
    recipient: Recipient;
    isSelected: boolean;
    onToggle: (id: string) => void;
}> = ({ recipient, isSelected, onToggle }) => {
    return (
        <tr
            onClick={() => onToggle(recipient.id)}
            className={`border-b border-gray-200 dark:border-gray-700 last:border-b-0 cursor-pointer ${isSelected ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
        >
            <td className="px-4 py-3">
                 <div className={`w-5 h-5 rounded flex items-center justify-center ${isSelected ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-500'}`}>
                    {isSelected && (
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    )}
                </div>
                 <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggle(recipient.id)}
                    className="sr-only"
                />
            </td>
            <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{recipient.name}</td>
            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{recipient.age}</td>
            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{recipient.sex}</td>
            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{recipient.bloodType}</td>
            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{recipient.height} cm / {recipient.weight} kg</td>
            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{recipient.ptlc.toFixed(1)} L</td>
            <td className="px-4 py-3 text-center">
                <HlaIcon className={`h-6 w-6 mx-auto ${!recipient.hasHlaData ? 'opacity-20' : 'text-purple-600 dark:text-purple-400'}`} />
            </td>
            <td className="px-4 py-3 text-center">
                <SabIcon className={`h-6 w-6 mx-auto ${!recipient.hasSabData ? 'opacity-20' : 'text-teal-600 dark:text-teal-400'}`} />
            </td>
        </tr>
    );
};


const RecipientHub: React.FC<RecipientHubProps> = ({ onRunMatch, donorData }) => {
    const [dataStage, setDataStage] = useState<'initial' | 'loading' | 'selection'>('initial');
    const [selectedRecipientIds, setSelectedRecipientIds] = useState<Set<string>>(new Set());

    const sortedRecipients = useMemo(() => {
        const recipientMap = new Map(TRANSPLANT_CENTER_RECIPIENTS.map(r => [r.id, r]));
        return UNOS_MATCH_RUN_ORDER
            .map(id => recipientMap.get(id))
            .filter((r): r is Recipient => r !== undefined);
    }, []);

    useEffect(() => {
        if (dataStage === 'selection' && sortedRecipients.length > 0) {
            setSelectedRecipientIds(new Set([sortedRecipients[0].id]));
        }
    }, [dataStage, sortedRecipients]);

    const areAllSelected = selectedRecipientIds.size === sortedRecipients.length && sortedRecipients.length > 0;

    const handleToggleRecipient = (id: string) => {
        setSelectedRecipientIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        if (areAllSelected) {
            setSelectedRecipientIds(new Set());
        } else {
            setSelectedRecipientIds(new Set(sortedRecipients.map(r => r.id)));
        }
    };

    const handleSelectTop10 = () => {
        const top10Ids = sortedRecipients.slice(0, 10).map(r => r.id);
        setSelectedRecipientIds(new Set(top10Ids));
    };

    const handleRunMatchClick = () => {
        const selectedRecipients = sortedRecipients.filter(r => selectedRecipientIds.has(r.id));
        onRunMatch(selectedRecipients);
    };

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleStartSync = () => {
        setDataStage('loading');
        setTimeout(() => {
            setDataStage('selection');
        }, 2500); // Simulate network delay
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleStartSync();
        }
    };
    
    const HeaderInfo = () => (
        <div className="text-center mb-6 pb-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center space-x-2">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Donor ID: </span>
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 mr-4">{donorData.summary.donorId}</span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Match Run: </span>
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{donorData.summary.matchId}</span>
            <span className="ml-3 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                Demo Simulation
            </span>
        </div>
    );
    
    const DataAcquisitionStage: React.FC<{ onSync: () => void }> = ({ onSync }) => (
        <Card>
            <Section title="Load Recipient List">
                <HeaderInfo />
                <div className="text-center max-w-2xl mx-auto py-8">
                    <p className="text-gray-600 dark:text-gray-300 mb-8">
                        To begin the matching process, please load your center's active transplant list. You can sync directly with your cloud database or upload a file manually.
                    </p>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileInputChange}
                        accept=".csv,.xls,.xlsx"
                        className="hidden"
                    />
                    <div className="space-y-4 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-6">
                        <button
                            type="button"
                            onClick={onSync}
                            className="w-full h-full p-6 text-center border rounded-lg shadow-sm transition-all duration-200 flex flex-col items-center justify-center space-y-4 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">Sync with Cloud</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">Recommended for live data</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full h-full p-6 text-center border rounded-lg shadow-sm transition-all duration-200 flex flex-col items-center justify-center space-y-4 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">Manual Upload List</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">Supports .csv, .xls</span>
                        </button>
                    </div>
                </div>
            </Section>
        </Card>
    );

    const LoadingStage: React.FC = () => (
        <Card>
            <Section title="Loading Recipient List">
                <HeaderInfo />
                <div className="flex justify-center items-center h-64 flex-col">
                    <svg className="animate-spin h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="mt-4 text-slate-600 dark:text-slate-300 font-medium">Syncing with Transplant Center database...</p>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Please wait while we securely retrieve the active recipient list.</p>
                </div>
            </Section>
        </Card>
    );

    if (dataStage === 'initial') {
        return <DataAcquisitionStage onSync={handleStartSync} />;
    }
    if (dataStage === 'loading') {
        return <LoadingStage />;
    }
    
    return (
        <Card>
            <Section title="Select Recipients for Matching">
                 <HeaderInfo />
                 <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Your recipient list has been loaded in the official UNOS match run order. Please select the candidates you wish to evaluate.
                </p>

                <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {selectedRecipientIds.size} of {sortedRecipients.length} recipients selected
                    </p>
                    <div className="flex items-center space-x-4">
                        <button
                            type="button"
                            onClick={handleSelectTop10}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                            title="Select the first 10 recipients"
                        >
                            Select Top 10
                        </button>
                        <button
                            type="button"
                            onClick={handleSelectAll}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            {areAllSelected ? 'Deselect All' : 'Select All'}
                        </button>
                    </div>
                </div>

                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-left">
                                <tr>
                                    <th className="px-4 py-3 w-12"></th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Name</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Age</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Sex</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">ABO</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">Ht / Wt</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300">pTLC</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 text-center">HLA</th>
                                    <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 text-center">SAB</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedRecipients.map(recipient => (
                                    <RecipientListItem 
                                        key={recipient.id}
                                        recipient={recipient}
                                        isSelected={selectedRecipientIds.has(recipient.id)}
                                        onToggle={handleToggleRecipient}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Section>
            <div className="bg-gray-50 dark:bg-gray-900/70 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                <button
                    onClick={handleRunMatchClick}
                    disabled={selectedRecipientIds.size === 0}
                    className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 dark:disabled:bg-gray-600"
                >
                    Run Matching for {selectedRecipientIds.size} Selected
                </button>
            </div>
        </Card>
    );
};

export default RecipientHub;