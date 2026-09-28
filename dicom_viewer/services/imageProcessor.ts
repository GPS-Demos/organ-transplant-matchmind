import type { DicomData, WindowingOptions, GrayscaleImage, HistogramData } from '../types';

function getFirstNumber(value: any): number | undefined {
    if (typeof value === 'number') return value;
    if (Array.isArray(value) && typeof value[0] === 'number') return value[0];
    return undefined;
}

export function dicomToImage(dicomData: DicomData, options: WindowingOptions): GrayscaleImage {
    const { dataset, pixelData, isPreWindowed } = dicomData;
    const rows = dataset.Rows;
    const columns = dataset.Columns;

    if (!rows || !columns) throw new Error("Dataset missing Rows or Columns");
    if (pixelData.length !== rows * columns) throw new Error("Pixel data length does not match image dimensions");

    const scaledPixels = new Uint8ClampedArray(pixelData.length);
    let minPixelValue = Infinity;
    let maxPixelValue = -Infinity;

    if (isPreWindowed) {
        // Data is already 8-bit, likely from a decoded JPEG. No windowing needed.
        for (let i = 0; i < pixelData.length; i++) {
            const val = pixelData[i];
            scaledPixels[i] = options.invert ? 255 - val : val;
            if (val < minPixelValue) minPixelValue = val;
            if (val > maxPixelValue) maxPixelValue = val;
        }
    } else {
        // Apply windowing to raw pixel data
        const slope = dataset.RescaleSlope ?? 1.0;
        const intercept = dataset.RescaleIntercept ?? 0.0;
        
        const rescaledPixels = pixelData.map(val => val * slope + intercept);

        for (const val of rescaledPixels) {
            if (val < minPixelValue) minPixelValue = val;
            if (val > maxPixelValue) maxPixelValue = val;
        }
        
        let wc = getFirstNumber(options.center);
        let ww = getFirstNumber(options.width);

        if (wc === undefined) wc = getFirstNumber(dataset.WindowCenter);
        if (ww === undefined) ww = getFirstNumber(dataset.WindowWidth);
        
        let minVal, maxVal;
        if (wc === undefined || ww === undefined || ww === 0) {
            minVal = minPixelValue;
            maxVal = maxPixelValue;
        } else {
            minVal = wc - ww / 2;
            maxVal = wc + ww / 2;
        }

        if (maxVal <= minVal) maxVal = minVal + 1;
        
        const range = maxVal - minVal;
        
        for (let i = 0; i < rescaledPixels.length; i++) {
            const val = rescaledPixels[i];
            let scaledVal = Math.round(((val - minVal) / range) * 255);
            
            if (options.invert) {
                scaledVal = 255 - scaledVal;
            }

            scaledPixels[i] = scaledVal;
        }
    }


    return {
        width: columns,
        height: rows,
        pixels: scaledPixels,
        minPixelValue,
        maxPixelValue
    };
}

export function generateHistogram(image: GrayscaleImage, bins: number = 32): HistogramData {
    if (bins <= 0) throw new Error("Number of bins must be positive");
    
    const binSize = 256 / bins;
    const counts = new Array(bins).fill(0);

    for (const value of image.pixels) {
        const index = Math.min(Math.floor(value / binSize), bins - 1);
        counts[index]++;
    }

    const binEdges = Array.from({ length: bins + 1 }, (_, i) => Math.round(i * binSize));
    const maxCount = counts.reduce((max, val) => (val > max ? val : max), 0);

    return { counts, binEdges, maxCount };
}

export function generateAsciiArt(image: GrayscaleImage, width: number = 80): string {
    if (width <= 0) throw new Error("ASCII art width must be positive");
    const safeWidth = Math.min(Math.floor(width), 200);

    const scale = image.width / safeWidth;
    const height = Math.floor(image.height / scale / 1.8); // Adjust for character aspect ratio
    const chars = " .:-=+*#%@";
    let result = '';

    for (let y = 0; y < height; y++) {
        let row = '';
        for (let x = 0; x < safeWidth; x++) {
            const srcX = Math.floor(x * scale);
            const srcY = Math.floor(y * scale * 1.8);
            const value = image.pixels[srcY * image.width + srcX];
            const charIndex = Math.floor((value / 255) * (chars.length - 1));
            row += chars[charIndex];
        }
        result += row + '\n';
    }
    return result;
}