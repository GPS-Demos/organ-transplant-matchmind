import React, { useState } from 'react';

export interface NewPromptData {
    key: string;
    title: string;
    description: string;
    promptText: string;
}

interface AddPromptModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: NewPromptData) => void;
    existingKeys: string[];
}

const AddPromptModal: React.FC<AddPromptModalProps> = ({ isOpen, onClose, onSubmit, existingKeys }) => {
    const [key, setKey] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [promptText, setPromptText] = useState('');
    const [keyError, setKeyError] = useState<string | null>(null);

    const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newKey = e.target.value.replace(/[^a-z0-9_]/gi, '').toLowerCase();
        setKey(newKey);

        if (['__proto__', 'constructor', 'prototype'].includes(newKey)) {
            setKeyError('Invalid key name. Reserved properties are not allowed.');
        } else if (existingKeys.includes(newKey)) {
            setKeyError('This key already exists. Please choose a unique one.');
        } else if (newKey.length === 0) {
             setKeyError('Key is required.');
        }
        else {
            setKeyError(null);
        }
    };

    const resetForm = () => {
        setKey('');
        setTitle('');
        setDescription('');
        setPromptText('');
        setKeyError(null);
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (keyError || !key || !title || !description || !promptText) {
            return;
        }
        onSubmit({ key, title, description, promptText });
        resetForm();
    };
    
    if (!isOpen) return null;

    const isSubmitDisabled = !!keyError || !key || !title || !description || !promptText;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 transform transition-all">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold leading-6 text-slate-900 dark:text-slate-100">Add New Prompt Template</h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Create a new prompt template to be used in the application.</p>
                        
                        <div className="mt-6 space-y-4">
                             <div>
                                <label htmlFor="prompt-key" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Prompt Key
                                </label>
                                <input
                                    type="text"
                                    id="prompt-key"
                                    value={key}
                                    onChange={handleKeyChange}
                                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-slate-100 ${keyError ? 'border-red-500' : 'border-slate-300 dark:border-gray-600'}`}
                                    placeholder="e.g., my_new_tool"
                                    required
                                />
                                {keyError ? (
                                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">{keyError}</p>
                                ) : (
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">A unique ID (lowercase, numbers, and underscores only).</p>
                                )}
                            </div>
                             <div>
                                <label htmlFor="prompt-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    id="prompt-title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-slate-100"
                                    placeholder="A human-readable title"
                                    required
                                />
                            </div>
                             <div>
                                <label htmlFor="prompt-description" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Description
                                </label>
                                <textarea
                                    id="prompt-description"
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-slate-100"
                                    placeholder="A short summary of what this prompt does"
                                    required
                                />
                            </div>
                             <div>
                                <label htmlFor="prompt-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Prompt Text
                                </label>
                                <textarea
                                    id="prompt-text"
                                    rows={8}
                                    value={promptText}
                                    onChange={(e) => setPromptText(e.target.value)}
                                    className="mt-1 block w-full p-3 font-mono text-sm border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-900 dark:text-slate-100"
                                    placeholder="Enter the full prompt template text here..."
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-gray-900/70 px-6 py-4 flex justify-end items-center space-x-3">
                         <button
                            type="button"
                            onClick={handleClose}
                            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitDisabled}
                            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:disabled:bg-gray-600"
                        >
                            Save Prompt
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddPromptModal;