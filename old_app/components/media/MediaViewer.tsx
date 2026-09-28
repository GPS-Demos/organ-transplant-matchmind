

import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import { UploadedFile } from '../../types';
import MediaPreviewModal from './MediaPreviewModal';

interface MediaViewerProps {
    files: UploadedFile[];
}

const ALLOWED_MEDIA_TYPES = [
    'chest x-ray',
    'ct scan',
    'ct scan screenshot',
    'echocardiogram',
    'radiology',
    'cardiology',
    'organ picture',
    'pathology',
];

const MediaThumbnail: React.FC<{ file: UploadedFile; onClick: () => void }> = ({ file, onClick }) => {
    const [url, setUrl] = useState<string>('');

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file.file);
        setUrl(objectUrl);
        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [file.file]);

    return (
        <div className="relative group cursor-pointer" onClick={onClick}>
            <div className="aspect-square bg-slate-100 dark:bg-gray-700 rounded-lg overflow-hidden border border-slate-200 dark:border-gray-600">
                {url && (file.file.type.startsWith('image/') ? (
                    <img src={url} alt={file.file.name} className="w-full h-full object-cover" />
                ) : (
                    <video src={url} className="w-full h-full object-cover" />
                ))}
            </div>
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate" title={file.file.name}>{file.file.name}</p>
        </div>
    );
};

const MediaViewer: React.FC<MediaViewerProps> = ({ files }) => {
    const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);

    const mediaFiles = files.filter(f => 
        (f.file.type.startsWith('image/') || f.file.type.startsWith('video/')) &&
        f.mediaType &&
        ALLOWED_MEDIA_TYPES.includes(f.mediaType.toLowerCase())
    );

    return (
        <>
            <div className="space-y-8">
                <Card>
                    <Section title="Images & Videos">
                        {mediaFiles.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {mediaFiles.map(file => (
                                    <MediaThumbnail
                                        key={file.id}
                                        file={file}
                                        onClick={() => setSelectedFile(file)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                                <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-200">Secure Media Gallery</h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">For HIPAA compliance, only clinically relevant, de-identified media like X-rays and CT scans will be displayed here.</p>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Source documents and sensitive images are not shown.</p>
                            </div>
                        )}
                    </Section>
                </Card>
            </div>

            {selectedFile && (
                <MediaPreviewModal file={selectedFile} onClose={() => setSelectedFile(null)} />
            )}
        </>
    );
};

export default MediaViewer;