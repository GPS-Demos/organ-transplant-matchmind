import React, { useState, useEffect } from 'react';
import { UserRole, Persona } from '../types';

interface HeaderProps {
    userRole: UserRole | null;
    persona: Persona | null;
    onLogout: () => void;
    onSwitchPersona: (persona: Persona) => void;
    donorId: string | null;
    onBack: () => void;
    presentUsers: Persona[];
}

const ThemeToggleButton: React.FC = () => {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined' && window.sessionStorage) {
            return sessionStorage.getItem('theme') === 'dark';
        }
        return false;
    });

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            try { sessionStorage.setItem('theme', 'dark'); } catch (_) {}
        } else {
            document.documentElement.classList.remove('dark');
            try { sessionStorage.setItem('theme', 'light'); } catch (_) {}
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
    };

    return (
        <button onClick={toggleTheme} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none">
            {isDarkMode ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ userRole, persona, onLogout, onSwitchPersona, donorId, onBack }) => {
    const [showPersonaDropdown, setShowPersonaDropdown] = useState(false);
    
    const getPersonaLabel = (p: Persona | null) => {
        if (!p) return '';
        switch (p) {
            case 'opo': return 'OPO Coordinator';
            case 'admin': return 'Admin';
            case 'transplant_center': return 'Transplant Center';
            case 'consulting_doctor': return 'Physician';
            case 'ai_tools': return 'AI Tools';
            default: return '';
        }
    };
    
    const availablePersonas: Persona[] = ['opo', 'admin', 'transplant_center', 'consulting_doctor', 'ai_tools'];


    const isImpersonating = userRole === 'admin' && persona !== 'admin';

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-2xl font-bold">
                            <span className="text-orange-600">Match</span><span className="text-teal-500">Mind</span>
                        </h1>
                        {persona && userRole === 'admin' ? (
                            <div className="relative">
                                <button 
                                    onClick={() => setShowPersonaDropdown(!showPersonaDropdown)}
                                    className="flex items-center space-x-1 bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full dark:bg-blue-900 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
                                >
                                    <span>{getPersonaLabel(persona)}</span>
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                
                                {showPersonaDropdown && (
                                    <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                                        <div className="py-1">
                                            {availablePersonas.map((p) => (
                                                <button
                                                    key={p}
                                                    onClick={() => {
                                                        onSwitchPersona(p);
                                                        setShowPersonaDropdown(false);
                                                    }}
                                                    className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                                        p === persona 
                                                            ? 'bg-gray-50 dark:bg-gray-700 text-blue-600 dark:text-blue-400 font-medium' 
                                                            : 'text-gray-700 dark:text-gray-200'
                                                    }`}
                                                >
                                                    {getPersonaLabel(p)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : persona ? (
                            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full dark:bg-blue-900 dark:text-blue-300">
                                {getPersonaLabel(persona)}
                            </span>
                        ) : null}
                    </div>

                    <div className="flex-grow flex justify-center items-center">
                        {donorId && (
                            <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                DONOR: <span className="font-mono">{donorId}</span>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        <ThemeToggleButton />

                        {donorId && !isImpersonating && (
                            <button onClick={onBack} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                                Return to Hub
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
