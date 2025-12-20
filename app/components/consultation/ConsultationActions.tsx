

import React, { useState, useRef, useEffect } from 'react';

// FIX: Add type definitions for the non-standard SpeechRecognition API
interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: (event: any) => void;
    onend: () => void;
    onerror: (event: any) => void;
    start: () => void;
    stop: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: { new(): SpeechRecognition };
        webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}


interface ConsultationActionsProps {
    onApplyChanges: (note: string) => Promise<void>;
    onFinalize: () => void;
    coordinatorNote?: string;
}

const ConsultationActions: React.FC<ConsultationActionsProps> = ({ onApplyChanges, onFinalize, coordinatorNote }) => {
    const [note, setNote] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [isAcknowledged, setIsAcknowledged] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    useEffect(() => {
        // If there's no coordinator note, we can consider it "acknowledged" by default
        if (!coordinatorNote) {
            setIsAcknowledged(true);
        } else {
            setIsAcknowledged(false);
        }
    }, [coordinatorNote]);


    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn('Speech recognition is not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + ' ';
                }
            }
            if (finalTranscript) {
                setNote(prev => (prev.trim() ? prev.trim() + ' ' : '') + finalTranscript.trim());
            }
        };

        recognition.onend = () => setIsListening(false);
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        
        return () => recognitionRef.current?.stop();
    }, []);

    const handleToggleListen = () => {
        const recognition = recognitionRef.current;
        if (!recognition) {
            alert('Speech recognition is not available.');
            return;
        }

        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
            setIsListening(true);
        }
    };

    const handleApply = async () => {
        if (!isAcknowledged) {
            alert("Please acknowledge the coordinator's request before applying changes.");
            return;
        }
        setIsApplying(true);
        try {
            await onApplyChanges(note);
            setNote(''); // Clear the note after successful application
        } catch (e) {
            // Error is handled by the parent component, but we need to stop loading here.
            console.error("Failed to apply changes, keeping note text for user.", e);
        } finally {
            setIsApplying(false);
        }
    };

    const handleFinalize = () => {
        if (!isAcknowledged) {
            alert("Please acknowledge the coordinator's request before finalizing.");
            return;
        }
        if (note.trim() && !window.confirm("You have unapplied changes in the notes. Are you sure you want to finalize without applying them?")) {
            return;
        }
        onFinalize();
    };

    return (
        <div className="mt-8 p-6 bg-blue-50 dark:bg-gray-800/50 border-t-2 border-blue-200 dark:border-blue-500/30 rounded-b-lg">
            <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Consultation Input & Actions</h4>
            
            {coordinatorNote && (
                <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-500/50 rounded-lg">
                    <h5 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Coordinator's Request for Review:</h5>
                    <p className="text-sm text-yellow-900 dark:text-yellow-100 italic">"{coordinatorNote}"</p>
                    <div className="mt-3">
                        <label className="flex items-center text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                checked={isAcknowledged}
                                onChange={() => setIsAcknowledged(!isAcknowledged)}
                            />
                            <span className="ml-2 text-slate-700 dark:text-slate-300">Acknowledge Request</span>
                        </label>
                    </div>
                </div>
            )}
            
            <div className="mt-6">
                <label htmlFor="physician-note" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Your Recommendations & Notes:</label>
                <div className="relative mt-1">
                    <textarea
                        id="physician-note"
                        rows={4}
                        className="block w-full p-3 pr-12 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-slate-100"
                        placeholder={isListening ? 'Listening...' : 'Dictate or type your notes here... e.g., "Change PEEP to 10. Start a Levophed drip if MAP drops below 65."'}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                        <button
                            type="button"
                            onClick={handleToggleListen}
                            className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                            aria-label={isListening ? 'Stop dictation' : 'Start dictation'}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:justify-end sm:space-x-3 space-y-3 sm:space-y-0">
                <button
                    type="button"
                    onClick={handleApply}
                    disabled={!note.trim() || isApplying || !isAcknowledged}
                    className="inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:disabled:bg-gray-500"
                >
                    {isApplying ? (
                        <><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Applying...</>
                    ) : 'Apply Changes to Report'}
                </button>
                <button
                    type="button"
                    onClick={handleFinalize}
                    disabled={isApplying || !isAcknowledged}
                    className="inline-flex justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-slate-400 dark:disabled:bg-gray-500"
                >
                    Finalize & Send Back to Coordinator
                </button>
            </div>
        </div>
    );
};

export default ConsultationActions;
