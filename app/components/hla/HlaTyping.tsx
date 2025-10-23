import React from 'react';
import Card from '../Card';
import Section from '../Section';
import { DonorData, HlaAllele } from '../../types';

interface HlaTypingProps {
    donorData: DonorData;
}

const HlaTable: React.FC<{ title: string, data: HlaAllele[] }> = ({ title, data }) => (
    <div>
        <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">{title}</h4>
        <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
            <table className="min-w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Locus</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Allele 1</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Allele 2</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {data.map((item, index) => (
                        <tr key={index}>
                            <td className="px-4 py-4 font-medium text-gray-900 dark:text-gray-100">{item.locus}</td>
                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.allele1}</td>
                            <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.allele2}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const HlaTyping: React.FC<HlaTypingProps> = ({ donorData }) => {
    const data = donorData.hla;
    return (
        <Card>
            <Section title="HLA Typing">
                <div className="space-y-8">
                    <HlaTable title="CLASS I" data={data.classI} />
                    <HlaTable title="CLASS II" data={data.classII} />
                </div>
            </Section>
        </Card>
    );
};

export default HlaTyping;