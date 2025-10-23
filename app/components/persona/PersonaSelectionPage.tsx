

import React from 'react';
import Card from '../Card';
import Section from '../Section';

interface PersonaSelectionPageProps {
    onSelectPersona: (persona: 'opo' | 'transplant_center') => void;
}

const PersonaButton: React.FC<{
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
}> = ({ title, description, icon, onClick }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className="w-full p-8 text-left border rounded-lg transition-all duration-200 flex items-center space-x-6 border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
            <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full">
                {icon}
            </div>
            <div>
                <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
                <p className="text-md text-gray-500 dark:text-gray-400 mt-1">{description}</p>
            </div>
        </button>
    );
};


const PersonaSelectionPage: React.FC<PersonaSelectionPageProps> = ({ onSelectPersona }) => {
    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen flex items-center justify-center">
            <div className="max-w-4xl w-full mx-4">
                 <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold">
                        <span className="text-orange-600">Match</span><span className="text-teal-500">Mind</span>
                    </h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400 text-lg">Organ Donor Matching Intelligence</p>
                </div>
                <Card>
                    <Section title="Select Your Role">
                         <div className="max-w-2xl mx-auto py-8">
                            <div className="space-y-6">
                                <PersonaButton
                                    title="Organ Procurement Organization"
                                    description="Manage donor information, run assessments, and coordinate organ recovery."
                                    onClick={() => onSelectPersona('opo')}
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 4h5m-5 4h5m-5-4a1 1 0 01-1-1v-2a1 1 0 112 0v2a1 1 0 01-1 1z" /></svg>}
                                />
                                <PersonaButton
                                    title="Lung Transplant Center"
                                    description="Review offered organs, analyze immunology and sizing for potential recipients."
                                    onClick={() => onSelectPersona('transplant_center')}
                                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-1.414v.001M9 10.5h.01M15 10.5h.01M12 12v.01M12 6.5v.01M12 17.5v.01" /></svg>}
                                />
                            </div>
                         </div>
                    </Section>
                </Card>
            </div>
        </div>
    );
};

export default PersonaSelectionPage;