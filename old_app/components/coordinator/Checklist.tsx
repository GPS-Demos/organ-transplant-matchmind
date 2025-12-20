import React, { useState } from 'react';
import { ChecklistTier, ChecklistItem as ChecklistItemType } from '../../types';

interface ChecklistItemProps {
    item: ChecklistItemType;
    isChecked: boolean;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ item, isChecked }) => {
    const containerClasses = isChecked
        ? 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700'
        : 'bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-700';
    
    const textClasses = isChecked ? 'text-green-900 dark:text-green-200' : 'text-gray-800 dark:text-gray-300';
    const checkboxClasses = isChecked
        ? 'bg-green-600 border-transparent'
        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-500';

    return (
        <div
            className={`p-3 border rounded-lg shadow-sm transition-all duration-200 ${containerClasses}`}
        >
            <div className="flex items-start space-x-3">
                <div className="flex items-center h-5 mt-0.5">
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${checkboxClasses}`}>
                        {isChecked && (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        )}
                    </div>
                </div>
                <div>
                    <p className={`font-medium text-sm ${textClasses}`}>{item.text}</p>
                    {item.required === false && <span className="text-xs font-normal text-gray-400 dark:text-gray-500 ml-1">(optional)</span>}
                </div>
            </div>
        </div>
    );
};

interface ChecklistProps {
    tiers: ChecklistTier[];
    checkedItems: Set<string>;
}

const Checklist: React.FC<ChecklistProps> = ({ tiers, checkedItems }) => {
    const [openTiers, setOpenTiers] = useState<Record<string, boolean>>({ [tiers[0]?.title]: true });

    const toggleTier = (title: string) => {
        setOpenTiers(prev => ({ ...prev, [title]: !prev[title] }));
    };

    return (
        <div className="space-y-4">
            {tiers.map((tier) => (
                <div key={tier.title} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                    <button
                        className="w-full text-left p-4 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none rounded-t-lg"
                        onClick={() => toggleTier(tier.title)}
                        aria-expanded={!!openTiers[tier.title]}
                    >
                        <div>
                            <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{tier.title}</h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tier.description}</p>
                        </div>
                        <svg
                            className={`w-5 h-5 text-gray-500 dark:text-gray-400 transform transition-transform ${openTiers[tier.title] ? 'rotate-180' : ''}`}
                            fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    {openTiers[tier.title] && (
                        <div className="p-4 bg-white dark:bg-gray-800 rounded-b-lg">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {tier.items.map(item => (
                                    <ChecklistItem
                                        key={item.id}
                                        item={item}
                                        isChecked={checkedItems.has(item.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default Checklist;
