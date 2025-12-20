import React from 'react';
import { UploadedFile } from '../../types';

interface UploadedFileItemProps {
    file: UploadedFile;
    onItemClick: (file: UploadedFile) => void;
}

const getIconForFileType = (type: string) => {
    if (type.startsWith('image/')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
    if (type === 'application/pdf') return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
};

const StatusIndicator: React.FC<{ status: UploadedFile['status'] }> = ({ status }) => {
    switch (status) {
        case 'processing':
            return <div className="text-xs font-medium text-blue-600 dark:text-blue-400">Processing...</div>;
        case 'success':
            return (
                <div title="File uploaded and data successfully extracted into the donor record." className="flex items-center text-xs font-medium text-green-600 dark:text-green-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    Complete
                </div>
            );
        case 'error':
            return (
                <div title="AI could not process this file or extract data. Check the file content." className="flex items-center text-xs font-medium text-red-600 dark:text-red-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    Error
                </div>
            );
        case 'manual-review':
             return (
                <div title="AI could not automatically verify the date/time. Manual review is required." className="flex items-center text-xs font-medium text-yellow-600 dark:text-yellow-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.636-1.22 2.85-1.22 3.486 0l5.58 10.725c.636 1.22-.474 2.676-1.743 2.676H4.42c-1.269 0-2.379-1.456-1.743-2.676l5.58-10.725zM10 14a1 1 0 110-2 1 1 0 010 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                    Needs Review
                </div>
            );
        default:
            return <div className="text-xs font-medium text-gray-500 dark:text-gray-400">Pending</div>;
    }
};

const UploadedFileItem: React.FC<UploadedFileItemProps> = ({ file, onItemClick }) => {
    
    const progressPercentage = (file.processedPages && file.totalPages && file.totalPages > 0) 
        ? (file.processedPages / file.totalPages) * 100 
        : file.progress || 0;

    return (
        <div
            className="bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            onClick={() => onItemClick(file)}
            title="Click to preview or resolve file status"
        >
            <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 text-gray-400 dark:text-gray-500">
                    {getIconForFileType(file.file.type)}
                </div>
                <div className="flex-grow min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate" title={file.displayName || file.file.name}>{file.displayName || file.file.name}</p>
                    
                    {file.status === 'processing' ? (
                         <div className="flex items-center space-x-2 mt-1">
                            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                                <div
                                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300 ease-in-out"
                                    style={{ width: `${progressPercentage}%` }}
                                ></div>
                            </div>
                             <span className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                {file.totalPages ? `(${file.processedPages}/${file.totalPages})` : `${Math.round(progressPercentage)}%`}
                            </span>
                        </div>
                    ) : (
                         <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate" title={file.description}>{file.description || `${Math.round(file.file.size / 1024)} KB`}</p>
                    )}
                </div>
                <div className="flex-shrink-0 w-32 text-right">
                    <StatusIndicator status={file.status} />
                    {file.error && <p className="text-xs text-red-500 dark:text-red-400 truncate mt-1" title={file.error}>{file.error}</p>}
                </div>
            </div>
        </div>
    );
};

export default UploadedFileItem;
