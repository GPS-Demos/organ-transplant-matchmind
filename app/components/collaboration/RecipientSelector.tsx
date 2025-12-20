import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Persona } from '../../types';
import { getPersonaInfo, COLLABORATION_ROLES } from '../../utils/personaUtils';

interface RecipientSelectorProps {
    presentUsers: Persona[];
    selectedRecipients: string[];
    onChange: (recipients: string[]) => void;
}

const RecipientSelector: React.FC<RecipientSelectorProps> = ({ presentUsers, selectedRecipients, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [otherRecipient, setOtherRecipient] = useState('');
    const wrapperRef = useRef<HTMLDivElement>(null);
    
    const presentUserRoles = useMemo(() => {
        return [...new Set(presentUsers.map(p => getPersonaInfo(p).name))];
    }, [presentUsers]);

    const allOptions = useMemo(() => {
        return ['All', ...COLLABORATION_ROLES, ...presentUserRoles];
    }, [presentUserRoles]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleCheckboxChange = (option: string, checked: boolean) => {
        if (option === 'All') {
            onChange(checked ? ['All'] : []);
        } else {
            let newSelection = checked 
                ? [...selectedRecipients.filter(r => r !== 'All'), option]
                : selectedRecipients.filter(r => r !== option);
            
            if (newSelection.length === 0 && allOptions.length > 1) {
                newSelection = ['All'];
            }
            onChange([...new Set(newSelection)]);
        }
    };
    
    const handleAddOther = (e: React.FormEvent) => {
        e.preventDefault();
        if (otherRecipient.trim()) {
            handleCheckboxChange(otherRecipient.trim(), true);
            setOtherRecipient('');
        }
    };

    const isAllSelected = selectedRecipients.length === 1 && selectedRecipients[0] === 'All';

    const summaryText = isAllSelected
        ? 'All'
        : selectedRecipients.length === 1
        ? selectedRecipients[0]
        : `${selectedRecipients.length} recipients`;

    return (
        <div className="relative" ref={wrapperRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full text-left text-sm flex justify-between items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
                <span className="text-gray-500 dark:text-gray-400">To: <span className="text-gray-900 dark:text-gray-200 font-medium">{summaryText}</span></span>
                <svg className={`w-5 h-5 text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            </button>
            {isOpen && (
                <div className="absolute z-10 mt-1 w-full rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black dark:ring-gray-700 ring-opacity-5">
                    <div className="p-2 text-sm max-h-60 overflow-y-auto">
                        {allOptions.map(option => (
                            <label key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedRecipients.includes(option)}
                                    disabled={isAllSelected && option !== 'All'}
                                    onChange={(e) => handleCheckboxChange(option, e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                                />
                                <span>{option}</span>
                            </label>
                        ))}
                    </div>
                     <form onSubmit={handleAddOther} className="p-2 border-t border-gray-200 dark:border-gray-700 flex items-center space-x-2">
                        <input
                            type="text"
                            value={otherRecipient}
                            onChange={(e) => setOtherRecipient(e.target.value)}
                            placeholder="Other recipient..."
                            className="w-full px-2 py-1 text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700"
                        />
                        <button type="submit" className="px-2 py-1 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">Add</button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default RecipientSelector;