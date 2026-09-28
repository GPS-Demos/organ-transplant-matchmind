import React, { useState, useEffect } from 'react';
import { UserRole, Persona } from '../types';
import PresenceIndicator from './collaboration/PresenceIndicator';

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
    // A function to safely get the initial theme from sessionStorage or OS preference.
    const getInitialTheme = () => {
        // Check if we're in a browser environment
        if (typeof window !== 'undefined' && window.sessionStorage) {
            const storedTheme = window.sessionStorage.getItem('theme');
            // If a theme is stored, use it.
            if (storedTheme) {
                return storedTheme === 'dark';
            }
            // Otherwise, check the user's OS preference.
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        // Default to light mode if not in a browser.
        return false;
    };

    const [isDarkMode, setIsDarkMode] = useState(getInitialTheme);

    // Effect to apply the theme class to the <html> element and save the preference.
    useEffect(() => {
        const root = window.document.documentElement;
        if (isDarkMode) {
            root.classList.add('dark');
            try { sessionStorage.setItem('theme', 'dark'); } catch (_) {}
        } else {
            root.classList.remove('dark');
            try { sessionStorage.setItem('theme', 'light'); } catch (_) {}
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(prevMode => !prevMode);
    };

    return (
        <button onClick={toggleTheme} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none" aria-label="Toggle theme">
            {isDarkMode ? (
                // Sun icon for dark mode (to switch to light)
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            ) : (
                // Moon icon for light mode (to switch to dark)
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
        </button>
    );
};

const Header: React.FC<HeaderProps> = ({ userRole, persona, onLogout, onSwitchPersona, donorId, onBack, presentUsers }) => {
    const getPersonaLabel = (p: Persona | null) => {
        if (!p) return '';
        switch (p) {
            case 'opo': return 'Opo';
            case 'admin': return 'Admin';
            case 'transplant_center': return 'Transplant Center';
            case 'consulting_doctor': return 'Physician';
            case 'ai_tools': return 'AI Tools';
            default: return '';
        }
    };

    const getUserLabel = (r: UserRole | null) => {
        if (!r) return '';
        switch (r) {
            case 'opo': return 'OPO Coordinator';
            case 'admin': return 'Admin User';
            case 'transplant_center': return 'Transplant Coordinator';
            case 'consulting_doctor': return 'Consulting Physician';
            default: return '';
        }
    };

    const isImpersonating = userRole === 'admin' && persona !== 'admin';

    return (
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-2xl font-bold">
                            <span className="text-orange-600">Match</span><span className="text-teal-500">Mind</span>
                        </h1>
                        {persona && (
                            <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-blue-900 dark:text-blue-300">
                                {getPersonaLabel(persona)}
                            </span>
                        )}
                    </div>

                    <div className="flex-grow flex justify-center items-center space-x-4">
                        {donorId && (
                            <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                DONOR: <span className="font-mono">{donorId}</span>
                            </div>
                        )}
                        {presentUsers.length > 0 && <PresenceIndicator activePersonas={presentUsers} />}
                    </div>
                    
                    <div className="flex items-center space-x-4">
                        {userRole && (
                            <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{getUserLabel(userRole)}</span>
                                <span className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 dark:text-gray-300" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                                </span>
                            </div>
                        )}

                        <ThemeToggleButton />

                        {isImpersonating && (
                            <button onClick={() => onSwitchPersona('admin')} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                                Return to Admin Hub
                            </button>
                        )}

                        {donorId && !isImpersonating && (
                            <button onClick={onBack} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                                Return to Hub
                            </button>
                        )}
                        
                        <button onClick={onLogout} className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:underline">
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;