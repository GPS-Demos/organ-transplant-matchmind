import React from 'react';

interface GenerationStatusModalProps {
    isOpen: boolean;
    step: number;
    totalSteps: number;
    message: string;
}

const GenerationStatusModal: React.FC<GenerationStatusModalProps> = ({ isOpen, step, totalSteps, message }) => {
    if (!isOpen) return null;

    const progressPercentage = step > 0 ? (step / totalSteps) * 100 : 0;
    const isComplete = step >= totalSteps;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg mx-4 p-8 transform transition-all text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/50 mb-4">
                     {isComplete ? (
                        <svg className="h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg className="h-6 w-6 text-blue-600 dark:text-blue-400 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    )}
                </div>
                
                <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100">
                    {isComplete ? "Report Generated Successfully" : "Generating Donor Report"}
                </h3>

                <div className="mt-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{message}</p>
                    
                    <div className="w-full bg-slate-200 dark:bg-gray-700 rounded-full h-2.5">
                        <div 
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                            style={{ width: `${progressPercentage}%` }}
                        ></div>
                    </div>
                     <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        Step {Math.min(step, totalSteps)} of {totalSteps}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default GenerationStatusModal;
