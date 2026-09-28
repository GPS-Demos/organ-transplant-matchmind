import React, { useState, useMemo } from 'react';
import Card from '../Card';
import Section from '../Section';
import { DonorData } from '../../types';
import TabButton from '../TabButton';
import HlaTyping from '../hla/HlaTyping';

interface PivotedTableProps<T> {
    title: string;
    data: T[];
    config: { key: keyof T; name: string; units: string }[];
}

type ValueStatus = 'normal' | 'warning' | 'critical';

// Define normal, warning, and critical ranges for clinical values
const valueRanges: { [key: string]: { critLow: number; warnLow: number; warnHigh: number; critHigh: number } } = {
    // Vitals
    systolic: { critLow: 90, warnLow: 100, warnHigh: 140, critHigh: 160 },
    diastolic: { critLow: 50, warnLow: 60, warnHigh: 90, critHigh: 100 },
    map: { critLow: 60, warnLow: 65, warnHigh: 110, critHigh: 130 },
    hr: { critLow: 50, warnLow: 60, warnHigh: 100, critHigh: 120 },
    tempC: { critLow: 35.0, warnLow: 36.0, warnHigh: 38.0, critHigh: 39.0 },
    // ABGs
    ph: { critLow: 7.25, warnLow: 7.35, warnHigh: 7.45, critHigh: 7.55 },
    paco2: { critLow: 25, warnLow: 35, warnHigh: 45, critHigh: 55 },
    pfr: { critLow: 100, warnLow: 200, warnHigh: Infinity, critHigh: Infinity }, // Lower is worse
    // Labs
    wbc: { critLow: 2.0, warnLow: 4.5, warnHigh: 11.0, critHigh: 15.0 },
    hgb: { critLow: 8.0, warnLow: 12.0, warnHigh: 17.5, critHigh: 19.0 },
    hct: { critLow: 24, warnLow: 36, warnHigh: 52, critHigh: 58 },
    plt: { critLow: 50, warnLow: 150, warnHigh: 450, critHigh: 600 },
    na: { critLow: 125, warnLow: 135, warnHigh: 145, critHigh: 155 },
    k: { critLow: 2.8, warnLow: 3.5, warnHigh: 5.0, critHigh: 6.0 },
    bun: { critLow: 5, warnLow: 7, warnHigh: 20, critHigh: 40 },
    creatinine: { critLow: 0.4, warnLow: 0.6, warnHigh: 1.3, critHigh: 2.0 },
    ast: { critLow: 5, warnLow: 10, warnHigh: 40, critHigh: 100 },
    alt: { critLow: 5, warnLow: 7, warnHigh: 56, critHigh: 120 },
    totalBili: { critLow: 0.1, warnLow: 0.2, warnHigh: 1.2, critHigh: 2.5 },
    lipase: { critLow: 5, warnLow: 10, warnHigh: 140, critHigh: 280 },
};

const getStatus = (key: string, value: number): ValueStatus => {
    if (!valueRanges[key]) return 'normal';
    const ranges = valueRanges[key];

    // Special case for P/F ratio where lower is worse
    if (key === 'pfr') {
        if (value < ranges.critLow) return 'critical';
        if (value < ranges.warnLow) return 'warning';
        return 'normal';
    }

    if (value < ranges.critLow || value > ranges.critHigh) return 'critical';
    if (value < ranges.warnLow || value > ranges.warnHigh) return 'warning';
    
    return 'normal';
};

const getValueStatus = (testKey: string, valueStr: string | undefined): ValueStatus => {
    if (!valueStr || typeof valueStr !== 'string') return 'normal';

    // Special handling for Blood Pressure (e.g., "120/80")
    if (testKey === 'bp') {
        const parts = valueStr.split('/');
        if (parts.length !== 2) return 'normal';
        const systolic = parseFloat(parts[0]);
        const diastolic = parseFloat(parts[1]);

        if (isNaN(systolic) || isNaN(diastolic)) return 'normal';
        
        const sysStatus = getStatus('systolic', systolic);
        const diaStatus = getStatus('diastolic', diastolic);

        if (sysStatus === 'critical' || diaStatus === 'critical') return 'critical';
        if (sysStatus === 'warning' || diaStatus === 'warning') return 'warning';
        return 'normal';
    }

    // Special handling for Temperature, which has a complex string
    if (testKey === 'temp') {
        const tempPart = valueStr.split('°C')[0].split('°F/')[1] || valueStr.split('°C')[0];
        const tempCVal = parseFloat(tempPart);
        if (isNaN(tempCVal)) return 'normal';
        return getStatus('tempC', tempCVal);
    }
    
    const value = parseFloat(valueStr);
    if (isNaN(value)) return 'normal';

    return getStatus(testKey, value);
};

const getMicrobiologyStatus = (test: string, result: string): ValueStatus => {
    if (!result || typeof result !== 'string') return 'normal';
    const lowerResult = result.toLowerCase();
    
    const negativeTerms = ['no growth', 'non-reactive', 'non reactive', 'not detected', 'negative'];
    // Strip negative phrases before checking positive terms to prevent false negatives on composite strings
    let cleanResult = lowerResult;
    for (const neg of negativeTerms) {
        cleanResult = cleanResult.split(neg).join(' ');
    }
    const positiveTerms = ['positive', 'reactive', 'detected', 'growth', 'isolated', 'present'];
    const hasPositive = positiveTerms.some(term => cleanResult.includes(term));
    const hasNegative = negativeTerms.some(term => lowerResult.includes(term));

    if (!hasPositive && hasNegative) {
        return 'normal';
    }

    // If we are here, it's a positive result. Now let's classify it.
    if (!test || typeof test !== 'string') {
        // If the test name is missing, we can't classify it, so treat it as a warning.
        return 'warning';
    }
    const lowerTest = test.toLowerCase();

    // Critical positives
    const criticalTests = [
        'blood culture', 
        'hiv nat', 
        'hcv nat', 
        'hbv nat', 
        'hiv i/ii', 
        'hepatitis b surface ag', 
        'hbsag', 
        'syphilis', 
        'rpr'
    ];
    if (criticalTests.some(ct => lowerTest.includes(ct))) {
        return 'critical';
    }
    
    // Warning positives (e.g., sputum/urine cultures, past exposure serologies like EBV IgG, Anti-HBc)
    return 'warning';
};


const PivotedTable = <T extends { dateTime: string }>({ title, data, config }: PivotedTableProps<T>) => {
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'dateTime', direction: 'asc' });

    if (!data || data.length === 0) {
        return (
            <div>
                <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">{title}</h4>
                <p className="text-gray-500 dark:text-gray-400">No data available for the selected time range.</p>
            </div>
        );
    }
    
    const requestSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key: string) => {
        if (sortConfig.key !== key) {
            return <span className="text-gray-400 dark:text-gray-500 opacity-20 group-hover:opacity-100">↕</span>;
        }
        if (sortConfig.direction === 'asc') {
            return <span className="text-gray-800 dark:text-gray-200">▲</span>;
        }
        return <span className="text-gray-800 dark:text-gray-200">▼</span>;
    };

    const sortedTimestamps = useMemo(() => {
        const timestamps = [...new Set(data.map(d => d.dateTime))];
        if (sortConfig.key === 'dateTime') {
            timestamps.sort((a, b) => {
                const dateA = new Date(a).getTime();
                const dateB = new Date(b).getTime();
                return sortConfig.direction === 'asc' ? dateA - dateB : dateB - dateA;
            });
        }
        return timestamps;
    }, [data, sortConfig]);

    const sortedConfig = useMemo(() => {
        const sortableConfig = [...config];
        if (sortConfig.key === 'test') {
            sortableConfig.sort((a, b) => {
                const nameA = a.name.toUpperCase();
                const nameB = b.name.toUpperCase();
                if (nameA < nameB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (nameA > nameB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableConfig;
    }, [config, sortConfig]);

    return (
        <div>
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">{title}</h4>
             <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th scope="col" className="sticky left-0 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-40 z-10">
                                <button onClick={() => requestSort('test')} className="flex items-center space-x-1 group w-full">
                                    <span>Test</span>
                                    <span className="ml-auto">{getSortIndicator('test')}</span>
                                </button>
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-32">Units</th>
                            {sortedTimestamps.map(ts => {
                                const date = new Date(ts);
                                return (
                                    <th key={ts} scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap min-w-[120px]">
                                        <button onClick={() => requestSort('dateTime')} className="flex flex-col items-center w-full group">
                                            <div className="flex items-center space-x-1">
                                                <span>{date.toLocaleDateString([], { month: '2-digit', day: '2-digit' })}</span>
                                                <span>{getSortIndicator('dateTime')}</span>
                                            </div>
                                            <span className="block font-normal normal-case text-gray-600 dark:text-gray-300">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {sortedConfig.map(test => (
                            <tr key={String(test.key)} className="group">
                                <th scope="row" className="sticky left-0 bg-white dark:bg-gray-800 group-hover:bg-gray-50 dark:group-hover:bg-gray-700/50 px-4 py-3 font-medium text-gray-900 dark:text-gray-100 z-10">{test.name}</th>
                                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{test.units}</td>
                                {sortedTimestamps.map(ts => {
                                    const dataPoint = data.find(d => d.dateTime === ts);
                                    const value = dataPoint ? (dataPoint as any)[test.key] : undefined;
                                    
                                    const status = getValueStatus(String(test.key), value);
                                    const tdClassMap: Record<ValueStatus, string> = {
                                        normal: 'group-hover:bg-gray-50 dark:group-hover:bg-gray-700/50',
                                        warning: 'bg-yellow-50 dark:bg-yellow-900/30',
                                        critical: 'bg-red-50 dark:bg-red-900/30',
                                    };
                                    const spanClassMap: Record<ValueStatus, string> = {
                                        normal: '',
                                        warning: 'text-yellow-700 dark:text-yellow-200 font-semibold',
                                        critical: 'text-red-700 dark:text-red-200 font-bold',
                                    };

                                    return (
                                        <td key={`${String(test.key)}-${ts}`} className={`px-4 py-3 text-center text-gray-700 dark:text-gray-300 transition-colors ${tdClassMap[status]}`}>
                                            {value !== undefined && value !== null ? (
                                                <span className={spanClassMap[status]}>
                                                    {value}
                                                </span>
                                            ) : '—'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


type SubTab = 'Vitals' | 'Pulmonary' | 'Microbiology' | 'Labs' | 'HLA' | 'Other';

interface DonorVariablesProps {
    donorData: DonorData;
}

const DonorVariables: React.FC<DonorVariablesProps> = ({ donorData }) => {
    const [activeSubTab, setActiveSubTab] = useState<SubTab>('Vitals');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');

    const filteredVariables = useMemo(() => {
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        if (!start && !end) {
            return donorData.variables;
        }

        const filterArray = <T extends { dateTime: string }>(arr: T[] | undefined): T[] => {
            if (!arr) return [];
            return arr.filter(item => {
                const itemDate = new Date(item.dateTime);
                if (isNaN(itemDate.getTime())) return true; // Keep items with invalid dates
                
                const afterStart = start ? itemDate >= start : true;
                const beforeEnd = end ? itemDate <= end : true;
                
                return afterStart && beforeEnd;
            });
        };

        return {
            ...donorData.variables,
            vitalSigns: filterArray(donorData.variables.vitalSigns),
            arterialBloodGases: filterArray(donorData.variables.arterialBloodGases),
            ventilatorSettings: filterArray(donorData.variables.ventilatorSettings),
            hemodynamics: filterArray(donorData.variables.hemodynamics),
            microbiology: filterArray(donorData.variables.microbiology),
            cbc: filterArray(donorData.variables.cbc),
            renalPanel: filterArray(donorData.variables.renalPanel),
            liverPanel: filterArray(donorData.variables.liverPanel),
        };
    }, [donorData.variables, startDate, endDate]);

    const {
        vasopressors,
        urineOutput,
        bronchoscopy,
    } = donorData.variables;

    const vitalsConfig = {
        title: 'Vital Signs',
        data: filteredVariables.vitalSigns,
        config: [
            { key: 'bp', name: 'BP', units: 'mmHg' },
            { key: 'map', name: 'MAP', units: 'mmHg' },
            { key: 'hr', name: 'HR', units: 'bpm' },
            { key: 'temp', name: 'Temp', units: '°F/°C' },
            { key: 'uo', name: 'UO', units: 'cc/hr' },
        ]
    };

     const hemodynamicsConfig = {
        title: 'Cardiac and Hemodynamics',
        data: filteredVariables.hemodynamics,
        config: [
            { key: 'lvef', name: 'LVEF', units: '%' },
            { key: 'lvSizeFunction', name: 'LV Size/Function', units: 'desc' },
            { key: 'rvSizeFunction', name: 'RV Size/Function', units: 'desc' },
            { key: 'pulmonaryArteryPressure', name: 'Pulm Artery Pressure', units: 'mmHg' },
            { key: 'otherFindings', name: 'Other Findings', units: 'desc' },
        ]
    };

    const abgConfig = {
        title: 'Arterial Blood Gases',
        data: filteredVariables.arterialBloodGases,
        config: [
            { key: 'ph', name: 'pH', units: '' },
            { key: 'paco2', name: 'PaCO2', units: 'mmHg' },
            { key: 'pao2', name: 'PaO2', units: 'mmHg' },
            { key: 'fio2', name: 'FiO2', units: '%' },
            { key: 'pfr', name: 'P/F Ratio', units: '' },
            { key: 'peep', name: 'PEEP', units: 'cmH2O' },
        ]
    };

    const ventilatorConfig = {
        title: 'Ventilator Assessment',
        data: filteredVariables.ventilatorSettings,
        config: [
            { key: 'mode', name: 'Mode', units: '' },
            { key: 'fio2', name: 'FiO2', units: '%' },
            { key: 'peep', name: 'PEEP', units: 'cmH2O' },
            { key: 'tidalVolume', name: 'Tidal Volume', units: 'mL' },
            { key: 'respRate', name: 'Resp. Rate', units: 'bpm' },
        ]
    };
    
    const cbcConfig = {
        title: 'Complete Blood Count (CBC)',
        data: filteredVariables.cbc,
        config: [
            { key: 'wbc', name: 'WBC', units: 'k/uL' },
            { key: 'hgb', name: 'Hgb', units: 'g/dL' },
            { key: 'hct', name: 'Hct', units: '%' },
            { key: 'plt', name: 'Plt', units: 'k/uL' },
        ]
    };

     const renalConfig = {
        title: 'Renal Panel',
        data: filteredVariables.renalPanel,
        config: [
            { key: 'na', name: 'Na', units: 'mEq/L' },
            { key: 'k', name: 'K', units: 'mEq/L' },
            { key: 'bun', name: 'BUN', units: 'mg/dL' },
            { key: 'creatinine', name: 'Creatinine', units: 'mg/dL' },
        ]
    };

    const liverConfig = {
        title: 'Liver and Pancreas Panel',
        data: filteredVariables.liverPanel,
        config: [
            { key: 'ast', name: 'AST', units: 'U/L' },
            { key: 'alt', name: 'ALT', units: 'U/L' },
            { key: 'totalBili', name: 'Total Bili', units: 'mg/dL' },
            { key: 'lipase', name: 'Lipase', units: 'U/L' },
        ]
    };


    const SUB_TABS: { id: SubTab; label: string }[] = [
        { id: 'Vitals', label: 'Vitals & Hemodynamics' },
        { id: 'Pulmonary', label: 'Pulmonary Data' },
        { id: 'Microbiology', label: 'Microbiology' },
        { id: 'Labs', label: 'Lab Results' },
        { id: 'HLA', label: 'HLA Typing' },
        { id: 'Other', label: 'Other' },
    ];

    return (
        <div>
             <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Variable Tabs">
                    {SUB_TABS.map((tab) => (
                        <TabButton key={tab.id} onClick={() => setActiveSubTab(tab.id)} isActive={activeSubTab === tab.id}>
                            {tab.label}
                        </TabButton>
                    ))}
                </nav>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 border dark:border-gray-700 rounded-lg">
                <label htmlFor="startDate" className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">Filter Start:</label>
                <input
                    type="datetime-local"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="block w-full sm:w-auto px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
                <label htmlFor="endDate" className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">Filter End:</label>
                <input
                    type="datetime-local"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="block w-full sm:w-auto px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
                <button
                    onClick={() => { setStartDate(''); setEndDate(''); }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Reset Filter
                </button>
            </div>


            <div className="space-y-8">
                {activeSubTab === 'Vitals' && (
                     <Card>
                        <Section title="Vitals, Hemodynamics, Vasopressors, and Output">
                            <div className="space-y-8">
                                <PivotedTable title={vitalsConfig.title} data={vitalsConfig.data} config={vitalsConfig.config as any} />
                                <PivotedTable title={hemodynamicsConfig.title} data={hemodynamicsConfig.data} config={hemodynamicsConfig.config as any} />

                                <div>
                                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Vasopressor Use</h4>
                                    <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                                <tr>
                                                    {['Inotropic Medication', 'Begin date & time', 'End date & time', 'Dose/Units', 'Duration'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>)}
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                                {vasopressors.map((v, i) => (
                                                    <tr key={i}>
                                                        <td className="px-4 py-4 font-semibold text-gray-800 dark:text-gray-200">{v.medication}</td>
                                                        <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{v.beginDateTime}</td>
                                                        <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{v.endDateTime}</td>
                                                        <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{v.doseUnits}</td>
                                                        <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{v.duration}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Urine Output</h4>
                                    <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                                        <table className="min-w-full text-sm">
                                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                                <tr>
                                                     {['Time Period', 'Urine Output Rate (Last 1 hour)', 'Urine Output (Last 24h Total)', 'Net Fluid Balance (Last 24h)', 'Serum Creatinine (mg/dL)'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>)}
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                                <tr>
                                                    <td className="px-4 py-4 text-gray-800 dark:text-gray-200">Last 24 Hours</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{urineOutput.last24Hours.rate}</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{urineOutput.last24Hours.total}</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{urineOutput.last24Hours.netFluid}</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{urineOutput.last24Hours.serumCreatinine}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </Section>
                    </Card>
                )}

                {activeSubTab === 'Pulmonary' && (
                    <Card>
                        <Section title="Pulmonary Assessment">
                            <div className="space-y-8">
                                <PivotedTable title={abgConfig.title} data={abgConfig.data} config={abgConfig.config as any} />
                                <PivotedTable title={ventilatorConfig.title} data={ventilatorConfig.data} config={ventilatorConfig.config as any} />
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Bronchoscopy Findings</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                                            <h5 className="font-semibold mb-1 text-gray-800 dark:text-gray-200">Findings (Summary)</h5>
                                            <p className="text-gray-600 dark:text-gray-400">{bronchoscopy.findings}</p>
                                        </div>
                                        <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                                            <h5 className="font-semibold mb-1 text-gray-800 dark:text-gray-200">Impression (Summary)</h5>
                                            <p className="text-gray-600 dark:text-gray-400">{bronchoscopy.impression}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Section>
                    </Card>
                )}

                {activeSubTab === 'Microbiology' && (
                     <Card>
                        <Section title="Microbiology and Serology">
                            <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                                <table className="min-w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                                        <tr>
                                            {['Date/Time', 'Source/Type', 'Test', 'Result'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {filteredVariables.microbiology.map((m, i) => {
                                            const status = getMicrobiologyStatus(m.test, m.result);
                                            const trClassMap: Record<ValueStatus, string> = {
                                                normal: 'hover:bg-gray-50 dark:hover:bg-gray-700/50',
                                                warning: 'bg-yellow-50 dark:bg-yellow-900/30',
                                                critical: 'bg-red-50 dark:bg-red-900/30',
                                            };
                                            const tdResultClassMap: Record<ValueStatus, string> = {
                                                normal: 'text-gray-600 dark:text-gray-400',
                                                warning: 'text-yellow-700 dark:text-yellow-200 font-semibold',
                                                critical: 'text-red-700 dark:text-red-200 font-bold',
                                            };
                                            return (
                                                <tr key={i} className={`${trClassMap[status]} transition-colors`}>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{m.dateTime}</td>
                                                    <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{m.sourceType}</td>
                                                    <td className="px-4 py-4 text-gray-800 dark:text-gray-200">{m.test}</td>
                                                    <td className={`px-4 py-4 ${tdResultClassMap[status]}`}>{m.result}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </Section>
                    </Card>
                )}

                {activeSubTab === 'Labs' && (
                    <Card>
                        <Section title="Lab Results">
                            <div className="space-y-8">
                                <PivotedTable title={cbcConfig.title} data={cbcConfig.data} config={cbcConfig.config as any} />
                                <PivotedTable title={renalConfig.title} data={renalConfig.data} config={renalConfig.config as any} />
                                <PivotedTable title={liverConfig.title} data={liverConfig.data} config={liverConfig.config as any} />
                            </div>
                        </Section>
                    </Card>
                )}

                {activeSubTab === 'HLA' && (
                    <HlaTyping donorData={donorData} />
                )}

                {activeSubTab === 'Other' && (
                     <Card>
                        <Section title="Other Data">
                            <p className="text-gray-500 dark:text-gray-400">No additional data is available in this category.</p>
                        </Section>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default DonorVariables;
