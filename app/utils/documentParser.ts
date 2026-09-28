// This file implements the "Structure-First" parsing strategy.

// A token with its geometric position, essential for table reconstruction.
export interface TextToken {
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
}

// A chunk of text identified by a known header.
export interface TextChunk {
    header: string;
    tokens: TextToken[];
    page: number;
}

// Known headers from the user's document analysis, used for deterministic chunking.
const KNOWN_HEADERS = [
    "DONOR INFORMATION", "IMAGING/TESTING HIGHLIGHTS", "MEDICAL & SOCIAL HISTORY",
    "INFECTIOUS DISEASES", "VITAL SIGNS – DONOR MANAGEMENT INDICATORS",
    "COMPLETE BLOOD COUNT (CBC)", "LAB PANEL", "URINALYSIS",
    "ABG’s / VENTILATOR SETTINGS", "CULTURES/MICROBIOLOGY", "MEDICATIONS & FLUIDS",
    "DICOM STUDIES", "TESTS & DIAGNOSES", "HLA", "LEFT KIDNEY", "RIGHT KIDNEY",
    "LIVER", "LUNGS", "HISTORY OF PRESENT ILLNESS", "PAST MEDICAL HISTORY", "SOCIAL HISTORY"
].map(h => h.toLowerCase());

/**
 * Extracts text items from a PDF page along with their geometry.
 * This is the new Stage 1, using the user's recommended `disableCombineTextItems`.
 */
export async function getTextContentWithGeometry(page: any): Promise<TextToken[]> {
    const textContent = await page.getTextContent({ disableCombineTextItems: true });
    return textContent.items.map((item: any) => ({
        text: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width,
        height: item.height,
    }));
}

/**
 * Deterministically chunks text tokens based on known headers.
 * This is the new Stage 2.
 */
export function chunkTextByHeaders(tokens: TextToken[], page: number): TextChunk[] {
    const chunks: TextChunk[] = [];
    let currentChunk: TextChunk | null = null;

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        const potentialHeader = token.text.trim().toLowerCase();

        // Check if the current token (or a sequence of tokens) forms a known header.
        // This is a simplified check; a real implementation might look ahead.
        if (KNOWN_HEADERS.includes(potentialHeader)) {
            if (currentChunk) {
                chunks.push(currentChunk);
            }
            currentChunk = { header: token.text.trim(), tokens: [], page };
        } else {
            if (currentChunk === null) {
                // Create an initial "unknown" chunk if we haven't found a header yet
                currentChunk = { header: "unknown", tokens: [], page };
            }
            currentChunk.tokens.push(token);
        }
    }

    if (currentChunk) {
        chunks.push(currentChunk);
    }
    
    // If no headers were found at all, return the whole page as a single "unknown" chunk
    if (chunks.length === 0 && tokens.length > 0) {
        return [{ header: "unknown", tokens, page }];
    }

    return chunks;
}

/**
 * Reconstructs a table from text tokens using their geometry.
 * This is the core of the new Stage 3 for tabular data.
 * NOTE: This is a simplified implementation for demonstration. A robust version
 * would involve more complex clustering and alignment algorithms.
 */
export function reconstructTableFromTokens(tokens: TextToken[]): Record<string, string>[] {
    if (tokens.length < 2) return [];

    // 1. Identify rows by clustering tokens on the Y-axis
    const rows: TextToken[][] = [];
    let currentRow: TextToken[] = [];
    // Sort primarily by Y, then X to establish reading order
    const sortedTokens = [...tokens].sort((a, b) => a.y - b.y || a.x - b.x); 
    
    if (sortedTokens.length === 0) return [];

    let lastY = sortedTokens[0].y;

    for (const token of sortedTokens) {
        // If the y-coordinate jump is more than half the token height, consider it a new line
        if (Math.abs(token.y - lastY) > token.height * 0.7 && currentRow.length > 0) {
            rows.push(currentRow.sort((a, b) => a.x - b.x)); // Sort tokens in the completed row by X
            currentRow = [];
        }
        currentRow.push(token);
        lastY = token.y;
    }
    if (currentRow.length > 0) {
        rows.push(currentRow.sort((a, b) => a.x - b.x));
    }

    if (rows.length < 2) return []; // Not a table if less than 2 rows

    // 2. Assume first row is the header
    const headerRow = rows[0];
    const dataRows = rows.slice(1);
    const reconstructed: Record<string, string>[] = [];

    // 3. Map data cells to header columns based on X-axis alignment
    for (const dataRow of dataRows) {
        const rowObject: Record<string, string> = Object.create(null);
        // First token is often the row header (e.g., the test name like 'WBC')
        const rowHeaderText = dataRow[0]?.text.trim();

        for (const headerToken of headerRow) {
            // Find the data token that best aligns with this header's column center
            const headerCenterX = headerToken.x + headerToken.width / 2;
            const bestMatch = dataRow.reduce((best, current) => {
                const currentCenterX = current.x + current.width / 2;
                const bestCenterX = best ? (best.x + best.width / 2) : -Infinity;
                return Math.abs(currentCenterX - headerCenterX) < Math.abs(bestCenterX - headerCenterX) ? current : best;
            }, null as TextToken | null);
            
            // Sanitize header text to be a valid key
            const headerKey = headerToken.text.trim().replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
            if (headerKey && !['__proto__', 'constructor', 'prototype'].includes(headerKey)) {
                 rowObject[headerKey] = bestMatch ? bestMatch.text.trim() : "";
            }
        }
        // Add the row header as a special key if it exists
        if(rowHeaderText) {
            rowObject['test_name'] = rowHeaderText;
        }
        reconstructed.push(rowObject);
    }
    
    return reconstructed;
}

/**
 * A simple helper to combine tokens from a narrative chunk back into a string.
 */
export function stringifyChunk(chunk: TextChunk): string {
    return chunk.tokens.map(t => t.text).join(' ').replace(/\s+/g, ' ').trim();
}
