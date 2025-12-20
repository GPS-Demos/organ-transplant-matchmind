

import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';

interface OrganSelectionPageProps {
    onSelectionComplete: (donorId: string, matchRunId: string) => void;
}

const OrganButton: React.FC<{
    title: string;
    icon: React.ReactNode;
    isSelected: boolean;
    onClick: () => void;
}> = ({ title, icon, isSelected, onClick }) => {
    const selectedClasses = 'border-blue-500 bg-blue-50 ring-2 ring-blue-500';
    const unselectedClasses = 'border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400';

    return (
        <button
            type="button"
            onClick={onClick}
            className={`w-full p-4 text-center border rounded-lg shadow-sm transition-all duration-200 flex flex-col items-center justify-center space-y-2 ${isSelected ? selectedClasses : unselectedClasses}`}
        >
            <div className="w-16 h-16 flex items-center justify-center text-slate-600">
                {icon}
            </div>
            <h4 className="text-lg font-semibold text-slate-800">{title}</h4>
        </button>
    );
};

const OrganSelectionPage: React.FC<OrganSelectionPageProps> = ({ onSelectionComplete }) => {
    const [selectedOrgans, setSelectedOrgans] = useState<string[]>([]);
    const [donorId, setDonorId] = useState('');
    const [matchRunId, setMatchRunId] = useState('');

    const handleOrganSelect = (organId: string) => {
        setSelectedOrgans(prevSelected =>
            prevSelected.includes(organId)
                ? prevSelected.filter(o => o !== organId)
                : [...prevSelected, organId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (donorId && selectedOrgans.length > 0 && matchRunId) {
            onSelectionComplete(donorId.toUpperCase(), matchRunId.toUpperCase());
        }
    };

    const isContinueDisabled = selectedOrgans.length === 0 || !donorId || !matchRunId;
    
    const ORGAN_CHOICES = [
        { id: 'Lung', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 21a4.5 4.5 0 01-4.5-4.5V9.5A4.5 4.5 0 019.5 5h0a4.5 4.5 0 014.5 4.5v2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M14.5 21a4.5 4.5 0 004.5-4.5V9.5A4.5 4.5 0 0014.5 5h0a4.5 4.5 0 00-4.5 4.5v2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 12V3" /></svg> },
        { id: 'Heart', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> },
        { id: 'Kidney', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.5c-4.667 0-5.5-4-5.5-7.5s.833-7.5 5.5-7.5c2.946 0 5.5 2.015 5.5 5.5 0 2.686-1.5 4.5-3 5.5-1.5 1-2.5 1.5-2.5 1.5z" /></svg> },
        { id: 'Liver', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M5 19.5c0-4.5 3-7.5 7-7.5s7 3 7 7.5c0 1.38-1.12 2.5-2.5 2.5H7.5A2.5 2.5 0 015 19.5zM12 12V6" /></svg> },
    ];

    return (
        <div className="bg-slate-100 min-h-screen flex items-center justify-center">
            <div className="max-w-4xl w-full mx-4">
                 <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold">
                        <span className="text-orange-600">Match</span><span className="text-teal-500">Mind</span>
                    </h1>
                    <p className="mt-2 text-slate-500 text-lg">Transplant Center Portal</p>
                </div>
                <Card>
                    <Section title="Select Organs & Donor">
                        <div className="max-w-2xl mx-auto py-8">
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div>
                                    <h3 className="text-lg font-medium text-slate-900 mb-4">1. Select Organ(s) of Interest</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {ORGAN_CHOICES.map(organ => (
                                             <OrganButton
                                                key={organ.id}
                                                title={organ.id}
                                                icon={organ.icon}
                                                isSelected={selectedOrgans.includes(organ.id)}
                                                onClick={() => handleOrganSelect(organ.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                                
                                {selectedOrgans.length > 0 && (
                                     <div className="space-y-6">
                                         <div>
                                            <label htmlFor="donor-id" className="block text-lg font-medium text-slate-900 mb-4">
                                                2. Enter Donor & Match Run ID
                                            </label>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <input
                                                    type="text"
                                                    id="donor-id"
                                                    value={donorId}
                                                    onChange={(e) => setDonorId(e.target.value)}
                                                    placeholder="Donor ID (e.g., TEST29)"
                                                    className="block w-full px-4 py-3 border border-slate-300 bg-white text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-lg"
                                                    required
                                                />
                                                <input
                                                    type="text"
                                                    id="match-run-id"
                                                    value={matchRunId}
                                                    onChange={(e) => setMatchRunId(e.target.value)}
                                                    placeholder="Match Run ID (e.g., 1234567)"
                                                    className="block w-full px-4 py-3 border border-slate-300 bg-white text-gray-900 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-lg"
                                                    required
                                                />
                                            </div>
                                        </div>
                                     </div>
                                )}


                                <div className="pt-4 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isContinueDisabled}
                                        className="inline-flex justify-center py-3 px-8 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed"
                                    >
                                        Continue
                                    </button>
                                </div>
                            </form>
                        </div>
                    </Section>
                </Card>
            </div>
        </div>
    );
};

export default OrganSelectionPage;
