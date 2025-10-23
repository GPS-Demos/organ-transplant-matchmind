
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { HistogramData } from '../types';

interface HistogramChartProps {
    data: HistogramData;
}

const HistogramChart: React.FC<HistogramChartProps> = ({ data }) => {
    const chartData = data.binEdges.slice(0, -1).map((edge, index) => ({
        name: `${edge}-${data.binEdges[index + 1]}`,
        pixels: data.counts[index],
    }));

    return (
        <div className="w-full h-full flex flex-col p-4 bg-gray-800 rounded-lg">
            <h3 className="text-xl font-bold text-cyan-400 mb-4 text-center">Pixel Intensity Histogram</h3>
            <div className="flex-grow">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{
                            top: 5,
                            right: 30,
                            left: 20,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
                        <XAxis dataKey="name" tick={{ fill: '#9CA3AF' }} />
                        <YAxis tick={{ fill: '#9CA3AF' }} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                            labelStyle={{ color: '#D1D5DB' }}
                        />
                        <Legend wrapperStyle={{ color: '#D1D5DB' }} />
                        <Bar dataKey="pixels" fill="#06B6D4" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default HistogramChart;
