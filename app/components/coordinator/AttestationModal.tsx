import React, { useState, useEffect } from 'react';
import { UploadedFile } from '../../types';

interface ConfirmationModalProps {
    file: UploadedFile | null;
    onClose: () => void;
    onSubmit: (file: UploadedFile, manualDateTime: string) => void;
}

const getLocalDateTimeString = (d?: Date | null): string => {
    try {
        const dateObj = d ? new Date(d) : new Date();
        if (isNaN(dateObj.getTime())) {
            return new Date().toISOString().slice(0, 16);
        }
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
    } catch {
        return new Date().toISOString().slice(0, 16);
    }
};

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ file, onClose, onSubmit }) => {
    const [captureDateTime, setCaptureDateTime] = useState<string>(
        getLocalDateTimeString(file?.defaultDateTime)
    );

    useEffect(() => {
        if (file) {
            setCaptureDateTime(getLocalDateTimeString(file.defaultDateTime));
        }
    }, [file]);

    if (!file) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(file, captureDateTime);
    };
    
    const isSubmitDisabled = !captureDateTime;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-4">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <div className="flex items-center">
                            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 sm:mx-0 sm:h-10 sm:w-10">
                                <svg className="h-6 w-6 text-yellow-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100">Confirm Document</h3>
                            </div>
                        </div>

                        <div className="mt-4">
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                                AI could not find identifying information (e.g., name, MRN, date) in the file: <span className="font-semibold">{file.file.name}</span>.
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-300 font-semibold">
                                Please confirm this document belongs to the current donor and provide the correct acquisition time.
                            </p>
                        </div>
                        <div className="mt-4 space-y-4">
                             <div>
                                <label htmlFor="captureDateTime" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Test/Data Acquisition Time
                                </label>
                                <input
                                    type="datetime-local"
                                    id="captureDateTime"
                                    value={captureDateTime}
                                    onChange={(e) => setCaptureDateTime(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-slate-300 dark:border-gray-600 dark:bg-gray-700 dark:text-slate-100 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                    required
                                />
                                 <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Enter the time the test was performed or data was captured.</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-gray-700/50 px-6 py-3 flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 dark:disabled:bg-gray-600"
                            disabled={isSubmitDisabled}
                        >
                            Confirm & Process
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ConfirmationModal;