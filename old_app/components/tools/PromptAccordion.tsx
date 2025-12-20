import React, { useState } from 'react';

interface PromptAccordionProps {
    title: string;
    description: string;
    promptText: string;
    onSave: (newText: string) => void;
}

const PromptAccordion: React.FC<PromptAccordionProps> = ({ title, description, promptText, onSave }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(promptText);

    const handleSave = () => {
        onSave(editedText);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedText(promptText);
        setIsEditing(false);
    };

    return (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg">
            <div className="w-full text-left p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 rounded-t-lg">
                <button
                    className="flex-grow text-left focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                >
                    <div>
                        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{title}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
                    </div>
                </button>
                <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                    {!isEditing ? (
                        <button
                            onClick={() => {
                                setIsEditing(true);
                                if (!isOpen) setIsOpen(true);
                            }}
                            className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            title="Edit prompt"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={handleCancel}
                                className="px-3 py-1.5 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-500"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-3 py-1.5 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </>
                    )}
                    <button
                        className="focus:outline-none"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-expanded={isOpen}
                    >
                        <svg
                            className={`w-5 h-5 text-gray-500 dark:text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            </div>
            {isOpen && (
                <div className="p-4 bg-white dark:bg-gray-800 rounded-b-lg">
                    {isEditing ? (
                        <textarea
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                            className="w-full h-96 p-4 font-mono text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    ) : (
                        <pre className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 p-4 rounded-md overflow-x-auto whitespace-pre-wrap">
                            <code>{promptText}</code>
                        </pre>
                    )}
                </div>
            )}
        </div>
    );
};

export default PromptAccordion;