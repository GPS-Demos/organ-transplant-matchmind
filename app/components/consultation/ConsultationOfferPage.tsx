import React from 'react';

interface ConsultationOfferPageProps {
    onAccept: () => void;
    onDecline: () => void;
    donorId: string | null;
}

const ConsultationOfferPage: React.FC<ConsultationOfferPageProps> = ({ onAccept, onDecline, donorId }) => {
    return (
        <div className="bg-gray-900 min-h-screen flex items-center justify-center font-sans text-white p-4">
            <div className="w-full max-w-lg text-center">
                <div className="animate-pulse mb-8">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                    New Consultation Request
                </h1>
                <p className="mt-4 text-lg text-gray-300">
                    A new time-sensitive consultation is available for Donor ID: <span className="font-bold text-blue-300">{donorId || 'N/A'}</span>.
                </p>
                <p className="mt-2 text-sm text-gray-400">
                    Please confirm if you are available to review this case.
                </p>
                <div className="mt-10 flex items-center justify-center gap-x-6">
                    <button
                        onClick={onDecline}
                        className="rounded-md bg-gray-700 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-gray-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500"
                    >
                        Decline
                    </button>
                    <button
                        onClick={onAccept}
                        className="rounded-md bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                        Accept
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConsultationOfferPage;
