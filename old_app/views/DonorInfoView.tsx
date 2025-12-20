import React, { useState } from 'react';
import { DonorData, UploadedFile, Persona } from '../types';
import TabButton from '../components/TabButton';
import DonorHistoryPage from '../components/history/DonorHistoryPage';
import DonorVariables from '../components/variables/DonorVariables';
import MediaViewer from '../components/media/MediaViewer';

interface DonorInfoViewProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
    setError: (message: string | null) => void;
    uploadedFiles: UploadedFile[];
    persona: Persona;
}

type DonorInfoSubTab = 'history' | 'variables' | 'media';

const DonorInfoView: React.FC<DonorInfoViewProps> = ({ donorData, setDonorData, setError, uploadedFiles, persona }) => {
    const [activeSubTab, setActiveSubTab] = useState<DonorInfoSubTab>('history');

    const SUB_TABS: { id: DonorInfoSubTab; label: string }[] = [
        { id: 'history', label: 'History & Core Info' },
        { id: 'variables', label: 'Vitals, Labs & HLA' },
        { id: 'media', label: 'Images & Media' },
    ];
    
    return (
        <div>
            <div className="mb-8 border-b border-slate-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Donor Info Tabs">
                    {SUB_TABS.map((tab) => (
                        <TabButton
                            key={tab.id}
                            onClick={() => setActiveSubTab(tab.id)}
                            isActive={activeSubTab === tab.id}
                        >
                            {tab.label}
                        </TabButton>
                    ))}
                </nav>
            </div>

            <div>
                {activeSubTab === 'history' && (
                    <DonorHistoryPage donorData={donorData} setDonorData={setDonorData} setError={setError} persona={persona} />
                )}
                {activeSubTab === 'variables' && (
                    <DonorVariables donorData={donorData} />
                )}
                {activeSubTab === 'media' && (
                    <MediaViewer files={uploadedFiles} />
                )}
            </div>
        </div>
    );
};

export default DonorInfoView;