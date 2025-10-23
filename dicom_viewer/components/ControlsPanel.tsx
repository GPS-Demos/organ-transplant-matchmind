import React, { useRef } from 'react';
import type { DicomSeries, WindowingOptions, WindowPreset } from '../types';
import { ViewMode } from '../types';
import { FileIcon, ResetIcon, ViewIcon, MetadataIcon, SeriesIcon, PlayIcon, PauseIcon } from './Icons';

interface ControlsPanelProps {
    onFileChange: (files: FileList) => void;
    windowing: WindowingOptions;
    setWindowing: React.Dispatch<React.SetStateAction<WindowingOptions>>;
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
    activeSeries: DicomSeries | null;
    currentSliceIndex: number;
    onManualSliceChange: (index: number) => void;
    isLoading: boolean;
    onReset: () => void;
    activePreset: WindowPreset;
    onPresetChange: (preset: WindowPreset) => void;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
    fps: number;
    setFps: (fps: number) => void;
}

const ControlsPanel: React.FC<ControlsPanelProps> = ({
    onFileChange,
    windowing,
    setWindowing,
    viewMode,
    setViewMode,
    activeSeries,
    currentSliceIndex,
    onManualSliceChange,
    isLoading,
    onReset,
    activePreset,
    onPresetChange,
    isPlaying,
    setIsPlaying,
    fps,
    setFps,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            onFileChange(event.target.files);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };
    
    const getButtonClass = (mode: ViewMode) => {
        const baseClass = "w-full flex items-center justify-start p-3 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400";
        const activeClass = "bg-cyan-500 text-white";
        const inactiveClass = "bg-gray-700 hover:bg-gray-600";
        const disabledClass = "bg-gray-600 cursor-not-allowed text-gray-500";
        
        if (!activeSeries) return `${baseClass} ${disabledClass}`;
        return `${baseClass} ${viewMode === mode ? activeClass : inactiveClass}`;
    };

    const getPresetButtonClass = (preset: WindowPreset) => {
        const baseClass = "w-full p-2 rounded-md text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400";
        const activeClass = "bg-cyan-500 text-white font-semibold";
        const inactiveClass = "bg-gray-700 hover:bg-gray-600";
        return `${baseClass} ${activePreset === preset ? activeClass : inactiveClass}`;
    };

    const hasMultipleSlices = activeSeries && activeSeries.slices.length > 1;

    return (
        <div className="bg-gray-900 p-4 rounded-lg shadow-lg h-full flex flex-col space-y-6">
            <div>
                <input
                    type="file"
                    accept=".dcm"
                    onChange={handleFileSelect}
                    ref={fileInputRef}
                    className="hidden"
                    disabled={isLoading}
                    multiple
                    // @ts-ignore
                    webkitdirectory=""
                    mozdirectory=""
                />
                <button
                    onClick={triggerFileSelect}
                    disabled={isLoading}
                    className="w-full bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-700 transition duration-300 flex items-center justify-center disabled:bg-gray-500"
                >
                    <FileIcon />
                    <span className="ml-2">{activeSeries ? 'Load New Study' : 'Load DICOM Folder'}</span>
                </button>
                 {activeSeries && (
                    <button
                        onClick={onReset}
                        className="w-full mt-2 bg-gray-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-300 flex items-center justify-center"
                    >
                       <ResetIcon />
                       <span className="ml-2">Clear</span>
                    </button>
                )}
            </div>

            <div className="flex-grow space-y-4">
                <h2 className="text-lg font-semibold border-b border-gray-700 pb-2">View Options</h2>
                <div className="space-y-2">
                     <button onClick={() => setViewMode(ViewMode.IMAGE)} disabled={!activeSeries} className={getButtonClass(ViewMode.IMAGE)}>
                        <ViewIcon /><span className="ml-3">Image View</span>
                    </button>
                     <button onClick={() => setViewMode(ViewMode.SERIES)} disabled={!activeSeries} className={getButtonClass(ViewMode.SERIES)}>
                        <SeriesIcon /><span className="ml-3">Series</span>
                    </button>
                    <button onClick={() => setViewMode(ViewMode.METADATA)} disabled={!activeSeries} className={getButtonClass(ViewMode.METADATA)}>
                        <MetadataIcon /><span className="ml-3">Metadata</span>
                    </button>
                </div>
            </div>

            {hasMultipleSlices && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b border-gray-700 pb-2">Slice Navigation</h2>
                     <div>
                        <label htmlFor="slice" className="block text-sm font-medium text-gray-400">
                            Slice: {currentSliceIndex + 1} / {activeSeries.slices.length}
                        </label>
                        <input
                            id="slice"
                            type="range"
                            min={0}
                            max={activeSeries.slices.length - 1}
                            value={currentSliceIndex}
                            onChange={(e) => onManualSliceChange(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                </div>
            )}
            
            {hasMultipleSlices && (
                 <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b border-gray-700 pb-2">Cine Controls</h2>
                    <div className="flex items-center space-x-4">
                        <button 
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="bg-gray-700 p-2 rounded-full hover:bg-gray-600 transition"
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                        >
                            {isPlaying ? <PauseIcon /> : <PlayIcon />}
                        </button>
                         <div className="flex-grow">
                             <label htmlFor="fps" className="block text-sm font-medium text-gray-400">
                                FPS: {fps}
                            </label>
                            <input
                                id="fps"
                                type="range"
                                min={1}
                                max={30}
                                value={fps}
                                onChange={(e) => setFps(parseInt(e.target.value, 10))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>
                </div>
            )}

            {activeSeries && (
                 <div className="space-y-4">
                    <h2 className="text-lg font-semibold border-b border-gray-700 pb-2">Image Adjustments</h2>
                    <div className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Window Presets</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => onPresetChange('mediastinal')} className={getPresetButtonClass('mediastinal')}>Mediastinal</button>
                                <button onClick={() => onPresetChange('lung')} className={getPresetButtonClass('lung')}>Lung</button>
                                <button onClick={() => onPresetChange('auto')} className={`${getPresetButtonClass('auto')} col-span-2`}>Auto / Default</button>
                            </div>
                        </div>
                        <div className="flex items-center pt-2">
                            <input
                                id="invert"
                                type="checkbox"
                                checked={windowing.invert}
                                onChange={(e) => setWindowing(w => ({ ...w, invert: e.target.checked }))}
                                className="h-4 w-4 text-cyan-600 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500"
                            />
                            <label htmlFor="invert" className="ml-2 block text-sm text-gray-300">
                                Invert Image
                            </label>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ControlsPanel;