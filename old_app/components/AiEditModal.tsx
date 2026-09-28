import React, { useState, useEffect, useRef } from 'react';

// FIX: Add type definitions for the non-standard SpeechRecognition API to resolve TypeScript errors.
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


interface AiEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (instructions: string) => Promise<void>;
    sectionTitle: string;
    originalText: string;
}

const AiEditModal: React.FC<AiEditModalProps> = ({ isOpen, onClose, onSubmit, sectionTitle, originalText }) => {
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech recognition is not supported in this browser.');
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
             setTranscript(prev => prev + finalTranscript);
        };
        
        recognition.onend = () => {
            setIsListening(false);
        };
        
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        return () => {
            try {
                recognition.stop();
            } catch {
                // Ignore if already stopped
            }
            recognitionRef.current = null;
        };
    }, [isOpen]);

    const handleToggleListen = () => {
        const recognition = recognitionRef.current;
        if (!recognition) return;

        if (isListening) {
            recognition.stop();
        } else {
            setTranscript(''); // Clear previous transcript on new recording
            recognition.start();
            setIsListening(true);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!transcript) return;
        setIsLoading(true);
        await onSubmit(transcript);
        setIsLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 transform transition-all">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold leading-6 text-slate-900 dark:text-slate-100">Edit "{sectionTitle}" with AI</h3>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Dictate your changes below. The AI will rewrite the section based on your instructions.</p>
                        
                        <div className="mt-4 p-4 bg-slate-50 dark:bg-gray-900/50 border dark:border-gray-700 rounded-md">
                            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">Original Text</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-300 max-h-24 overflow-y-auto">{originalText}</p>
                        </div>

                        <div className="mt-4">
                            <label htmlFor="instructions" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Dictated Instructions
                            </label>
                            <textarea
                                id="instructions"
                                rows={4}
                                className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-slate-100 dark:placeholder-slate-400"
                                placeholder={isListening ? 'Listening...' : 'Click the microphone to start dictating...'}
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-gray-900/70 px-6 py-4 flex justify-between items-center">
                        <button
                            type="button"
                            onClick={handleToggleListen}
                            className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                            aria-label={isListening ? 'Stop dictation' : 'Start dictation'}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                {isListening ? 
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /> :
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                }
                            </svg>
                        </button>
                        <div className="flex space-x-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={!transcript || isLoading}
                                className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:disabled:bg-gray-600"
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Updating...
                                    </>
                                ) : 'Update Section'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AiEditModal;
