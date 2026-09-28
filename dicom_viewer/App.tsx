import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { parseDicom } from './services/dicomParser';
import { dicomToImage } from './services/imageProcessor';
import type { DicomData, GrayscaleImage, WindowingOptions, WindowPreset, DicomStudy, DicomSeries } from './types';
import ControlsPanel from './components/ControlsPanel';
import DicomViewer from './components/DicomViewer';
import { ViewMode } from './types';

const App: React.FC = () => {
    const [studyData, setStudyData] = useState<DicomStudy | null>(null);
    const [activeSeriesUID, setActiveSeriesUID] = useState<string | null>(null);
    const [currentSliceIndex, setCurrentSliceIndex] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.IMAGE);
    const [windowing, setWindowing] = useState<WindowingOptions>({
        center: undefined,
        width: undefined,
        invert: false,
    });
    const [initialWindowing, setInitialWindowing] = useState<WindowingOptions | null>(null);
    const [activePreset, setActivePreset] = useState<WindowPreset>('auto');
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [fps, setFps] = useState<number>(10);

    const activeSeries = useMemo(() => {
        return studyData && activeSeriesUID ? studyData[activeSeriesUID] : null;
    }, [studyData, activeSeriesUID]);

    // Cine loop effect
    useEffect(() => {
        if (isPlaying && activeSeries && activeSeries.slices.length > 1) {
            const interval = setInterval(() => {
                setCurrentSliceIndex(prev => (prev + 1) % activeSeries.slices.length);
            }, 1000 / fps);
            return () => clearInterval(interval);
        }
    }, [isPlaying, fps, activeSeries]);

    const handleFileChange = useCallback(async (files: FileList) => {
        if (!files || files.length === 0) return;
        
        setIsLoading(true);
        handleReset();

        try {
            const parsePromises = Array.from(files).map(file =>
                file.arrayBuffer().then(buffer => parseDicom(buffer))
            );
            
            const results = await Promise.allSettled(parsePromises);

            const successfullyParsed = results
                .filter(result => result.status === 'fulfilled')
                .map(result => (result as PromiseFulfilledResult<DicomData>).value);
            
            if (successfullyParsed.length === 0) {
                const firstError = results.find(r => r.status === 'rejected') as PromiseRejectedResult | undefined;
                throw firstError ? firstError.reason : new Error("No valid DICOM files found.");
            }
            
            // Group files by SeriesInstanceUID safely using Object.create(null)
            const seriesMap: Record<string, DicomData[]> = Object.create(null);
            successfullyParsed.forEach(dicom => {
                const seriesUID = dicom.dataset.SeriesInstanceUID || 'unknown-series';
                if (!seriesUID || ['__proto__', 'constructor', 'prototype'].includes(seriesUID)) {
                    return;
                }
                if (!Object.prototype.hasOwnProperty.call(seriesMap, seriesUID)) {
                    seriesMap[seriesUID] = [];
                }
                seriesMap[seriesUID].push(dicom);
            });

            const newStudy: DicomStudy = Object.create(null);
            Object.entries(seriesMap).forEach(([uid, slices], index) => {
                // Sort slices within each series
                slices.sort((a, b) => {
                    const posA = a.dataset.SliceLocation ?? a.dataset.InstanceNumber ?? 0;
                    const posB = b.dataset.SliceLocation ?? b.dataset.InstanceNumber ?? 0;
                    return (posA as number) - (posB as number);
                });
                
                const seriesDescription = slices[0].dataset.SeriesDescription || `Series ${index + 1}`;
                
                newStudy[uid] = {
                    seriesInstanceUID: uid,
                    seriesDescription,
                    slices: slices
                };
            });

            setStudyData(newStudy);
            
            const firstSeriesUID = Object.keys(newStudy)[0];
            setActiveSeriesUID(firstSeriesUID);
            
            const firstSlice = newStudy[firstSeriesUID].slices[0];
            const defaultCenter = Array.isArray(firstSlice.dataset.WindowCenter) ? firstSlice.dataset.WindowCenter[0] : firstSlice.dataset.WindowCenter;
            const defaultWidth = Array.isArray(firstSlice.dataset.WindowWidth) ? firstSlice.dataset.WindowWidth[0] : firstSlice.dataset.WindowWidth;

            const initialSettings: WindowingOptions = {
                center: typeof defaultCenter === 'number' ? defaultCenter : undefined,
                width: typeof defaultWidth === 'number' ? defaultWidth : undefined,
                invert: firstSlice.dataset.PhotometricInterpretation === 'MONOCHROME1',
            };

            setWindowing(initialSettings);
            setInitialWindowing(initialSettings);
            setActivePreset('auto');
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : 'An unknown error occurred during parsing.');
        } finally {
            setIsLoading(false);
        }
    }, []);
    
    const dicomData = useMemo(() => {
        if (!activeSeries) return null;
        return activeSeries.slices[currentSliceIndex];
    }, [activeSeries, currentSliceIndex]);

    const renderedImage: GrayscaleImage | null = useMemo(() => {
        if (!dicomData) return null;
        try {
            // No need to clear error here, let the viewer handle it
            return dicomToImage(dicomData, windowing);
        } catch (e) {
             console.error(e);
             setError(e instanceof Error ? e.message : 'Failed to render image.');
            return null;
        }
    }, [dicomData, windowing]);
    
    const handleReset = () => {
        setStudyData(null);
        setActiveSeriesUID(null);
        setCurrentSliceIndex(0);
        setError(null);
        setIsLoading(false);
        setViewMode(ViewMode.IMAGE);
        setIsPlaying(false);
        setInitialWindowing(null);
        setActivePreset('auto');
    };

    const handleSeriesSelect = (seriesUID: string) => {
        setActiveSeriesUID(seriesUID);
        setCurrentSliceIndex(0);
        setIsPlaying(false);
        setViewMode(ViewMode.IMAGE); // Switch back to image view when a new series is selected
    };

    const handleManualSliceChange = (index: number) => {
        setIsPlaying(false);
        setCurrentSliceIndex(index);
    };

    const handlePresetChange = (preset: WindowPreset) => {
        setActivePreset(preset);
        switch (preset) {
            case 'mediastinal':
                setWindowing(w => ({ ...w, center: 50, width: 400 }));
                break;
            case 'lung':
                setWindowing(w => ({ ...w, center: -600, width: 1500 }));
                break;
            case 'auto':
                if (initialWindowing) {
                    setWindowing(initialWindowing);
                }
                break;
        }
    };

    return (
        <div className="min-h-screen bg-gray-800 text-gray-300 flex flex-col">
            <header className="bg-gray-900 shadow-md p-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-cyan-400">DICOM Web Viewer</h1>
            </header>
            <main className="flex-grow flex flex-col md:flex-row p-4 gap-4">
                <div className="w-full md:w-1/3 lg:w-1/4 xl:w-1/5 flex-shrink-0">
                    <ControlsPanel
                        onFileChange={handleFileChange}
                        windowing={windowing}
                        setWindowing={setWindowing}
                        viewMode={viewMode}
                        setViewMode={setViewMode}
                        activeSeries={activeSeries}
                        currentSliceIndex={currentSliceIndex}
                        onManualSliceChange={handleManualSliceChange}
                        isLoading={isLoading}
                        onReset={handleReset}
                        activePreset={activePreset}
                        onPresetChange={handlePresetChange}
                        isPlaying={isPlaying}
                        setIsPlaying={setIsPlaying}
                        fps={fps}
                        setFps={setFps}
                    />
                </div>
                <div className="flex-grow bg-gray-900 rounded-lg p-4 shadow-inner min-h-[50vh] md:min-h-0">
                    <DicomViewer
                        dicomData={dicomData}
                        renderedImage={renderedImage}
                        viewMode={viewMode}
                        isLoading={isLoading}
                        error={error}
                        studyData={studyData}
                        activeSeriesUID={activeSeriesUID}
                        onSeriesSelect={handleSeriesSelect}
                    />
                </div>
            </main>
        </div>
    );
};

export default App;