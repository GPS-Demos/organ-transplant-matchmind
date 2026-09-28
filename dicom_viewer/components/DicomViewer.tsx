
import React, { useRef, useEffect } from 'react';
import type { DicomData, GrayscaleImage, DicomStudy } from '../types';
import { ViewMode } from '../types';
import { FileIcon } from './Icons';

interface DicomViewerProps {
    dicomData: DicomData | null;
    renderedImage: GrayscaleImage | null;
    viewMode: ViewMode;
    isLoading: boolean;
    error: string | null;
    studyData: DicomStudy | null;
    activeSeriesUID: string | null;
    onSeriesSelect: (uid: string) => void;
}

const WelcomeScreen: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
        <FileIcon className="w-24 h-24 mb-4" />
        <h2 className="text-2xl font-semibold">Welcome to the DICOM Viewer</h2>
        <p className="mt-2">Please load a DICOM folder using the control panel to begin.</p>
    </div>
);

const LoadingScreen: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-cyan-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg">Parsing DICOM files...</p>
    </div>
);

const ErrorScreen: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center h-full text-center text-red-400 bg-red-900/20 rounded-lg p-4">
        <h2 className="text-2xl font-bold">Error</h2>
        <p className="mt-2 max-w-md">{message}</p>
        <p className="mt-4 text-sm text-gray-400">Please try a different folder or ensure it contains valid DICOM files.</p>
    </div>
);

const formatDicomDate = (dicomDate: string | undefined): string | null => {
    if (!dicomDate || typeof dicomDate !== 'string' || dicomDate.length !== 8) {
        return null;
    }
    const year = dicomDate.substring(0, 4);
    const month = dicomDate.substring(4, 6);
    const day = dicomDate.substring(6, 8);
    return `${year}-${month}-${day}`;
};

const formatDicomTime = (dicomTime: string | undefined): string | null => {
    if (!dicomTime || typeof dicomTime !== 'string' || dicomTime.length < 2) {
        return null;
    }
    const hh = dicomTime.substring(0, 2);
    const mm = dicomTime.substring(2, 4) || '00';
    const ss = dicomTime.substring(4, 6) || '00';
    return `${hh}:${mm}:${ss}`;
};


const ImageViewer: React.FC<{ image: GrayscaleImage; studyDate?: string; studyTime?: string }> = ({ image, studyDate, studyTime }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current || !image) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx || !image || image.width <= 0 || image.height <= 0 || image.width > 16384 || image.height > 16384) return;

        canvas.width = image.width;
        canvas.height = image.height;

        const imageData = ctx.createImageData(image.width, image.height);
        for (let i = 0; i < image.pixels.length; i++) {
            const pixelValue = image.pixels[i];
            imageData.data[i * 4] = pixelValue;     // R
            imageData.data[i * 4 + 1] = pixelValue; // G
            imageData.data[i * 4 + 2] = pixelValue; // B
            imageData.data[i * 4 + 3] = 255;        // A
        }
        ctx.putImageData(imageData, 0, 0);

        const formattedDate = formatDicomDate(studyDate);
        const formattedTime = formatDicomTime(studyTime);
        
        if (formattedDate || formattedTime) {
            const fontSize = Math.max(14, Math.min(canvas.width / 40, 20));
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 5;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            
            let yPos = 10;
            const lineHeight = fontSize + 5;

            if (formattedDate) {
                ctx.fillText(`Study Date: ${formattedDate}`, 10, yPos);
                yPos += lineHeight;
            }
            if (formattedTime) {
                 ctx.fillText(`Study Time: ${formattedTime}`, 10, yPos);
            }
            
            ctx.shadowBlur = 0;
        }

    }, [image, studyDate, studyTime]);

    return (
        <div className="w-full h-full flex items-center justify-center bg-black rounded-md overflow-hidden">
            <canvas ref={canvasRef} className="max-w-full max-h-full object-contain" />
        </div>
    );
};

const MetadataViewer: React.FC<{ dataset: DicomData['dataset'] }> = ({ dataset }) => (
    <div className="w-full h-full bg-gray-800 rounded-md p-4 overflow-auto">
        <h3 className="text-xl font-bold text-cyan-400 mb-4">DICOM Metadata</h3>
        <pre className="text-sm whitespace-pre-wrap">
            {JSON.stringify(dataset, (key, value) => {
                 if (key === 'PixelData') return value ? `[...${value.length ?? 0} bytes...]` : '[...empty...]';
                 if (value instanceof Uint8Array) return `[...binary data...]`;
                 return value;
            }, 2)}
        </pre>
    </div>
);

const SeriesViewer: React.FC<{ 
    studyData: DicomStudy; 
    activeSeriesUID: string | null; 
    onSeriesSelect: (uid: string) => void; 
}> = ({ studyData, activeSeriesUID, onSeriesSelect }) => (
    <div className="w-full h-full bg-gray-800 rounded-md p-4 overflow-auto">
        <h3 className="text-xl font-bold text-cyan-400 mb-4 border-b border-gray-700 pb-2">Available Series</h3>
        <div className="space-y-2">
            {Object.values(studyData).map((series) => {
                const isActive = series.seriesInstanceUID === activeSeriesUID;
                const buttonClass = `w-full text-left p-3 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                    isActive ? 'bg-cyan-600 text-white font-semibold' : 'bg-gray-700 hover:bg-gray-600'
                }`;
                return (
                    <button 
                        key={series.seriesInstanceUID} 
                        onClick={() => onSeriesSelect(series.seriesInstanceUID)}
                        className={buttonClass}
                    >
                        <p className="font-medium">{series.seriesDescription}</p>
                        <p className="text-sm opacity-80">{series.slices.length} slices</p>
                    </button>
                );
            })}
        </div>
    </div>
);


const DicomViewer: React.FC<DicomViewerProps> = ({ dicomData, renderedImage, viewMode, isLoading, error, studyData, activeSeriesUID, onSeriesSelect }) => {
    if (isLoading) {
        return <LoadingScreen />;
    }
    if (error) {
        return <ErrorScreen message={error} />;
    }
    if (!dicomData || !studyData) {
        return <WelcomeScreen />;
    }

    const renderContent = () => {
        switch (viewMode) {
            case ViewMode.IMAGE:
                return renderedImage ? <ImageViewer image={renderedImage} studyDate={dicomData?.dataset?.StudyDate} studyTime={dicomData?.dataset?.StudyTime} /> : <ErrorScreen message="Could not render image."/>;
            case ViewMode.METADATA:
                return <MetadataViewer dataset={dicomData.dataset} />;
            case ViewMode.SERIES:
                 return <SeriesViewer studyData={studyData} activeSeriesUID={activeSeriesUID} onSeriesSelect={onSeriesSelect} />;
            default:
                return <WelcomeScreen />;
        }
    };
    
    return <div className="w-full h-full">{renderContent()}</div>;
};

export default DicomViewer;