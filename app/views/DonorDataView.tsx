import React, { useState } from 'react';
import { DonorData, UploadedFile, Persona, Comment } from '../types';
import TabButton from '../components/TabButton';
import CoordinatorHub from '../components/coordinator/CoordinatorHub';
import DonorInfoView from './DonorInfoView';
import LungDonationReport from '../components/lung/LungDonationReport';
import HeartDonationReport from '../components/heart/HeartDonationReport';
import KidneyDonationReport from '../components/kidney/KidneyDonationReport';
import LiverDonationReport from '../components/liver/LiverDonationReport';
import ManagementReport from '../components/management/ManagementReport';
import UploadedDocumentsViewer from '../components/coordinator/UploadedDocumentsViewer';
import LiveComments from '../components/collaboration/LiveComments';

interface DonorDataViewProps {
    donorData: DonorData;
    setDonorData: React.Dispatch<React.SetStateAction<DonorData | null>>;
    setError: (message: string | null) => void;
    uploadedFiles: UploadedFile[];
    onAddFile: (file: UploadedFile) => void;
    onUpdateFileStatus: (id: string, status: UploadedFile['status'], data?: Partial<UploadedFile>) => void;
    onReportGenerated: (newData: DonorData) => void;
    persona: Persona;
    onConsultationRequested: (note: string) => void;
    onApplyChanges: (note: string) => Promise<void>;
    onConsultationFinalized: () => void;
    onSubmitToDonorNet: (caseId: string) => void;
    consultationCompleted: boolean;
    coordinatorNote?: string;
    // Collaboration props
    comments: Comment[];
    onNewComment: (comment: Comment) => void;
    typingUsers: Persona[];
    onTyping: (isTyping: boolean) => void;
    presentUsers: Persona[];
}

type MainTab = 'Coordinator Hub' | 'Donor Info' | 'Management' | 'Organ Assessment' | 'Uploaded Documents' | 'Collaboration';
type OrganTab = 'Lung' | 'Heart' | 'Kidney' | 'Liver';

const DonorDataView: React.FC<DonorDataViewProps> = (props) => {
    const { donorData, persona, setDonorData, setError } = props;
    const [activeTab, setActiveTab] = useState<MainTab>(persona === 'opo' || persona === 'admin' ? 'Coordinator Hub' : 'Organ Assessment');
    const [activeOrganTab, setActiveOrganTab] = useState<OrganTab>('Lung');

    const MAIN_TABS: { id: MainTab; label: string; visibleTo: Persona[] }[] = [
        { id: 'Coordinator Hub', label: 'Coordinator Hub', visibleTo: ['opo', 'admin'] },
        { id: 'Donor Info', label: 'Donor Info', visibleTo: ['opo', 'admin', 'consulting_doctor'] },
        { id: 'Uploaded Documents', label: 'Uploaded Documents', visibleTo: ['opo', 'admin', 'consulting_doctor'] },
        { id: 'Management', label: 'Management', visibleTo: ['opo', 'admin', 'consulting_doctor'] },
        { id: 'Organ Assessment', label: 'Organ Assessment', visibleTo: ['opo', 'admin', 'consulting_doctor'] },
        { id: 'Collaboration', label: 'Collaboration', visibleTo: ['opo', 'admin', 'consulting_doctor'] },
    ];

    const ORGAN_TABS = [
        { id: 'Lung', label: 'Lung' },
        { id: 'Heart', label: 'Heart' },
        { id: 'Kidney', label: 'Kidney' },
        { id: 'Liver', label: 'Liver' },
    ];

    const visibleTabs = MAIN_TABS.filter(tab => persona && tab.visibleTo.includes(persona));
    
    const renderContent = () => {
        const currentTabDef = MAIN_TABS.find(tab => tab.id === activeTab);
        if (!currentTabDef || (persona && !currentTabDef.visibleTo.includes(persona))) {
            return (
                <div className="p-8 text-center text-red-600 dark:text-red-400">
                    <p className="font-semibold">Access Denied</p>
                    <p className="text-sm mt-1">Your current role is not authorized to view this section.</p>
                </div>
            );
        }
        switch (activeTab) {
            case 'Coordinator Hub':
                return <CoordinatorHub {...props} />;
            case 'Donor Info':
                return <DonorInfoView {...props} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>}/>;
            case 'Uploaded Documents':
                return <UploadedDocumentsViewer files={props.uploadedFiles} />;
            case 'Management':
// FIX: Corrected the prop name from onFinalizeConsultation to onConsultationFinalized to match the component's props interface.
                return <ManagementReport donorData={props.donorData} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>} setError={props.setError} persona={props.persona} onApplyChanges={props.onApplyChanges} onFinalizeConsultation={props.onConsultationFinalized} coordinatorNote={props.coordinatorNote} />;
            case 'Organ Assessment':
                return (
                    <div>
                        <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                            <nav className="-mb-px flex space-x-6 overflow-x-auto">
                                {ORGAN_TABS.map(tab => (
                                    <TabButton key={tab.id} onClick={() => setActiveOrganTab(tab.id as OrganTab)} isActive={activeOrganTab === tab.id}>
                                        {tab.label}
                                    </TabButton>
                                ))}
                            </nav>
                        </div>
                        {activeOrganTab === 'Lung' && <LungDonationReport donorData={donorData} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>} setError={setError} persona={persona} />}
                        {activeOrganTab === 'Heart' && <HeartDonationReport donorData={donorData} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>} setError={setError} persona={persona} />}
                        {activeOrganTab === 'Kidney' && <KidneyDonationReport donorData={donorData} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>} setError={setError} persona={persona} />}
                        {activeOrganTab === 'Liver' && <LiverDonationReport donorData={donorData} setDonorData={setDonorData as React.Dispatch<React.SetStateAction<DonorData>>} setError={setError} persona={persona} />}
                    </div>
                );
            case 'Collaboration':
                return <LiveComments 
                    donorId={donorData.summary.donorId}
                    currentUser={persona}
                    comments={props.comments}
                    onNewComment={props.onNewComment}
                    typingUsers={props.typingUsers}
                    onTyping={props.onTyping}
                    presentUsers={props.presentUsers}
                />;
            default:
                return null;
        }
    };
    
    const generatedTimestamp = donorData.summary.generatedTimestamp;

    return (
        <div>
            {generatedTimestamp && (
                <div className="mb-6 bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-500/30 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-lg text-sm text-center">
                    <strong>Report Generated:</strong> {new Date(generatedTimestamp).toLocaleString()}
                </div>
            )}
            <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6 overflow-x-auto">
                    {visibleTabs.map(tab => (
                        <TabButton key={tab.id} onClick={() => setActiveTab(tab.id)} isActive={activeTab === tab.id}>
                            {tab.label}
                        </TabButton>
                    ))}
                </nav>
            </div>
            {renderContent()}
        </div>
    );
};

export default DonorDataView;