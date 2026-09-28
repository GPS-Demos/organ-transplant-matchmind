import React from 'react';

interface ConsultationBannerProps {
    onAccept: () => void;
}

const ConsultationBanner: React.FC<ConsultationBannerProps> = ({ onAccept }) => {
    return (
        <div className="bg-blue-600 text-white z-50">
            <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between flex-wrap">
                    <div className="w-0 flex-1 flex items-center">
                        <span className="flex p-2 rounded-lg bg-blue-800">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        </span>
                        <p className="ml-3 font-medium">
                            <span className="md:hidden">Consultation Sent</span>
                            <span className="hidden md:inline">A consultation request was sent. Waiting for a physician to accept.</span>
                        </p>
                    </div>
                    {(Boolean(import.meta.env?.DEV) || process.env.NODE_ENV !== 'production') && (
                        <div className="order-3 mt-2 flex-shrink-0 w-full sm:order-2 sm:mt-0 sm:w-auto">
                            <button
                                onClick={onAccept}
                                className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-blue-600 bg-white hover:bg-blue-50 dark:bg-blue-200 dark:hover:bg-blue-100 dark:text-blue-800"
                            >
                                (Demo) Simulate Physician Accept
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ConsultationBanner;