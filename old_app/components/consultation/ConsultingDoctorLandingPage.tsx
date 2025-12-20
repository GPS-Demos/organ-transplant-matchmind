import React from 'react';
import Card from '../Card';
import Section from '../Section';
import { ActiveConsult } from '../../types';

interface ConsultingDoctorLandingPageProps {
    activeConsults: ActiveConsult[];
    onSelectConsult: (donorId: string) => void;
}

const ConsultingDoctorLandingPage: React.FC<ConsultingDoctorLandingPageProps> = ({ activeConsults, onSelectConsult }) => {
    return (
        <Card>
            <Section title="Active Consultations">
                <div className="max-w-2xl mx-auto">
                    <p className="text-gray-600 dark:text-gray-400 mb-6">Please select a consultation to review. The most recent request is listed first.</p>
                    {activeConsults.length > 0 ? (
                        <div className="space-y-4">
                            {activeConsults.map((consult, index) => (
                                <button
                                    key={consult.donorId}
                                    onClick={() => onSelectConsult(consult.donorId)}
                                    className={`w-full p-6 text-left border rounded-lg shadow-sm transition-all duration-200 flex items-center space-x-6 
                                    ${index === 0 ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/50 ring-2 ring-blue-500' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:border-gray-300'}`}
                                >
                                    <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Donor ID: {consult.donorId}</h4>
                                        {index === 0 && <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">New Request</span>}
                                        {index > 0 && <span className="text-sm text-gray-500 dark:text-gray-400">Pending Review</span>}
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-200">No Active Consultations</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">There are currently no pending consultation requests.</p>
                        </div>
                    )}
                </div>
            </Section>
        </Card>
    );
};

export default ConsultingDoctorLandingPage;
