import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadedFile } from '../../types';
import MediaCaptureModal from './MediaCaptureModal';
import ScreenCaptureModal from './ScreenCaptureModal';

interface FileUploaderProps {
    onFileAdd: (file: UploadedFile) => void;
    onFhirImport: (fhirBundle: any) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileAdd, onFhirImport }) => {
    const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
    const [mediaModalMode, setMediaModalMode] = useState<'photo' | 'video' | null>(null);
    const [isScreenModalOpen, setIsScreenModalOpen] = useState(false);
    const [screenModalMode, setScreenModalMode] = useState<'photo' | 'video' | null>(null);
    const [error, setError] = useState<string|null>(null);

    const processAndAddFile = useCallback((file: File) => {
        const newFile: UploadedFile = {
            id: `${file.name}-${new Date().getTime()}`,
            file,
            status: 'pending',
            progress: 0,
        };
        onFileAdd(newFile);
    }, [onFileAdd]);

    const handleCapture = useCallback((blob: Blob, type: 'photo' | 'video', captureMethod: 'live' | 'screenshot' | 'paste') => {
        const getFormattedTimestamp = () => new Date().toISOString().replace(/[:.]/g, '-');
    
        const timestamp = getFormattedTimestamp();
        let fileName = '';
        const extension = blob.type.includes('webm') ? 'webm' : blob.type.includes('png') ? 'png' : 'jpeg';

        if (type === 'video') {
            fileName = captureMethod === 'live' 
                ? `video-capture_${timestamp}.${extension}` 
                : `screen-record_${timestamp}.${extension}`;
        } else { // photo
            switch (captureMethod) {
                case 'live': fileName = `photo-capture_${timestamp}.${extension}`; break;
                case 'screenshot': fileName = `screenshot_${timestamp}.${extension}`; break;
                case 'paste': fileName = `pasted-image_${timestamp}.${extension}`; break;
            }
        }

        const file = new File([blob], fileName, { type: blob.type });
        processAndAddFile(file);
    }, [processAndAddFile]);

    useEffect(() => {
        const handlePaste = (event: ClipboardEvent) => {
            const target = event.target as HTMLElement;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                return;
            }
            if (event.clipboardData?.files.length) {
                const file = event.clipboardData.files[0];
                if (file.type.startsWith('image/')) {
                     handleCapture(file, 'photo', 'paste');
                     event.preventDefault();
                }
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => {
            window.removeEventListener('paste', handlePaste);
        };
    }, [handleCapture]);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        acceptedFiles.forEach(file => {
            if (file.type === 'application/json' || file.name.toLowerCase().endsWith('.json')) {
                if (file.size > 5 * 1024 * 1024) {
                    setError(`JSON file "${file.name}" is too large (max 5MB).`);
                    return;
                }
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const json = JSON.parse(event.target?.result as string);
                        // Simple check for a FHIR bundle
                        if (json && json.resourceType === 'Bundle' && Array.isArray(json.entry)) {
                            onFhirImport(json);
                        } else {
                            // If it's JSON but not a FHIR bundle, treat as a normal doc for now
                            processAndAddFile(file);
                        }
                    } catch (e) {
                        console.error("Failed to parse JSON, treating as regular file.", e);
                        processAndAddFile(file);
                    }
                };
                reader.readAsText(file);
            } else {
                processAndAddFile(file);
            }
        });
    }, [processAndAddFile, onFhirImport]);

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop,
        onDropRejected: (rejectedFiles) => {
            if (rejectedFiles.some(f => f.errors.some(e => e.code === 'file-too-large'))) {
                setError('File is too large (max 80MB). Please make a shorter video or compress the file.');
            }
        },
        maxSize: 80 * 1024 * 1024, // 80 MB
        noClick: true,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'video/webm': ['.webm'],
            'video/mp4': ['.mp4'],
            'video/quicktime': ['.mov'],
            'application/json': ['.json'],
        }
    });

    const handleMediaCapture = (blob: Blob, type: 'photo' | 'video') => {
        setIsMediaModalOpen(false);
        handleCapture(blob, type, 'live');
    };
    
    const handleScreenCapture = (blob: Blob, type: 'photo' | 'video') => {
        setIsScreenModalOpen(false);
        handleCapture(blob, type, 'screenshot');
    };

    const openMediaModal = (mode: 'photo' | 'video') => {
        setMediaModalMode(mode);
        setIsMediaModalOpen(true);
    };
    
    const openScreenModal = (mode: 'photo' | 'video') => {
        setScreenModalMode(mode);
        setIsScreenModalOpen(true);
    };

    const handlePasteButtonClick = async () => {
        try {
            if (!navigator.clipboard?.read) {
                setError("Your browser does not support pasting from a button. Please use Ctrl+V or right-click to paste.");
                return;
            }
            const permission = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
            if (permission.state === 'denied') {
                setError('Clipboard access denied. Please grant permission in your browser settings.');
                return;
            }

            const clipboardItems = await navigator.clipboard.read();
            for (const item of clipboardItems) {
                const imageType = item.types.find(type => type.startsWith('image/'));
                if (imageType) {
                    const blob = await item.getType(imageType);
                    handleCapture(blob, 'photo', 'paste');
                    return;
                }
            }
            setError('No image found in the clipboard.');
        } catch (err) {
            console.error('Could not paste from clipboard:', err);
            setError('Failed to paste from clipboard. Permission may have been denied.');
        }
    };

    return (
        <div>
            <div {...getRootProps()} className={`relative border-2 border-dashed rounded-lg p-4 text-center transition-colors duration-300 ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'}`}>
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center space-y-2">
                    <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Drag & drop files (including FHIR .json), {' '}
                        <button type="button" onClick={open} className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none bg-transparent border-0 p-0 cursor-pointer">
                            browse
                        </button>
                        , or paste an image (Ctrl+V or right-click)
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Max 80MB. PDF, DOCX, TXT, JSON (FHIR), PNG, JPG, WEBM, MP4, MOV</p>
                </div>
                {isDragActive && (
                    <div className="absolute inset-0 bg-blue-500 bg-opacity-70 flex flex-col items-center justify-center rounded-lg z-10 border-4 border-dashed border-white">
                        <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>
                        <p className="mt-4 text-2xl font-bold text-white">Drop files to upload</p>
                    </div>
                )}
            </div>

            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                </div>
                <div className="relative flex justify-center">
                    <span className="bg-gray-50 dark:bg-gray-900 px-2 text-xs font-medium text-gray-500 dark:text-gray-400">Or capture source data directly</span>
                </div>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-3">
                 <button type="button" onClick={handlePasteButtonClick} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                    Paste from Clipboard
                </button>
                <button type="button" onClick={() => openMediaModal('photo')} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    Capture Photo
                </button>
                 <button type="button" onClick={() => openMediaModal('video')} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Record Video
                </button>
                <button type="button" onClick={() => openScreenModal('photo')} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    Screenshot Image
                </button>
                <button type="button" onClick={() => openScreenModal('video')} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11a8 8 0 01-8 8m0 0a8 8 0 01-8-8m8 8V3m0 0l-4 4m4-4l4 4" /></svg>
                    Record Screen
                </button>
            </div>

            {error && (
                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-md">
                    <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                </div>
            )}

            {isMediaModalOpen && mediaModalMode && (
                <MediaCaptureModal
                    mode={mediaModalMode}
                    onClose={() => setIsMediaModalOpen(false)}
                    onCapture={handleMediaCapture}
                />
            )}
            {isScreenModalOpen && screenModalMode && (
                <ScreenCaptureModal
                    mode={screenModalMode}
                    onClose={() => setIsScreenModalOpen(false)}
                    onCapture={handleScreenCapture}
                />
            )}
        </div>
    );
};

export default FileUploader;
