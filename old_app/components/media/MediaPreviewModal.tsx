

import React, { useEffect, useState } from 'react';
import { UploadedFile } from '../../types';

interface MediaPreviewModalProps {
    file: UploadedFile | null;
    onClose: () => void;
}

const MediaPreviewModal: React.FC<MediaPreviewModalProps> = ({ file, onClose }) => {
    const [mediaUrl, setMediaUrl] = useState<string | null>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    useEffect(() => {
        if (!file?.file) {
            setMediaUrl(null);
            return;
        }
        const url = URL.createObjectURL(file.file);
        setMediaUrl(url);
        return () => {
            URL.revokeObjectURL(url);
        };
    }, [file]);

    if (!file) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80" aria-modal="true" role="dialog" onClick={onClose}>
            <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] mx-4 transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex flex-col h-full max-h-[90vh]">
                    <div className="flex-shrink-0 flex justify-between items-center pb-3 border-b border-slate-200 dark:border-gray-700">
                        <h3 className="text-lg font-medium leading-6 text-slate-900 dark:text-slate-100 truncate" title={file.file.name}>{file.file.name}</h3>
                         <button
                            type="button"
                            onClick={onClose}
                            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div className="mt-4 flex-grow overflow-auto flex items-center justify-center">
                        {mediaUrl && (file.file.type.startsWith('image/') ? (
                            <img src={mediaUrl} alt={file.file.name} className="max-w-full max-h-full object-contain" />
                        ) : (
                            <video src={mediaUrl} className="max-w-full max-h-full object-contain" controls autoPlay />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MediaPreviewModal;