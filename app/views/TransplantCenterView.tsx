import React, { useState, useEffect } from 'react';
import { DonorData, Recipient, UploadedFile, Persona } from '../types';
import TabButton from '../components/TabButton';
import RecipientHub from '../components/transplant/RecipientHub';
import MatchingRunPage from '../components/transplant/MatchingRunPage';
import DonorHistoryPage from '../components/history/DonorHistoryPage';
import DonorVariables from '../components/variables/DonorVariables';
import MediaViewer from '../components/media/MediaViewer';
import LungDonationReport from '../components/lung/LungDonationReport';
import HeartDonationReport from '../components/heart/HeartDonationReport';
import KidneyDonationReport from '../components/kidney/KidneyDonationReport';
import LiverDonationReport from '../components/liver/LiverDonationReport';

interface TransplantCenterViewProps {
    donorData: DonorData;
    recipientsToRun: Recipient[];
    onRunMatch: (selectedRecipients: Recipient[]) => void;
    uploadedFiles: UploadedFile[];
}

type TransplantTab = 'Recipient Hub' | 'Match' | 'Donor History' | 'Organ Assessment' | 'Donor Vitals, Labs and HLA' | 'Images and Media';
type OrganTab = 'Lung' | 'Heart' | 'Kidney' | 'Liver';

const TransplantCenterView: React.FC<TransplantCenterViewProps> = ({ donorData, recipientsToRun, onRunMatch, uploadedFiles }) => {
    const [activeTab, setActiveTab] = useState<TransplantTab>('Recipient Hub');
    const [activeOrganTab, setActiveOrganTab] = useState<OrganTab>('Lung');

    useEffect(() => {
        if (recipientsToRun.length > 0) {
            setActiveTab('Match');
        }
    }, [recipientsToRun]);

    const TABS: { id: TransplantTab; label: string, disabled?: boolean }[] = [
        { id: 'Recipient Hub', label: 'Recipient Hub' },
        { id: 'Match', label: 'Match', disabled: recipientsToRun.length === 0 },
        { id: 'Donor History', label: 'Donor History' },
        { id: 'Organ Assessment', label: 'Organ Assessment' },
        { id: 'Donor Vitals, Labs and HLA', label: 'Donor Vitals, Labs & HLA' },
        { id: 'Images and Media', label: 'Images & Media' },
    ];
    
    const ORGAN_TABS = [
        { id: 'Lung', label: 'Lung', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.5 21a4.5 4.5 0 01-4.5-4.5V9.5A4.5 4.5 0 019.5 5h0a4.5 4.5 0 014.5 4.5v2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M14.5 21a4.5 4.5 0 004.5-4.5V9.5A4.5 4.5 0 0014.5 5h0a4.5 4.5 0 00-4.5 4.5v2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 12V3" /></svg> },
        { id: 'Heart', label: 'Heart', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> },
        { id: 'Kidney', label: 'Kidney', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.5c-4.667 0-5.5-4-5.5-7.5s.833-7.5 5.5-7.5c2.946 0 5.5 2.015 5.5 5.5 0 2.686-1.5 4.5-3 5.5-1.5 1-2.5 1.5-2.5 1.5z" /></svg> },
        { id: 'Liver', label: 'Liver', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 19.5c0-4.5 3-7.5 7-7.5s7 3 7 7.5c0 1.38-1.12 2.5-2.5 2.5H7.5A2.5 2.5 0 015 19.5zM12 12V6" /></svg> },
    ];
    
    // Dummy props for read-only components
    const setDonorData = () => console.warn("Cannot edit donor data from Transplant Center view.");
    const setError = (msg: string | null) => console.error("Error in Transplant Center view:", msg);
    const viewPersona: Persona = 'transplant_center';

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Recipient Hub':
                return <RecipientHub onRunMatch={onRunMatch} donorData={donorData} />;
            case 'Match':
                return <MatchingRunPage donorData={donorData} recipients={recipientsToRun} />;
            case 'Donor History':
                return <DonorHistoryPage donorData={donorData} setDonorData={setDonorData as any} setError={setError} persona={viewPersona} />;
            case 'Donor Vitals, Labs and HLA':
                 return <DonorVariables donorData={donorData} />;
            case 'Images and Media':
                return <MediaViewer files={uploadedFiles} />;
            case 'Organ Assessment':
                return (
                    <div>
                        <div className="mb-8 border-b border-slate-200 dark:border-slate-700">
                             <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Organ Tabs">
                                {ORGAN_TABS.map((tab) => (
                                    <TabButton key={tab.id} onClick={() => setActiveOrganTab(tab.id as OrganTab)} isActive={activeOrganTab === tab.id}>
                                        {tab.icon}
                                        <span>{tab.label}</span>
                                    </TabButton>
                                ))}
                            </nav>
                        </div>
                        {activeOrganTab === 'Lung' && <LungDonationReport donorData={donorData} setDonorData={setDonorData as any} setError={setError} persona={viewPersona} />}
                        {activeOrganTab === 'Heart' && <HeartDonationReport donorData={donorData} setDonorData={setDonorData as any} setError={setError} persona={viewPersona} />}
                        {activeOrganTab === 'Kidney' && <KidneyDonationReport donorData={donorData} setDonorData={setDonorData as any} setError={setError} persona={viewPersona} />}
                        {activeOrganTab === 'Liver' && <LiverDonationReport donorData={donorData} setDonorData={setDonorData as any} setError={setError} persona={viewPersona} />}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Main Tabs">
                    {TABS.map(tab => !tab.disabled && (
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
            {renderTabContent()}
        </div>
    );
};

export default TransplantCenterView;