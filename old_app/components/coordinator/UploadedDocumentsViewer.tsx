import React, { useState, useMemo, useEffect } from 'react';
import { UploadedFile } from '../../types';
import Card from '../Card';
import Section from '../Section';
import UploadedFileItem from './UploadedFileItem';
import DocumentPreviewModal from './DocumentPreviewModal';

interface UploadedDocumentsViewerProps {
    files: UploadedFile[];
}

const UploadedDocumentsViewer: React.FC<UploadedDocumentsViewerProps> = ({ files }) => {
    const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
    const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

    const categoryOrder = [
        'Summaries & Histories',
        'Radiology & Imaging',
        'Cardiac Reports',
        'Lab Results',
        'Vitals & Ventilator',
        'Other Documents'
    ];

    const CATEGORIES: Record<string, string[]> = {
        'Summaries & Histories': ['summary', 'history', 'udrai', 'interview', 'notes'],
        'Radiology & Imaging': ['radiology', 'ct', 'cxr', 'x-ray', 'image', 'imaging', 'video'],
        'Cardiac Reports': ['cardiac', 'echo', 'ecg', 'ekg', 'cardiology'],
        'Lab Results': ['lab', 'labs', 'cbc', 'renal', 'liver', 'serology'],
        'Vitals & Ventilator': ['vitals', 'ventilator', 'vent'],
    };

    const getCategory = (file: UploadedFile): string => {
        const mediaType = file.mediaType?.toLowerCase() || file.file.type.toLowerCase() || '';
        for (const [category, keywords] of Object.entries(CATEGORIES)) {
            if (keywords.some(keyword => mediaType.includes(keyword))) {
                return category;
            }
        }
        return 'Other Documents';
    };

    const categorizedFiles = useMemo(() => {
        return files.reduce((acc, file) => {
            const category = getCategory(file);
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(file);
            return acc;
        }, {} as Record<string, UploadedFile[]>);
    }, [files]);
    
    useEffect(() => {
        const initialOpenState = Object.keys(categorizedFiles).reduce((acc, key) => {
            acc[key] = true;
            return acc;
        }, {} as Record<string, boolean>);
        setOpenCategories(initialOpenState);
    }, [categorizedFiles]);

    const toggleCategory = (category: string) => {
        setOpenCategories(prev => ({ ...prev, [category]: !prev[category] }));
    };

    return (
        <>
            <Card>
                <Section title="Uploaded Source Documents">
                    {files.length > 0 ? (
                        <div className="space-y-4">
                            {categoryOrder.map(category => {
                                if (!categorizedFiles[category] || categorizedFiles[category].length === 0) {
                                    return null;
                                }
                                return (
                                    <div key={category} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <button
                                            className="w-full text-left p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none rounded-t-lg"
                                            onClick={() => toggleCategory(category)}
                                            aria-expanded={!!openCategories[category]}
                                        >
                                            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{category} ({categorizedFiles[category].length})</h4>
                                            <svg
                                                className={`w-5 h-5 text-gray-500 dark:text-gray-400 transform transition-transform ${openCategories[category] ? 'rotate-180' : ''}`}
                                                fill="none" stroke="currentColor" viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>
                                        {openCategories[category] && (
                                            <div className="p-4 bg-white dark:bg-gray-800 rounded-b-lg">
                                                <div className="space-y-3">
                                                    {categorizedFiles[category].map(file => (
                                                        <UploadedFileItem key={file.id} file={file} onItemClick={setPreviewFile} />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-200">No Documents Uploaded</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Successfully processed documents will appear here.
                            </p>
                        </div>
                    )}
                </Section>
            </Card>

            {previewFile && (
                <DocumentPreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
            )}
        </>
    );
};

export default UploadedDocumentsViewer;
