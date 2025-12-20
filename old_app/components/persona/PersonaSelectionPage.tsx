import React from 'react';
import { Persona } from '../../types';
import { getPersonaInfo, isValidPersonaForRole } from '../../utils/personaUtils';

interface PersonaSelectionPageProps {
    userRole: 'admin';
    onSelectPersona: (persona: Persona) => void;
    onLogout: () => void;
}

const PersonaSelectionPage: React.FC<PersonaSelectionPageProps> = ({ userRole, onSelectPersona, onLogout }) => {
    const allPersonas: Persona[] = ['opo', 'transplant_center', 'consulting_doctor', 'ai_tools'];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                        <button
                            onClick={onLogout}
                            className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Select a View</h2>
                    <p className="text-gray-600">
                        As an administrator, you can access all system views to monitor and manage operations.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {allPersonas.map((persona) => {
                        const info = getPersonaInfo(persona);
                        const isValid = isValidPersonaForRole(userRole, persona);

                        return (
                            <button
                                key={persona}
                                onClick={() => onSelectPersona(persona)}
                                disabled={!isValid}
                                className={`
                                    p-6 rounded-lg border-2 text-left transition-all
                                    ${isValid
                                        ? 'border-gray-200 hover:border-blue-400 hover:shadow-md cursor-pointer'
                                        : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                                    }
                                `}
                            >
                                <div className="flex items-start">
                                    <span className="text-3xl mr-4">{info.icon}</span>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                                            {info.title}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {info.description}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h3 className="font-semibold text-blue-900 mb-2">System Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="bg-white rounded p-4">
                            <div className="text-2xl font-bold text-blue-600">1</div>
                            <div className="text-gray-600">Active Donors</div>
                        </div>
                        <div className="bg-white rounded p-4">
                            <div className="text-2xl font-bold text-green-600">0</div>
                            <div className="text-gray-600">Active Consultations</div>
                        </div>
                        <div className="bg-white rounded p-4">
                            <div className="text-2xl font-bold text-purple-600">4</div>
                            <div className="text-gray-600">System Users</div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PersonaSelectionPage;
