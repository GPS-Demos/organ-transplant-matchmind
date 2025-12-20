import React from 'react';
import { ChecklistTier } from '../../types';
import { checkDonorNetReadiness, DonorNetStatus } from '../../utils/donorNetVerifier';
import { COORDINATOR_CHECKLIST_DATA } from '../../constants';

interface DonorNetSubmissionBoxProps {
    checkedItems: Set<string>;
    onSubmitToDonorNet: () => void;
    submittedTimestamp?: string;
}

const DonorNetSubmissionBox: React.FC<DonorNetSubmissionBoxProps> = ({ checkedItems, onSubmitToDonorNet, submittedTimestamp }) => {
    const { status, percentage } = checkDonorNetReadiness(checkedItems, COORDINATOR_CHECKLIST_DATA);

    const statusConfig: { [key in DonorNetStatus]: { bg: string; border: string; text: string; buttonBg: string; buttonHoverBg: string; } } = {
        red: { bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-300 dark:border-red-500/30', text: 'text-red-800 dark:text-red-300', buttonBg: 'bg-slate-400 dark:bg-slate-600', buttonHoverBg: 'hover:bg-slate-400 dark:hover:bg-slate-600' },
        yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-300 dark:border-yellow-500/30', text: 'text-yellow-800 dark:text-yellow-300', buttonBg: 'bg-yellow-500', buttonHoverBg: 'hover:bg-yellow-600' },
        green: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-300 dark:border-green-500/30', text: 'text-green-800 dark:text-green-300', buttonBg: 'bg-green-600', buttonHoverBg: 'hover:bg-green-700' },
    };

    const currentConfig = statusConfig[status];

    const handleSubmit = () => {
        if (status === 'red' || submittedTimestamp) return;
        onSubmitToDonorNet();
    };

    return (
        <div className={`p-6 rounded-lg shadow-md border ${currentConfig.bg} ${currentConfig.border} transition-all duration-500`}>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                    <h3 className={`text-xl font-semibold ${currentConfig.text}`}>Submit Case to DonorNet</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                        Submit a comprehensive XML report. The case will remain active for 7 days before being automatically archived. Requires 80% completion to submit.
                    </p>
                    <div className="mt-4 flex items-center space-x-4">
                         <div className="w-full bg-slate-200 dark:bg-gray-700 rounded-full h-4">
                            <div 
                                className={`h-4 rounded-full transition-all duration-500 ease-out ${currentConfig.buttonBg}`}
                                style={{ width: `${percentage}%` }}
                            ></div>
                        </div>
                        <span className={`text-lg font-bold ${currentConfig.text}`}>{percentage}%</span>
                    </div>
                </div>
                <div className="flex-shrink-0 mt-6 md:mt-0 md:ml-6 flex flex-col items-center">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={status === 'red' || !!submittedTimestamp}
                        className={`inline-flex items-center justify-center w-full md:w-auto px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${currentConfig.buttonBg} ${currentConfig.buttonHoverBg} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:cursor-not-allowed transition-colors`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        {submittedTimestamp ? 'Submitted' : 'Submit to DonorNet'}
                    </button>
                    {submittedTimestamp && (
                        <p className="text-sm text-green-700 dark:text-green-300 mt-2 text-center md:text-right">
                            Submitted on {new Date(submittedTimestamp).toLocaleDateString()}.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DonorNetSubmissionBox;
