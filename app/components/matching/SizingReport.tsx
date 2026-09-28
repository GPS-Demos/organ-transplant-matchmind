import React from 'react';
import Card from '../Card';
import Section from '../Section';
import { SizingData } from '../../types';

interface SizingReportProps {
    sizingData: SizingData;
}

const Table: React.FC<{ headers: string[], children: React.ReactNode, className?: string }> = ({ headers, children, className = '' }) => (
    <div className={`overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg ${className}`}>
        <table className="min-w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                    {headers.map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>)}
                </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">{children}</tbody>
        </table>
    </div>
);

const SizingReport: React.FC<SizingReportProps> = ({ sizingData }) => {
    const data = sizingData;

    return (
        <div className="space-y-8">
            <Card>
                <Section title="Case Summary">
                     <Table headers={["Parameter", "Donor", "Recipient"]}>
                        {data.caseSummary.map((row: any) => (
                            <tr key={row.parameter}>
                                <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100 w-1/3">{row.parameter}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400 w-1/3">{row.donor}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400 w-1/3">{row.recipient}</td>
                            </tr>
                        ))}
                    </Table>
                </Section>
            </Card>

            <Card>
                <Section title="Sizing Analysis">
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">{data.sizingAnalysis.strategy}</p>
                    <Table headers={["Metric", "Calculated Value", "Score", "Rationale"]}>
                        {data.sizingAnalysis.metrics.map((row: any) => (
                            <tr key={row.metric}>
                                <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100 align-top w-1/4">{row.metric}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top w-1/6">{row.calculatedValue}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top w-1/6">{row.score}</td>
                                <td className="px-4 py-4 text-gray-600 dark:text-gray-400 align-top w-5/12">{row.rationale}</td>
                            </tr>
                        ))}
                    </Table>
                </Section>
            </Card>
            
            <Card>
                <Section title="Final Results">
                    <Table headers={["", ""]} className="max-w-md mb-6">
                        {data.finalResults.scores.map((row: any, idx: number) => {
                             const isOverall = typeof row?.metric === 'string' && row.metric.includes('Overall');
                             return (
                                 <tr key={row?.metric || idx}>
                                    <td className={`px-4 py-4 font-medium text-gray-900 dark:text-gray-100 ${isOverall ? 'w-2/3' : 'w-1/2'}`}>{row?.metric}</td>
                                    <td className={`px-4 py-4 text-gray-600 dark:text-gray-400 ${isOverall ? 'font-bold' : ''}`}>{row?.score}</td>
                                </tr>
                             );
                        })}
                    </Table>
                    <div className="bg-green-50 dark:bg-green-900/30 border-2 border-green-500 rounded-lg p-4 text-center">
                        <p className="text-lg font-semibold text-green-800 dark:text-green-200">{data.finalResults.interpretation}</p>
                    </div>
                </Section>
            </Card>
        </div>
    );
};

export default SizingReport;