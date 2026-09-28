import React from 'react';
import { MatchResult } from '../../types';
import Card from '../Card';
import Section from '../Section';
import StatusIndicator from '../StatusIndicator';

interface RecipientResultsTableProps {
    results: MatchResult[];
    selectedRecipientIds: Set<string>;
    onToggleRecipient: (id: string) => void;
    onRunFullReports: () => void;
}

const RecipientResultsTable: React.FC<RecipientResultsTableProps> = ({ results, selectedRecipientIds, onToggleRecipient, onRunFullReports }) => {

    const getRiskColor = (risk: string) => {
        const lowerRisk = risk.toLowerCase();
        if (lowerRisk.includes('high')) return 'red';
        if (lowerRisk.includes('intermediate')) return 'yellow';
        return 'green';
    }

    return (
        <Card>
            <Section title="Match Run Results Summary">
                 <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
                    The initial match run is complete. Check the box next to one or more recipients to generate their full, detailed matching reports.
                </p>
                <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="p-3 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-12"></th>
                                <th className="p-3 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Recipient Name</th>
                                <th className="p-3 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Age/Sex</th>
                                <th className="p-3 text-left font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ABO</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Predicted FCXM</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total DSA MFI</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Eplet Mismatch Risk</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Final Immuno Risk</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sizing Score</th>
                                <th className="p-3 text-center font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sizing Compatibility</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {results.map(result => {
                                const isSelected = selectedRecipientIds.has(result.recipient.id);
                                const sizingScore = parseInt(result.sizing.finalResults.scores.find(s => s.metric.includes('Overall'))?.score || '0');
                                const sizingColor = sizingScore >= 80 ? 'green' : sizingScore >= 60 ? 'yellow' : 'red';
                                
                                return (
                                    <tr 
                                        key={result.recipient.id} 
                                        onClick={() => onToggleRecipient(result.recipient.id)}
                                        className={`cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 dark:bg-blue-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
                                    >
                                        <td className="p-3 text-center">
                                            <input
                                                type="checkbox"
                                                name="selectedRecipient"
                                                checked={isSelected}
                                                onChange={(e) => {
                                                    e.stopPropagation(); // Prevent row click from firing as well
                                                    onToggleRecipient(result.recipient.id);
                                                }}
                                                className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                                            />
                                        </td>
                                        <td className="p-3 font-semibold text-blue-700 dark:text-blue-400">{result.recipient.name}</td>
                                        <td className="p-3 text-gray-600 dark:text-gray-400">{result.recipient.age} / {result.recipient.sex}</td>
                                        <td className="p-3 text-gray-600 dark:text-gray-400">{result.recipient.bloodType}</td>
                                        <td className={`p-3 text-center font-bold ${result.immunology?.vxmAnalysis?.predictedOutcome?.[0]?.predictedResult === 'Positive' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                            {result.immunology?.vxmAnalysis?.predictedOutcome?.[0]?.predictedResult || 'N/A'}
                                        </td>
                                        <td className="p-3 text-center text-gray-600 dark:text-gray-400">{result.immunology?.vxmAnalysis?.mfiSummation?.find(s => s.class === 'Total')?.totalMfi ?? 'N/A'}</td>
                                        <td className="p-3">
                                            <div className="flex justify-center">
                                                <StatusIndicator color={result.immunology?.epletMismatchAnalysis?.riskStratification?.calculated?.[0]?.riskClassification?.color || 'gray'} />
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex justify-center">
                                                <StatusIndicator color={getRiskColor(result.immunology?.executiveSummary?.risk)} />
                                            </div>
                                        </td>
                                        <td className="p-3 text-center font-bold text-gray-600 dark:text-gray-300">{sizingScore}</td>
                                         <td className="p-3">
                                            <div className="flex justify-center">
                                                <StatusIndicator color={sizingColor} />
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Section>
            {selectedRecipientIds.size > 0 && (
                <div className="bg-gray-50 dark:bg-gray-900/70 px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button
                        onClick={onRunFullReports}
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Run Full Matching Reports for {selectedRecipientIds.size} Selected
                    </button>
                </div>
            )}
        </Card>
    );
};

export default RecipientResultsTable;