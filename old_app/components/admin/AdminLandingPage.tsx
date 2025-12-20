import React from 'react';
import Card from '../Card';
import Section from '../Section';
import { Persona } from '../../types';

interface AdminLandingPageProps {
    onSwitchPersona: (persona: 'opo' | 'transplant_center' | 'consulting_doctor' | 'ai_tools') => void;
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
            className="w-full p-8 text-left border rounded-lg transition-all duration-200 flex items-center space-x-6 border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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


const AdminLandingPage: React.FC<AdminLandingPageProps> = ({ onSwitchPersona }) => {
    return (
        <Card>
            <Section title="Administrator Hub">
                 <div className="max-w-3xl mx-auto py-8">
                     <p className="text-center text-gray-600 dark:text-gray-400 mb-8">Select a role to view the application from that perspective, or manage the AI prompts.</p>
                    <div className="space-y-6">
                        <PersonaButton
                            title="OPO Coordinator View"
                            description="Create new cases, upload documents, and manage active donor cases."
                            onClick={() => onSwitchPersona('opo')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 4h5m-5 4h5m-5-4a1 1 0 01-1-1v-2a1 1 0 112 0v2a1 1 0 01-1 1z" /></svg>}
                        />
                        <PersonaButton
                            title="Transplant Center View"
                            description="Review organ offers and run detailed immunology and sizing matches for recipients."
                            onClick={() => onSwitchPersona('transplant_center')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-1.414v.001M9 10.5h.01M15 10.5h.01M12 12v.01M12 6.5v.01M12 17.5v.01" /></svg>}
                        />
                         <PersonaButton
                            title="Consulting Physician View"
                            description="Review pending consultation requests and provide expert medical recommendations."
                            onClick={() => onSwitchPersona('consulting_doctor')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
                        />
                         <PersonaButton
                            title="AI Tools Hub"
                            description="View and edit the core AI prompt templates that power the application."
                            onClick={() => onSwitchPersona('ai_tools')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93l.893.372c.521.218.884.744.884 1.311v1.094c0 .567-.363 1.093-.884 1.311l-.894.372c-.395.166-.71.506-.78.93l-.149.894c-.09.542-.56.94-1.11.94h-1.093c-.55 0-1.02-.398-1.11-.94l-.149-.894a1.98 1.98 0 01-.78-.93l-.893-.372c-.521-.218-.884-.744-.884-1.311v-1.094c0-.567.363-1.093.884-1.311l.894-.372c.395-.166.71-.506.78-.93l.149-.894z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                        />
                    </div>
                 </div>
            </Section>
        </Card>
    );
};

export default AdminLandingPage;
