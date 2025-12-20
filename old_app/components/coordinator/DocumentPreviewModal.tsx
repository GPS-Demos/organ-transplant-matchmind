import React, { useState, useEffect, useMemo } from 'react';
import { UploadedFile } from '../../types';

interface DocumentPreviewModalProps {
    file: UploadedFile | null;
    onClose: () => void;
}

const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({ file, onClose }) => {
    const [textContent, setTextContent] = useState<string | null>(null);
    const fileUrl = useMemo(() => file ? URL.createObjectURL(file.file) : null, [file]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);

        if (file && file.file.type.startsWith('text/')) {
            const reader = new FileReader();
            reader.onload = (e) => setTextContent(e.target?.result as string);
            reader.onerror = () => setTextContent('Error reading file.');
            reader.readAsText(file.file);
        } else {
            setTextContent(null);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            if (fileUrl) URL.revokeObjectURL(fileUrl);
        };
    }, [file, onClose, fileUrl]);
    
    if (!file || !fileUrl) return null;
    
    const type = file.file.type;
    let content;

    if (type.startsWith('image/')) {
        content = <img src={fileUrl} alt={file.displayName || file.file.name} className="max-w-full max-h-full object-contain" />;
    } else if (type.startsWith('video/')) {
        content = <video src={fileUrl} className="max-w-full max-h-full object-contain" controls autoPlay />;
    } else if (type === 'application/pdf') {
        content = <iframe src={fileUrl} title={file.displayName || file.file.name} className="w-full h-full border-0" />;
    } else if (type.startsWith('text/')) {
        content = <pre className="text-sm whitespace-pre-wrap p-4 bg-gray-100 dark:bg-gray-700 dark:text-gray-200 rounded">{textContent ?? 'Loading...'}</pre>;
    } else {
        content = <div className="text-center p-8 bg-gray-100 dark:bg-gray-700 rounded">
            <h3 className="font-semibold dark:text-gray-100">Preview not available</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">This file type ({type}) cannot be previewed directly.</p>
            <a href={fileUrl} download={file.displayName || file.file.name} className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Download File</a>
        </div>;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75" onClick={onClose}>
            <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] mx-4 flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex-shrink-0 p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">{file.displayName || file.file.name}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex-grow p-4 overflow-auto flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                    {content}
                </div>
            </div>
        </div>
    );
};

export default DocumentPreviewModal;
