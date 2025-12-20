import React from 'react';
import { PROMPTS_YAML_CONTENT, WORKFLOWS_YAML_CONTENT } from '../../utils/yamlData';

const ProtocolDisplay: React.FC<{ title: string; content: string }> = ({ title, content }) => (
    <div>
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">{title}</h3>
        <pre className="text-sm text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 p-4 rounded-md overflow-x-auto whitespace-pre-wrap font-mono border border-gray-200 dark:border-gray-700">
            <code>{content.trim()}</code>
        </pre>
    </div>
);

const FrozenProtocols: React.FC = () => {
    return (
        <div>
             <p className="text-gray-600 dark:text-gray-400 max-w-4xl mb-8">
                This section displays the verbatim "frozen protocols"—the unchangeable, literal instructions followed by the AI to generate reports. These are the contents of the <strong>workflows.yaml</strong> and <strong>prompts.yaml</strong> files that define the application's core logic.
            </p>
            <div className="space-y-8">
                <ProtocolDisplay title="Workflows Protocol (workflows.yaml)" content={WORKFLOWS_YAML_CONTENT} />
                <ProtocolDisplay title="Prompts Protocol (prompts.yaml)" content={PROMPTS_YAML_CONTENT} />
            </div>
        </div>
    );
};

export default FrozenProtocols;
