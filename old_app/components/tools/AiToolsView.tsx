import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import PromptAccordion from './PromptAccordion';
import { PROMPT_TEMPLATES } from '../../utils/prompts';
import { DONOR_DATA_TEMPLATE } from '../../constants';
import AddPromptModal, { NewPromptData } from './AddPromptModal';

interface PromptState {
    title: string;
    description: string;
    promptText: string;
}

const getInitialPrompts = (): Record<string, PromptState> => {
    const initial: Record<string, PromptState> = {};
    for (const key in PROMPT_TEMPLATES) {
        if (Object.prototype.hasOwnProperty.call(PROMPT_TEMPLATES, key)) {
            const template = PROMPT_TEMPLATES[key as keyof typeof PROMPT_TEMPLATES];
            
            // Use a placeholder for complex data to show the pure template
            const complexPromptKeys = ['lung_analyzer_tool', 'management_planner_tool', 'heart_analyzer_tool', 'kidney_analyzer_tool', 'liver_analyzer_tool'];

            let promptText: string;

            if (complexPromptKeys.includes(key)) {
                // For prompts that take the full donor data object, show a placeholder instead of the actual JSON.
                const placeholderData = "[FULL_DONOR_DATA_JSON_INSERTED_HERE]";
                promptText = template.getPrompt(placeholderData as any, 'Sample instructions');
            } else if (key === 'rewriteText' || key === 'management_rewriter_tool') {
                const placeholderText = "/* This is where the original text/data to be rewritten would go. */";
                promptText = template.getPrompt({originalText: placeholderText, instructions: 'Sample instructions'} as any);
            } else {
                 // For simpler prompts that don't take complex data, generate them as before.
                promptText = template.getPrompt(DONOR_DATA_TEMPLATE, 'Sample instructions');
            }
            
            initial[key] = {
                title: template.title,
                description: template.description,
                promptText: promptText,
            };
        }
    }
    return initial;
};


const AiToolsView: React.FC = () => {
    // FIX: Explicitly type the `prompts` state. This prevents TypeScript from widening the
    // object's type to `unknown` during state updates, which was causing properties
    // like `prompt.title` to be inaccessible in the render method.
    const [prompts, setPrompts] = useState<Record<string, PromptState>>(getInitialPrompts());
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const handleSavePrompt = (key: string, newText: string) => {
        setPrompts(prev => ({
            ...prev,
            [key]: {
                // FIX: Add a non-null assertion (`!`). Since the `key` comes from iterating over
                // `prompts`, it's guaranteed to exist. This assertion prevents a scenario where
                // spreading an undefined value could corrupt the state's type.
                ...prev[key]!,
                promptText: newText,
            }
        }));
    };
    
    const handleAddNewPrompt = (data: NewPromptData) => {
        setPrompts(prev => ({
            ...prev,
            [data.key]: {
                title: data.title,
                description: data.description,
                promptText: data.promptText,
            }
        }));
        setIsAddModalOpen(false);
    };

    return (
        <>
            <Card>
                <Section title="AI Prompt Library">
                     <div className="flex justify-between items-start mb-6">
                        <p className="text-gray-600 dark:text-gray-400 max-w-4xl">
                            This section displays the core prompt templates used by the Gemini models to generate reports and analyze data.
                            You can edit and save changes to these prompts for the current session.
                        </p>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex-shrink-0 ml-4"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 -ml-1" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Add New Prompt
                        </button>
                    </div>

                    <div className="space-y-4">
                        {/* FIX: Changed from Object.entries to Object.keys to avoid type inference issues where the prompt object was being typed as 'unknown'. By iterating with keys, we can safely access the correctly typed prompt from the state object. */}
                        {Object.keys(prompts).map((key) => {
                            const prompt = prompts[key];
                            // This check satisfies TypeScript's strict null checks if enabled, ensuring prompt is not undefined.
                            if (!prompt) return null;
                            return (
                                <PromptAccordion
                                    key={key}
                                    title={prompt.title}
                                    description={prompt.description}
                                    promptText={prompt.promptText}
                                    onSave={(newText) => handleSavePrompt(key, newText)}
                                />
                            );
                        })}
                    </div>
                </Section>
            </Card>
            
            <AddPromptModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSubmit={handleAddNewPrompt}
                existingKeys={Object.keys(prompts)}
            />
        </>
    );
};

export default AiToolsView;
