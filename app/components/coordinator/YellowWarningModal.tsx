import React from 'react';

interface YellowWarningModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    missingItems: string[];
}

const YellowWarningModal: React.FC<YellowWarningModalProps> = ({ isOpen, onClose, onConfirm, missingItems }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg mx-4 transform transition-all">
                <div className="p-6">
                    <div className="flex items-start">
                        <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 sm:mx-0 sm:h-10 sm:w-10">
                            <svg className="h-6 w-6 text-yellow-600 dark:text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                            <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100">Missing Information</h3>
                            <div className="mt-2">
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    You can generate a preliminary consultation, but the following required information is missing:
                                </p>
                                <ul className="list-disc list-inside text-sm text-slate-500 dark:text-slate-400 mt-2 space-y-1">
                                    {missingItems.map(item => <li key={item}>{item}</li>)}
                                </ul>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
                                    The AI-generated report may be incomplete or less accurate. Do you wish to proceed?
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-slate-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-3">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-gray-600">
                        Cancel
                    </button>
                    <button type="button" onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 border border-transparent rounded-md shadow-sm hover:bg-yellow-700">
                        Proceed Anyway
                    </button>
                </div>
            </div>
        </div>
    );
};

export default YellowWarningModal;