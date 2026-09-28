import React from 'react';
import { Persona } from '../../types';

interface RecipientSelectorProps {
    selectedRecipients: string[];
    onRecipientsChange: (recipients: string[]) => void;
    currentPersona: Persona;
}

const RecipientSelector: React.FC<RecipientSelectorProps> = ({
    selectedRecipients,
    onRecipientsChange,
    currentPersona
}) => {
    const availableRecipients: { value: string; label: string; persona: Persona }[] = [
        { value: 'all', label: 'All Users', persona: 'admin' },
        { value: 'opo', label: 'OPO Coordinator', persona: 'opo' },
        { value: 'transplant', label: 'Transplant Center', persona: 'transplant_center' },
        { value: 'doctor', label: 'Consulting Doctor', persona: 'consulting_doctor' }
    ];

    // Filter out the current user's persona, but preserve 'all'
    const recipients = availableRecipients.filter(r => r.value === 'all' || r.persona !== currentPersona);

    const handleToggle = (value: string) => {
        if (value === 'all') {
            // Toggle all recipients
            if (selectedRecipients.includes('all')) {
                onRecipientsChange([]);
            } else {
                onRecipientsChange(['all']);
            }
        } else {
            // Toggle individual recipient
            const newRecipients = selectedRecipients.filter(r => r !== 'all');
            if (newRecipients.includes(value)) {
                onRecipientsChange(newRecipients.filter(r => r !== value));
            } else {
                onRecipientsChange([...newRecipients, value]);
            }
        }
    };

    return (
        <div className="border rounded-lg p-3 bg-gray-50">
            <p className="text-sm font-medium text-gray-700 mb-2">Send to:</p>
            <div className="space-y-2">
                {recipients.map(recipient => (
                    <label
                        key={recipient.value}
                        className="flex items-center space-x-2 cursor-pointer"
                    >
                        <input
                            type="checkbox"
                            checked={selectedRecipients.includes(recipient.value) || selectedRecipients.includes('all')}
                            onChange={() => handleToggle(recipient.value)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{recipient.label}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default RecipientSelector;
