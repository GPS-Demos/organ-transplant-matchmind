import type { DicomData, DicomDataset } from '../types';

declare const dicomParser: any;
declare const jpeg: any; // For jpeg-lossless-decoder-js

const TAGS: { [key: string]: { keyword: string, vr: string } } = {
    'x00020010': { keyword: 'TransferSyntaxUID', vr: 'UI' },
    'x00080020': { keyword: 'StudyDate', vr: 'DA' },
    'x00080030': { keyword: 'StudyTime', vr: 'TM' },
    'x00080060': { keyword: 'Modality', vr: 'CS' },
    'x0008103e': { keyword: 'SeriesDescription', vr: 'LO' },
    'x00100010': { keyword: 'PatientName', vr: 'PN' },
    'x0020000e': { keyword: 'SeriesInstanceUID', vr: 'UI' },
    'x00200013': { keyword: 'InstanceNumber', vr: 'IS' },
    'x00201041': { keyword: 'SliceLocation', vr: 'DS' },
    'x00280002': { keyword: 'SamplesPerPixel', vr: 'US' },
    'x00280004': { keyword: 'PhotometricInterpretation', vr: 'CS' },
    'x00280010': { keyword: 'Rows', vr: 'US' },
    'x00280011': { keyword: 'Columns', vr: 'US' },
    'x00280100': { keyword: 'BitsAllocated', vr: 'US' },
    'x00280101': { keyword: 'BitsStored', vr: 'US' },
    'x00280103': { keyword: 'PixelRepresentation', vr: 'US' },
    'x00281050': { keyword: 'WindowCenter', vr: 'DS' },
    'x00281051': { keyword: 'WindowWidth', vr: 'DS' },
    'x00281052': { keyword: 'RescaleIntercept', vr: 'IS' },
    'x00281053': { keyword: 'RescaleSlope', vr: 'DS' },
    'x7fe00010': { keyword: 'PixelData', vr: 'OB' }
};

// Known Transfer Syntaxes
const TransferSyntax = {
    IMPLICIT_VR_LITTLE_ENDIAN: '1.2.840.10008.1.2',
    EXPLICIT_VR_LITTLE_ENDIAN: '1.2.840.10008.1.2.1',
    JPEG_BASELINE: '1.2.840.10008.1.2.4.50',
    JPEG_LOSSLESS_NON_HIERARCHICAL: '1.2.840.10008.1.2.4.70',
    RLE_LOSSLESS: '1.2.840.10008.1.2.5',
    // Future support for other compressions can be added here
    // JPEG_LS_LOSSLESS: '1.2.840.10008.1.2.4.80',
    // JPEG_2000_LOSSLESS: '1.2.840.10008.1.2.4.90',
};

function getPixelDataUncompressed(dataSet: any, pixelDataElement: any): number[] {
    const bitsAllocated = dataSet.uint16('x00280100') ?? 16;
    const pixelRepresentation = dataSet.uint16('x00280103') ?? 0; // 0=unsigned, 1=signed
    const signed = pixelRepresentation === 1;
    const buffer = dataSet.byteArray.slice(pixelDataElement.dataOffset, pixelDataElement.dataOffset + pixelDataElement.length);

    if (bitsAllocated === 8) {
        return signed ? Array.from(new Int8Array(buffer)) : Array.from(new Uint8Array(buffer));
    }
    if (bitsAllocated === 16) {
        if (buffer.length % 2 !== 0) {
            console.warn("Buffer length for 16-bit pixel data is odd; truncating last byte for 16-bit alignment.");
        }
        const numValues = Math.floor(buffer.length / 2);
        const view = new DataView(buffer.buffer, buffer.byteOffset, numValues * 2);
        const values = new Array(numValues);
        for (let i = 0; i < values.length; i++) {
            values[i] = signed ? view.getInt16(i * 2, true) : view.getUint16(i * 2, true);
        }
        return values;
    }
    throw new Error(`Unsupported BitsAllocated: ${bitsAllocated}`);
}

function decodeJPEGBaseline(dataSet: any, pixelDataElement: any): Promise<{ pixelData: number[], width: number, height: number }> {
    return new Promise((resolve, reject) => {
        const fragments = pixelDataElement.fragments;
        if (!fragments || fragments.length === 0) {
            return reject(new Error("No JPEG fragments found in compressed PixelData."));
        }

        let jpegChunks;
        const firstFragmentBytes = dataSet.byteArray.slice(fragments[0].dataOffset, fragments[0].dataOffset + 2);
        if (firstFragmentBytes[0] === 0xFF && firstFragmentBytes[1] === 0xD8) {
            jpegChunks = fragments;
        } else {
            jpegChunks = fragments.slice(1);
        }
        
        if (jpegChunks.length === 0) {
            return reject(new Error("No valid JPEG image fragments found after processing offset table."));
        }
        
        const fragmentBuffers = jpegChunks.map(fragment =>
            dataSet.byteArray.slice(fragment.dataOffset, fragment.dataOffset + fragment.length)
        );

        const blob = new Blob(fragmentBuffers, { type: 'image/jpeg' });
        const imageUrl = URL.createObjectURL(blob);

        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Could not create canvas context for decoding.'));
            
            ctx.drawImage(image, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            
            const grayscalePixels = new Array(imageData.width * imageData.height);
            for (let i = 0; i < grayscalePixels.length; i++) {
                grayscalePixels[i] = imageData.data[i * 4];
            }
            
            URL.revokeObjectURL(imageUrl);
            resolve({ pixelData: grayscalePixels, width: canvas.width, height: canvas.height });
        };
        image.onerror = () => {
            URL.revokeObjectURL(imageUrl);
            reject(new Error('Failed to load decoded JPEG image. The data may be corrupt.'));
        };
        image.src = imageUrl;
    });
}

function decodeJPEGLossless(dataSet: any, pixelDataElement: any): number[] {
    if (!pixelDataElement.fragments || pixelDataElement.fragments.length === 0) {
        throw new Error("No fragments found for JPEG Lossless decoding.");
    }
    
    // The first fragment is the basic offset table, which we skip.
    const imageFragments = pixelDataElement.fragments.slice(1);

    if (imageFragments.length === 0) {
        throw new Error("No JPEG image fragments found after offset table.");
    }

    // For lossless, the image data is typically in one fragment.
    // If multiple fragments were present, they would need to be concatenated.
    const fragment = imageFragments[0];
    const compressedData = dataSet.byteArray.slice(fragment.dataOffset, fragment.dataOffset + fragment.length);
    
    // Use the jpeg-lossless-decoder-js library
    const decodedData = jpeg.lossless.decode(compressedData.buffer, compressedData.byteOffset, compressedData.length);
    
    // The result is a TypedArray (e.g., Uint16Array). Convert to a standard number array.
    return Array.from(decodedData);
}

function decodeRLE(dataSet: any, pixelDataElement: any): number[] {
    const rows = dataSet.uint16('x00280010');
    const cols = dataSet.uint16('x00280011');
    if (!rows || !cols || rows > 16384 || cols > 16384) {
        throw new Error(`Invalid DICOM dimensions for RLE decode: ${rows}x${cols}`);
    }
    const frameSize = rows * cols;
    const bitsAllocated = dataSet.uint16('x00280100');
    if (bitsAllocated !== 8 && bitsAllocated !== 16) {
        throw new Error(`Unsupported BitsAllocated in RLE: ${bitsAllocated}`);
    }
    const bytesPerPixel = bitsAllocated / 8;
    const pixelRepresentation = dataSet.uint16('x00280103') ?? 0;
    const signed = pixelRepresentation === 1;

    const compressedData = dataSet.byteArray.slice(pixelDataElement.dataOffset, pixelDataElement.dataOffset + pixelDataElement.length);
    const compressedView = new DataView(compressedData.buffer, compressedData.byteOffset);
    
    const numSegments = compressedView.getUint32(0, true);
    if (numSegments === 0 || numSegments > 16) {
        // Typically 1 for grayscale, 3 for color. More is unusual for our scope.
        // Fallback or error for planar configurations we don't handle.
        console.warn(`RLE data has ${numSegments} segments, only processing first segment.`);
    }

    const decodedFrameSize = frameSize * bytesPerPixel;
    const decodedBuffer = new ArrayBuffer(decodedFrameSize);
    const decodedView = new DataView(decodedBuffer);
    
    let compressedIdx = 64; // RLE header is 64 bytes
    let decodedIdx = 0;

    while (decodedIdx < decodedFrameSize && compressedIdx < compressedData.length) {
        const controlByte = compressedView.getInt8(compressedIdx++);
        if (controlByte >= 0) { // Literal run
            const runLength = controlByte + 1;
            for (let i = 0; i < runLength; i++) {
                if (decodedIdx < decodedFrameSize && compressedIdx < compressedData.length) {
                    decodedView.setUint8(decodedIdx++, compressedView.getUint8(compressedIdx++));
                }
            }
        } else if (controlByte >= -127 && controlByte <= -1) { // Repeat run
            const runLength = -controlByte + 1;
            if (compressedIdx >= compressedData.length) break;
            const value = compressedView.getUint8(compressedIdx++);
            for (let i = 0; i < runLength; i++) {
                if (decodedIdx < decodedFrameSize) {
                    decodedView.setUint8(decodedIdx++, value);
                }
            }
        }
        // controlByte of -128 is a no-op
    }

    // Convert the raw byte buffer to pixel values
    const outputPixelData = new Array(frameSize);
    if (bytesPerPixel === 1) {
        return signed ? Array.from(new Int8Array(decodedBuffer)) : Array.from(new Uint8Array(decodedBuffer));
    } else if (bytesPerPixel === 2) {
        for (let i = 0; i < frameSize; i++) {
            outputPixelData[i] = signed ? decodedView.getInt16(i * 2, true) : decodedView.getUint16(i * 2, true);
        }
        return outputPixelData;
    }

    throw new Error(`Unsupported RLE bytesPerPixel: ${bytesPerPixel}`);
}


export async function parseDicom(arrayBuffer: ArrayBuffer): Promise<DicomData> {
    const byteArray = new Uint8Array(arrayBuffer);
    const dataSet = dicomParser.parseDicom(byteArray);
    
    const dataset: DicomDataset = {};
    for (const tag in TAGS) {
        const keyword = TAGS[tag].keyword;
        let value: any;
        
        if (dataSet.elements[tag]) {
            if (TAGS[tag].vr === 'DS' || TAGS[tag].vr === 'IS') {
                value = dataSet.string(tag);
                if (value) {
                    const parts = value.split('\\').map(s => parseFloat(s.trim()));
                    value = parts.length > 1 ? parts : parts[0];
                }
            } else if (TAGS[tag].vr === 'US') {
                 value = dataSet.uint16(tag);
            } else if (['CS', 'PN', 'DA', 'UI', 'LO', 'TM'].includes(TAGS[tag].vr)) {
                value = dataSet.string(tag);
            } else {
                 value = dataSet.string(tag);
            }
        }
        
        if (value !== undefined) {
             dataset[keyword] = value;
        }
    }

    const transferSyntax = dataset['TransferSyntaxUID'] || TransferSyntax.IMPLICIT_VR_LITTLE_ENDIAN;
    const pixelDataElement = dataSet.elements.x7fe00010;

    if (!pixelDataElement) {
        throw new Error('PixelData tag (7fe0,0010) not found.');
    }

    let pixelData: number[];
    let isPreWindowed = false;

    switch (transferSyntax.trim()) {
        case TransferSyntax.IMPLICIT_VR_LITTLE_ENDIAN:
        case TransferSyntax.EXPLICIT_VR_LITTLE_ENDIAN:
            pixelData = getPixelDataUncompressed(dataSet, pixelDataElement);
            break;
        case TransferSyntax.JPEG_BASELINE:
            const decodedImage = await decodeJPEGBaseline(dataSet, pixelDataElement);
            pixelData = decodedImage.pixelData;
            dataset.Rows = decodedImage.height;
            dataset.Columns = decodedImage.width;
            isPreWindowed = true;
            break;
        case TransferSyntax.RLE_LOSSLESS:
             pixelData = decodeRLE(dataSet, pixelDataElement);
             isPreWindowed = false; // RLE decoded data is raw and needs windowing
             break;
        case TransferSyntax.JPEG_LOSSLESS_NON_HIERARCHICAL:
             pixelData = decodeJPEGLossless(dataSet, pixelDataElement);
             isPreWindowed = false; // Lossless decoded data is raw and needs windowing
             break;
        // case TransferSyntax.JPEG_2000_LOSSLESS:
        //     // To implement this, you would need a JPEG 2000 decoder library
        //     // pixelData = await decodeJPEG2000(dataSet, pixelDataElement);
        //     // isPreWindowed = false;
        //     throw new Error(`Unsupported Transfer Syntax (JPEG 2000): ${transferSyntax}`);
        default:
            throw new Error(`Unsupported Transfer Syntax: ${transferSyntax}`);
    }

    return { dataset, pixelData, isPreWindowed };
}