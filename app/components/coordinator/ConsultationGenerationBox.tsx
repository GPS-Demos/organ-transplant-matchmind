

import React, { useState } from 'react';
import { DonorData } from '../../types';
import { checkConsultationPrerequisites, ConsultationStatus } from '../../utils/consultationVerifier';
import { CONSULTATION_PREREQUISITES } from '../../constants';
import YellowWarningModal from './YellowWarningModal';
import ConsultationRequestModal from './ConsultationRequestModal';

interface ConsultationGenerationBoxProps {
    donorData: DonorData;
    onGenerate: (note?: string) => void;
}

const PrerequisiteItem: React.FC<{ text: string; isMet: boolean; isOptional?: boolean }> = ({ text, isMet, isOptional }) => (
    <div className="flex items-center space-x-2">
        <div className={`w-4 h-4 rounded-full flex items-center justify-center ${isMet ? 'bg-green-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
            {isMet && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
        </div>
        <span className={`text-sm ${isMet ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>{text}</span>
        {isOptional && <span className="text-xs text-slate-400">(Optional)</span>}
    </div>
);

const ConsultationGenerationBox: React.FC<ConsultationGenerationBoxProps> = ({ donorData, onGenerate }) => {
    const [autoSend, setAutoSend] = useState(true);
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showRequestModal, setShowRequestModal] = useState(false);

    const { status, metRequirements, missingRequirements } = checkConsultationPrerequisites(donorData);
    
    const statusConfig: { [key in ConsultationStatus]: { bg: string; border: string; text: string; buttonBg: string; buttonHoverBg: string; } } = {
        red: { bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-300 dark:border-red-500/30', text: 'text-red-800 dark:text-red-300', buttonBg: 'bg-red-400', buttonHoverBg: 'hover:bg-red-400' },
        yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-300 dark:border-yellow-500/30', text: 'text-yellow-800 dark:text-yellow-300', buttonBg: 'bg-yellow-500', buttonHoverBg: 'hover:bg-yellow-600' },
        green: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-300 dark:border-green-500/30', text: 'text-green-800 dark:text-green-300', buttonBg: 'bg-green-600', buttonHoverBg: 'hover:bg-green-700' },
    };

    const currentConfig = statusConfig[status];

    const handleGenerateClick = () => {
        if (status === 'yellow') {
            setShowWarningModal(true);
        } else if (status === 'green') {
            setShowRequestModal(true);
        }
    };

    const handleConfirmGeneration = () => {
        setShowWarningModal(false);
        setShowRequestModal(true);
    };

    const handleRequestSubmit = (note: string) => {
        setShowRequestModal(false);
        onGenerate(note);
    };

    const ButtonIcon = () => {
        if (status === 'red') {
            return (
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
            );
        }
        return (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" /></svg>
        );
    };

    const GenerateButton = (
        <button
            type="button"
            onClick={handleGenerateClick}
            disabled={status === 'red'}
            className={`inline-flex items-center justify-center w-full md:w-auto px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${currentConfig.buttonBg} ${currentConfig.buttonHoverBg} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:cursor-not-allowed transition-colors`}
        >
            <ButtonIcon />
            Generate & Request Consultation
        </button>
    );

    return (
        <>
            <div className={`p-6 rounded-lg shadow-md border ${currentConfig.bg} ${currentConfig.border} transition-all duration-500`}>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                        <h3 className={`text-xl font-semibold ${currentConfig.text}`}>Generate Report & Request Consultation</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                           This will generate the full AI report from all documents and prepare a consultation request. The box color indicates data completeness.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 mt-4">
                            {CONSULTATION_PREREQUISITES.required.map(item => (
                                <PrerequisiteItem key={item.id} text={item.text} isMet={metRequirements.has(item.id)} />
                            ))}
                            {CONSULTATION_PREREQUISITES.optional.map(item => (
                                <PrerequisiteItem key={item.id} text={item.text} isMet={metRequirements.has(item.id)} isOptional />
                            ))}
                        </div>
                    </div>
                    <div className="flex-shrink-0 mt-6 md:mt-0 md:ml-6 flex flex-col items-center">
                        {status === 'red' ? (
                            <div title="More data needs to be collected to generate a report and consultation.">
                                {GenerateButton}
                            </div>
                        ) : (
                            GenerateButton
                        )}
                        {status === 'green' && (
                             <div className="flex items-center mt-4">
                                <label htmlFor="auto-send" className="text-sm text-slate-600 dark:text-slate-300 mr-2">Auto-send when ready</label>
                                <button
                                    type="button"
                                    onClick={() => setAutoSend(!autoSend)}
                                    className={`${autoSend ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-600'} relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
                                    role="switch"
                                    aria-checked={autoSend}
                                >
                                    <span className={`${autoSend ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <YellowWarningModal 
                isOpen={showWarningModal}
                onClose={() => setShowWarningModal(false)}
                onConfirm={handleConfirmGeneration}
                missingItems={missingRequirements}
            />
            <ConsultationRequestModal
                isOpen={showRequestModal}
                onClose={() => setShowRequestModal(false)}
                onSubmit={handleRequestSubmit}
            />
        </>
    );
};

export default ConsultationGenerationBox;