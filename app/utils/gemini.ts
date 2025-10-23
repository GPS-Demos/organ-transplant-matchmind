import { GoogleGenAI } from "@google/genai";
import { PROMPT_TEMPLATES } from './prompts';
import { DonorData, Management } from "../types";
import { fileToBase64 } from "./fileUtils";
import { ExtractedData, mergeDonorData } from "./dataMerger";
import { DONOR_DATA_TEMPLATE } from "../constants";

// This is a global declaration for the pdf.js library loaded from the CDN
declare const pdfjsLib: any;

// Ensure the API key is available from environment variables
const apiKey = import.meta.env.VITE_API_KEY;
if (!apiKey) {
    throw new Error("VITE_API_KEY environment variable not set. Please add it to your .env file.");
}

const ai = new GoogleGenAI({ apiKey });

type AiToolName = keyof typeof PROMPT_TEMPLATES;

/**
 * A generic function to run any AI tool defined in the prompt templates.
 * This has been corrected to handle multimodal inputs properly.
 */
export async function runAiTool<T>(toolName: AiToolName, data: any): Promise<T> {
    const template = PROMPT_TEMPLATES[toolName];
    if (!template) {
        throw new Error(`AI tool "${toolName}" not found.`);
    }
    
    const prompt = template.getPrompt(data);
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            // Correctly construct the request with multimodal parts if an image is present
            contents: data.image 
                ? { parts: [{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: data.image } }] }
                : prompt,
            config: {
                responseMimeType: 'application/json',
                temperature: 0.1,
            },
        });

        const text = response.text;
        return JSON.parse(text) as T;

    } catch (error: any) {
        console.error(`Error running AI tool "${toolName}":`, error);
        if (error.message) {
             throw new Error(`got status: ${error.status || 'unknown'}. ${error.message}`);
        }
        throw new Error(`API call for AI tool "${toolName}" failed with an unknown error.`);
    }
}

/**
 * The new "Structure-First" data extraction pipeline.
 * It processes PDFs page by page as images, or handles single image files.
 */
export async function extractDataFromFile(
    file: File,
    onProgress: (progress: { processedPages: number, totalPages: number }) => void
): Promise<ExtractedData> {
    const fileType = file.type;

    if (fileType === 'application/pdf') {
        const fileBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: fileBuffer }).promise;
        const totalPages = pdf.numPages;
        // Start with a clean template to avoid the "cannot read property of undefined" error.
        let aggregatedData: DonorData = JSON.parse(JSON.stringify(DONOR_DATA_TEMPLATE));

        for (let i = 1; i <= totalPages; i++) {
            try {
                const page = await pdf.getPage(i);
                // Use a higher scale for better image quality and OCR accuracy
                const viewport = page.getViewport({ scale: 2.0 }); 
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                if (!context) {
                    throw new Error('Could not get canvas context');
                }

                await page.render({ canvasContext: context, viewport: viewport }).promise;
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9); // High quality JPEG
                const base64Image = dataUrl.split(',')[1];

                if (!base64Image) {
                    console.warn(`Could not get base64 image for page ${i}`);
                    continue; // Skip page if conversion fails
                }
                
                const pageData = await runAiTool<ExtractedData>('visual_document_analyzer', { image: base64Image });
                
                // Merge the results from this page into the main object
                aggregatedData = mergeDonorData(aggregatedData, pageData);

                onProgress({ processedPages: i, totalPages });
            } catch (pageError) {
                console.error(`Skipping PDF page ${i} of ${file.name} due to an error:`, pageError);
                // Still report progress even if a page fails
                onProgress({ processedPages: i, totalPages });
                // We continue to the next page instead of stopping the whole process
            }
        }
        return aggregatedData as ExtractedData;

    } else if (fileType.startsWith('image/')) {
        const base64Image = await fileToBase64(file);
        onProgress({ processedPages: 1, totalPages: 1 });
        return await runAiTool<ExtractedData>('visual_document_analyzer', { image: base64Image });

    } else {
        // In the future, we could add text extraction here for .txt or .docx
        throw new Error(`Unsupported file type for AI extraction: ${fileType}`);
    }
}


/**
 * Rewrites a section of text based on user instructions.
 */
export async function rewriteSection(originalText: string, instructions: string): Promise<string> {
    const template = PROMPT_TEMPLATES.rewriteText;
    const prompt = template.getPrompt({ originalText, instructions });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7,
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error('Error in rewriteSection:', error);
        throw new Error('Failed to rewrite section using AI.');
    }
}


/**
 * Generates a specific report summary (e.g., for lung, management).
 */
export async function generateReportSummary<T>(reportType: 'lung' | 'heart' | 'kidney' | 'liver' | 'management', donorData: DonorData): Promise<T> {
    const toolName = `${reportType}_analyzer_tool` as AiToolName;
    if (reportType === 'management') {
         return runAiTool<T>('management_planner_tool', donorData);
    }
    return runAiTool<T>(toolName, donorData);
}
