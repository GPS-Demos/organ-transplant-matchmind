import React, { useState, useEffect } from 'react';
import Card from '../Card';
import Section from '../Section';
import PromptAccordion from './PromptAccordion';
import { getPrompts, updatePrompt, addPrompt } from '../../utils/promptManager';
import AddPromptModal, { NewPromptData } from './AddPromptModal';
import TabButton from '../TabButton';
import FrozenProtocols from './FrozenProtocols';

interface PromptState {
    title: string;
    description: string;
    prompt: string;
}

type AiToolsTab = 'library' | 'protocols';

const AiToolsView: React.FC = () => {
    const [prompts, setPrompts] = useState<Record<string, PromptState>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<AiToolsTab>('library');

    const fetchPrompts = async () => {
        setIsLoading(true);
        try {
            const loadedPrompts = await getPrompts();
            const promptStates: Record<string, PromptState> = {};
            for (const key in loadedPrompts) {
                promptStates[key] = {
                    title: loadedPrompts[key].title,
                    description: loadedPrompts[key].description,
                    prompt: loadedPrompts[key].prompt,
                };
            }
            setPrompts(promptStates);
        } catch (error) {
            console.error("Failed to load prompts:", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        fetchPrompts();
    }, []);

    const handleSavePrompt = (key: string, newText: string) => {
        // Update the central prompt state
        updatePrompt(key, newText);
        // Update the local component state to reflect the change immediately
        setPrompts(prev => ({
            ...prev,
            [key]: {
                ...prev[key]!,
                prompt: newText,
            }
        }));
    };
    
    const handleAddNewPrompt = (data: NewPromptData) => {
        // Add to the central prompt state
        addPrompt(data.key, data);
        // Update local component state
        setPrompts(prev => ({
            ...prev,
            [data.key]: {
                title: data.title,
                description: data.description,
                prompt: data.prompt,
            }
        }));
        setIsAddModalOpen(false);
    };

    const renderPromptLibrary = () => (
        <>
            <div className="flex justify-between items-start mb-6">
                <p className="text-gray-600 dark:text-gray-400 max-w-4xl">
                    This section displays the core prompt templates used by the Gemini models to generate reports and analyze data.
                    You can edit and save changes to these prompts for the current session. Prompts are loaded from <strong>prompts.yaml</strong>.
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

            {isLoading ? (
                 <div className="text-center py-10">
                    <p className="text-gray-500 dark:text-gray-400">Loading prompts...</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {Object.keys(prompts).map((key) => {
                        const prompt = prompts[key];
                        if (!prompt) return null;
                        return (
                            <PromptAccordion
                                key={key}
                                title={prompt.title}
                                description={prompt.description}
                                prompt={prompt.prompt}
                                onSave={(newText) => handleSavePrompt(key, newText)}
                            />
                        );
                    })}
                </div>
            )}
        </>
    );

    return (
        <>
            <Card>
                <Section title="AI Tools Hub">
                    <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-6 overflow-x-auto">
                            <TabButton onClick={() => setActiveTab('library')} isActive={activeTab === 'library'}>
                                Prompt Library
                            </TabButton>
                            <TabButton onClick={() => setActiveTab('protocols')} isActive={activeTab === 'protocols'}>
                                Frozen Protocols
                            </TabButton>
                        </nav>
                    </div>

                    {activeTab === 'library' && renderPromptLibrary()}
                    {activeTab === 'protocols' && <FrozenProtocols />}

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