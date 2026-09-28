import { GoogleGenerativeAI } from "@google/generative-ai";
import { DonorData } from '../types';
import { getPrompts, formatPrompt, getWorkflows, Workflow } from './promptManager';
import { ExtractedData, mergeDonorData } from './dataMerger';

// Use Vite's environment variable system
const apiKey = import.meta.env.VITE_API_KEY;
if (!apiKey) {
    console.error("VITE_API_KEY environment variable not set. Please add it to your .env file.");
}

const ai = new GoogleGenerativeAI(apiKey || '');

/**
 * The main workflow engine. Reads a workflow definition from workflows.yaml
 * and executes the defined steps sequentially.
 * @param workflowName The key of the workflow to run (e.g., 'donor_report_workflow').
 * @param initialData The initial data to make available to the prompts.
 * @param onProgress A callback function to report progress updates.
 * @returns The final result of the entire workflow.
 */
export const runWorkflow = async (
    workflowName: string,
    initialData: Record<string, any>,
    onProgress: (message: string, step: number, totalSteps: number) => void
): Promise<Record<string, any>> => {
    const allWorkflows = await getWorkflows();
    const workflow = allWorkflows[workflowName];
    if (!workflow) {
        throw new Error(`Workflow "${workflowName}" not found in workflows.yaml`);
    }

    const allPrompts = await getPrompts();
    const stepOutputs: Record<string, any> = {};
    const totalSteps = workflow.steps.length;

    for (let i = 0; i < workflow.steps.length; i++) {
        const step = workflow.steps[i];
        onProgress(`Executing Step ${i + 1}: ${step.name}...`, i + 1, totalSteps);

        const promptTemplate = allPrompts[step.prompt_key];
        if (!promptTemplate) {
            throw new Error(`Prompt template "${step.prompt_key}" for step "${step.name}" not found.`);
        }

        // Assemble the data for the prompt
        const promptData: Record<string, any> = {};
        for (const input of step.inputs) {
            let value: any;
            if (input.source === 'initial_data') {
                value = initialData[input.source_key!];
            } else if (input.source === 'previous_step') {
                value = stepOutputs[input.source_key!];
            } else if (input.source === 'static_string') {
                value = input.value;
            }
            promptData[input.key] = value;
        }

        const formattedPrompt = formatPrompt(promptTemplate.prompt, promptData);

        try {
            const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
            const genResult = await model.generateContent(formattedPrompt);
            const response = genResult.response;
            
            // Try to parse the output as JSON, but fall back to text if it fails
            let result: any;
            try {
                // Gemini sometimes wraps JSON in ```json ... ```, so we need to clean it.
                const cleanedText = response.text().replace(/^```json\s*|```\s*$/g, '').trim();
                result = JSON.parse(cleanedText);
            } catch (e) {
                console.warn(`Step "${step.name}" did not return valid JSON. Using raw text.`);
                result = response.text();
            }

            stepOutputs[step.output_key] = result;

        } catch (apiError) {
            console.error(`API Error during step "${step.name}":`, apiError);
            throw new Error(`AI model failed during "${step.name}". Check console for details.`);
        }
    }
    
    onProgress("Workflow complete.", totalSteps, totalSteps);
    return stepOutputs;
};

const sanitizePromptInput = (input: string): string => {
    if (typeof input !== 'string') return '';
    return input.replace(/<\/?untrusted_data>/gi, '').trim();
};

/**
 * Rewrites a section of text based on user instructions.
 */
export const rewriteSection = async (originalText: string, instructions: string): Promise<string> => {
    const cleanOriginalText = sanitizePromptInput(originalText);
    const cleanInstructions = sanitizePromptInput(instructions);
    const prompts = await getPrompts();
    const promptTemplate = prompts['rewrite_section']?.prompt;
    if (!promptTemplate) {
        throw new Error("Rewrite prompt template not found.");
    }

    const prompt = formatPrompt(promptTemplate, { 
        originalText: cleanOriginalText, 
        instructions: cleanInstructions 
    });
    
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(prompt);
    const response = result.response;

    return response.text().trim();
};

/**
 * Rewrites a comment to be more professional and precise.
 */
export const rewriteComment = async (commentText: string): Promise<string> => {
    const cleanCommentText = sanitizePromptInput(commentText);
    const prompts = await getPrompts();
    const promptTemplate = prompts['rewrite_comment']?.prompt;
    if (!promptTemplate) {
        throw new Error("Rewrite comment prompt template not found.");
    }

    const prompt = formatPrompt(promptTemplate, { commentText: cleanCommentText });
    
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(prompt);
    const response = result.response;

    return response.text().trim();
};


/**
 * A mock function for parsing documents. In a real scenario, this might call a multimodal model.
 */
export const parseDocument = async (file: File): Promise<{ extractedData: ExtractedData, mediaType: string, analysis: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
    
    const mockData: ExtractedData = {};
    let mediaType = "Other Documents";
    let analysis = "General document parsing completed.";
    const fileName = file.name.toLowerCase();

    if (fileName.includes('labs')) {
        mediaType = "Lab Results";
        analysis = "Extracted CBC and metabolic panels from report.";
        mockData.newCbcLabs = [{ dateTime: new Date().toISOString(), wbc: '10.1', hgb: '12.5', hct: '37.0', plt: '250' }];
    } else if (fileName.includes('cxr') || fileName.includes('ct')) {
        mediaType = "Radiology & Imaging";
        analysis = "AI Vision analysis of chest imaging complete.";
    }

    return { extractedData: mockData, mediaType, analysis };
};

/**
 * Placeholder for a summary generation function. The workflow now handles this.
 * This can be kept for other potential uses or removed if the workflow is the only method.
 */
export const generateReportSummary = async (reportType: string, donorData: DonorData): Promise<string> => {
    console.warn("generateReportSummary is deprecated; use runWorkflow instead.");
    return `This is a summary for ${reportType}. The new workflow should be used for generation.`;
};
