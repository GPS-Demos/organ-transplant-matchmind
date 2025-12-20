import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import { DonorData, UploadedFile } from '../../types';

interface OpoLandingPageProps {
    onSelectDonor: (donorId: string) => void;
    donorCases: Record<string, { donorData: DonorData; uploadedFiles: UploadedFile[]; consultationCompleted: boolean; coordinatorNote?: string; }>;
}

const CaseButton: React.FC<{
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
    isHighlighted?: boolean;
}> = ({ title, description, icon, onClick, isHighlighted }) => {
    const highlightClasses = isHighlighted ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/50 ring-2 ring-blue-500' : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-sm';
    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full p-6 text-left rounded-lg shadow-sm transition-all duration-200 flex items-start space-x-6 ${highlightClasses}`}
        >
            <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full mt-1">
                {icon}
            </div>
            <div>
                <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
            </div>
        </button>
    );
};

const OpoLandingPage: React.FC<OpoLandingPageProps> = ({ onSelectDonor, donorCases }) => {
    const [newDonorId, setNewDonorId] = useState('');

    const handleCreateNewCase = (e: React.FormEvent) => {
        e.preventDefault();
        if (newDonorId.trim() !== "") {
            onSelectDonor(newDonorId.trim());
        }
    };

    const activeCaseIds = Object.keys(donorCases).filter(id => id.toUpperCase() !== '2025-22206');

    const getCaseDescription = (id: string): string => {
        const caseItem = donorCases[id];
        if (!caseItem) return 'Case data not found.';

        if (caseItem.donorData.summary.submittedToDonorNetTimestamp) {
            const date = new Date(caseItem.donorData.summary.submittedToDonorNetTimestamp);
            return `Submitted to DonorNet on ${date.toLocaleDateString()}. Pending auto-archival.`;
        }

        const numFiles = caseItem.uploadedFiles.length || 0;
        const fileText = numFiles === 1 ? '1 file' : `${numFiles} files`;
        return `In-progress case with ${fileText}.`;
    };
    
    return (
        <Card>
            <Section title="Organ Procurement Organization Hub">
                <div className="max-w-3xl mx-auto">
                    <p className="text-center text-gray-600 dark:text-gray-400 mb-8">Create a new case or select an active case to continue working.</p>

                    <div className="mb-10">
                        <form onSubmit={handleCreateNewCase} className="w-full p-6 text-left border rounded-lg shadow-sm flex flex-col sm:flex-row items-stretch justify-center gap-4 border-dashed border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-900/50">
                            <div className="flex-grow">
                                <label htmlFor="new-donor-id" className="sr-only">New Donor ID</label>
                                <input
                                    id="new-donor-id"
                                    type="text"
                                    value={newDonorId}
                                    onChange={(e) => setNewDonorId(e.target.value.toUpperCase())}
                                    placeholder="Enter New Donor ID"
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-lg h-full"
                                    autoFocus
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={!newDonorId.trim()}
                                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 dark:disabled:bg-gray-500 disabled:cursor-not-allowed"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Create New Case
                            </button>
                        </form>
                    </div>

                    <div className="space-y-4">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                <div className="w-full border-t border-gray-300 dark:border-gray-600" />
                            </div>
                            <div className="relative flex justify-center">
                                <span className="px-3 bg-gray-50 dark:bg-gray-900 text-lg font-medium text-gray-900 dark:text-gray-100">Active Cases</span>
                            </div>
                        </div>

                        <CaseButton
                            title="Donor ID: 2025-22206"
                            description="A complete, multi-organ case with pre-uploaded files and fully populated reports."
                            onClick={() => onSelectDonor('2025-22206')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                            isHighlighted
                        />

                        {activeCaseIds.map(caseId => (
                            <CaseButton
                                key={caseId}
                                title={`Donor ID: ${caseId}`}
                                description={getCaseDescription(caseId)}
                                onClick={() => onSelectDonor(caseId)}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>}
                            />
                        ))}
                    </div>
                </div>
            </Section>
        </Card>
    );
};

export default OpoLandingPage;
