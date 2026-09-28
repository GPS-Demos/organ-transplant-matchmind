import { DonorData } from '../types';
import { WORKFLOWS_YAML_CONTENT, PROMPTS_YAML_CONTENT } from './yamlData';

// This is a global declaration for the js-yaml library loaded from the CDN
declare const jsyaml: any;

export interface PromptTemplate {
    title: string;
    description: string;
    prompt: string; // The raw string with placeholders
}

// --- Workflow Interfaces ---
export interface WorkflowStepInput {
    key: string; // The placeholder in the prompt (e.g., "jsonData")
    source: 'initial_data' | 'previous_step' | 'static_string';
    source_key?: string; // The key from the initial data or a previous step's output
    value?: string; // The value for a static_string source
}

export interface WorkflowStep {
    name: string;
    prompt_key: string;
    inputs: WorkflowStepInput[];
    output_key: string; // The key to store this step's output under
}

export interface Workflow {
    title: string;
    description: string;
    steps: WorkflowStep[];
}

// --- Prompt Management ---
let prompts: Record<string, PromptTemplate> | null = null;

// --- Workflow Management ---
let workflows: Record<string, Workflow> | null = null;


/**
 * Parses the embedded prompts.yaml content. Caches the result for subsequent calls.
 */
export const getPrompts = (): Record<string, PromptTemplate> => {
    if (prompts) {
        return prompts;
    }

    try {
        const loadedPrompts = jsyaml.load(PROMPTS_YAML_CONTENT) as Record<string, any> | null;
        if (!loadedPrompts) {
             throw new Error('Failed to parse embedded prompts.yaml content or it is empty.');
        }
        
        const validatedPrompts: Record<string, PromptTemplate> = Object.create(null);
        for (const key in loadedPrompts) {
            if (!Object.prototype.hasOwnProperty.call(loadedPrompts, key) || ['__proto__', 'constructor', 'prototype'].includes(key)) {
                continue;
            }
            const p = loadedPrompts[key];
            if (p && typeof p.title === 'string' && typeof p.description === 'string' && typeof p.prompt === 'string') {
                validatedPrompts[key] = {
                    title: p.title,
                    description: p.description,
                    prompt: p.prompt,
                };
            }
        }
        
        if (Object.keys(validatedPrompts).length === 0) {
             throw new Error('No valid prompts found in embedded prompts.yaml content.');
        }

        prompts = validatedPrompts;
        return prompts;
    } catch (e: any) {
        console.error("Fatal error parsing embedded PROMPTS_YAML_CONTENT", e);
        throw new Error(`Fatal error parsing embedded prompts: ${e.message}`);
    }
};

/**
 * Parses the embedded workflows.yaml content. Caches the result.
 */
export const getWorkflows = (): Record<string, Workflow> => {
    if (workflows) {
        return workflows;
    }

    try {
        const loadedWorkflows = jsyaml.load(WORKFLOWS_YAML_CONTENT) as Record<string, Workflow>;
        if (!loadedWorkflows) {
            throw new Error('Failed to parse embedded workflows.yaml content.');
        }
        workflows = loadedWorkflows;
        return workflows;
    } catch (e: any) {
         console.error("Fatal error parsing embedded WORKFLOWS_YAML_CONTENT", e);
         throw new Error(`Fatal error parsing embedded workflows: ${e.message}`);
    }
};

/**
 * Updates a prompt template for the current session. Used by the AI Tools view.
 */
export const updatePrompt = (key: string, newText: string): void => {
    if (!key || ['__proto__', 'constructor', 'prototype'].includes(key)) {
        console.warn(`Disallowed prompt key: ${key}`);
        return;
    }
    // Ensure prompts are loaded before trying to update
    const currentPrompts = getPrompts();
    if (Object.prototype.hasOwnProperty.call(currentPrompts, key) && currentPrompts[key]) {
        currentPrompts[key].prompt = newText;
    } else {
        console.warn(`Attempted to update non-existent prompt key: ${key}`);
    }
};

/**
 * Adds a new prompt template for the current session. Used by the AI Tools view.
 */
export const addPrompt = (key: string, data: { title: string, description: string, prompt: string }): void => {
    if (!key || ['__proto__', 'constructor', 'prototype'].includes(key)) {
        console.warn(`Disallowed prompt key: ${key}`);
        return;
    }
    // Ensure prompts are loaded before trying to add
    const currentPrompts = getPrompts();
    if (Object.prototype.hasOwnProperty.call(currentPrompts, key)) {
        console.warn(`Overwriting existing prompt key: ${key}`);
    }
    currentPrompts[key] = {
        title: data.title,
        description: data.description,
        prompt: data.prompt,
    };
};

/**
 * Replaces placeholders in a prompt template with actual data.
 * @param promptTemplate The raw prompt string with {{placeholders}}.
 * @param data A record of placeholder keys and their values.
 * @returns The formatted prompt string.
 */
export const formatPrompt = (promptTemplate: string, data: Record<string, any>): string => {
    let formatted = promptTemplate;
    
    // Find all {{placeholders}} in the template
    const placeholders = formatted.match(/\{\{.*?\}\}/g) || [];

    const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    for (const placeholder of placeholders) {
        // Get the key name, e.g., "jsonData" from "{{jsonData}}"
        const key = placeholder.replace(/[{}]/g, '');
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            let value = data[key];
            // If the value is an object, stringify it
            if (typeof value === 'object' && value !== null) {
                value = JSON.stringify(value, null, 2);
            }
            // Use an anonymous replacer function to avoid interpreting replacement patterns
            formatted = formatted.replace(new RegExp(escapeRegex(placeholder), 'g'), () => String(value));
        }
    }
    
    return formatted;
};
