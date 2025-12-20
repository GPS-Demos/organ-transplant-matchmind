

import React, { useState } from 'react';
import TabButton from '../TabButton';
import HistorySummary from './HistorySummary';
import CoreDonorInfo from '../core/CoreDonorInfo';
import { DonorData, Persona } from '../../types';

interface DonorHistoryPageProps {
  donorData: DonorData;
  setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
  setError: (message: string | null) => void;
  persona: Persona;
}

type HistoryTab = 'summary' | 'core';

const DonorHistoryPage: React.FC<DonorHistoryPageProps> = ({ donorData, setDonorData, setError, persona }) => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('core');

  const TABS: { id: HistoryTab; label: string }[] = [
    { id: 'core', label: 'Core Donor Information' },
    { id: 'summary', label: 'History Summary' },
  ];

  return (
    <div>
      <div className="mb-8 border-b border-slate-200 dark:border-slate-700">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="History Tabs">
          {TABS.map((tab) => (
            <TabButton
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              isActive={activeTab === tab.id}
            >
              {tab.label}
            </TabButton>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === 'summary' && (
          <HistorySummary donorData={donorData} setDonorData={setDonorData} setError={setError} persona={persona} />
        )}
        {activeTab === 'core' && (
          <CoreDonorInfo donorData={donorData} />
        )}
      </div>
    </div>
  );
};

export default DonorHistoryPage;