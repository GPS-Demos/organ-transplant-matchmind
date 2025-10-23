export interface DicomTag {
    name: string;
    vr: string;
    value: any;
}

export type DicomDataset = { [key:string]: any };

export interface DicomData {
    dataset: DicomDataset;
    pixelData: number[];
    isPreWindowed?: boolean;
}

export interface DicomSeries {
    seriesInstanceUID: string;
    seriesDescription: string;
    slices: DicomData[];
}

export type DicomStudy = {
    [seriesUID: string]: DicomSeries;
};

export interface WindowingOptions {
    center?: number;
    width?: number;
    invert: boolean;
}

export interface GrayscaleImage {
    width: number;
    height: number;
    pixels: Uint8ClampedArray;
    minPixelValue: number;
    maxPixelValue: number;
}

export interface HistogramData {
    counts: number[];
    binEdges: number[];
    maxCount: number;
}

export enum ViewMode {
    IMAGE = 'IMAGE',
    METADATA = 'METADATA',
    SERIES = 'SERIES',
}

export type WindowPreset = 'auto' | 'mediastinal' | 'lung';