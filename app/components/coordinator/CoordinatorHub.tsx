import React, { useState, useCallback } from 'react';
import { DonorData, UploadedFile } from '../../types';
import FileUploader from './FileUploader';
import UploadedDocumentsViewer from './UploadedDocumentsViewer';
import Checklist from './Checklist';
import ConsultationGenerationBox from './ConsultationGenerationBox';
import DonorNetSubmissionBox from './DonorNetSubmissionBox';
import AttestationModal from './AttestationModal';
import { COORDINATOR_CHECKLIST_DATA } from '../../constants';
import { verifyChecklist } from '../../utils/checklistVerifier';
import { parseFhirPatientBundle } from '../../utils/fhirParser';

interface CoordinatorHubProps {
    donorData: DonorData;
    onReportGenerated: (newData: DonorData) => void;
    uploadedFiles: UploadedFile[];
    onAddFile: (file: UploadedFile) => void; // This is the new prop to send files up to the Command Center
    onUpdateFileStatus: (id: string, status: UploadedFile['status'], data?: Partial<UploadedFile>) => void;
    onConsultationRequested: (note: string) => void;
    onSubmitToDonorNet: (caseId: string) => void;
    consultationCompleted: boolean;
    setError: (message: string | null) => void;
}


const CoordinatorHub: React.FC<CoordinatorHubProps> = ({
    donorData,
    onReportGenerated,
    uploadedFiles,
    onAddFile, // Use the new prop
    onUpdateFileStatus,
    onConsultationRequested,
    onSubmitToDonorNet,
    setError,
}) => {
    
    const [fileForAttestation, setFileForAttestation] = useState<UploadedFile | null>(null);

    // This function is now drastically simplified. It just reports the new file to the parent.
    const handleFileAdd = useCallback((file: UploadedFile) => {
        onAddFile(file);
    }, [onAddFile]);


    const handleFhirImport = (fhirBundle: any) => {
        try {
            setError(null);
            const updatedData = parseFhirPatientBundle(fhirBundle, donorData);
            onReportGenerated(updatedData); // Manual data merges like FHIR can still happen here
            const fhirFile: UploadedFile = {
                id: `fhir-${Date.now()}`,
                file: new File([JSON.stringify(fhirBundle)], 'fhir_bundle.json', { type: 'application/json' }),
                status: 'success',
                progress: 100,
                displayName: 'FHIR Data Import',
                description: `Imported ${fhirBundle.entry?.length || 0} resources.`,
                mediaType: 'FHIR Bundle'
            };
            onAddFile(fhirFile);

        } catch (error) {
            console.error("Failed to parse FHIR bundle", error);
            setError("Failed to parse the provided FHIR JSON bundle.");
        }
    };
    
    const handleAttestationSubmit = (file: UploadedFile, manualDateTime: string) => {
        onUpdateFileStatus(file.id, 'pending', { defaultDateTime: new Date(manualDateTime) });
        setFileForAttestation(null);
    };

    const checkedItems = React.useMemo(() => verifyChecklist(donorData), [donorData]);
    
    return (
        <div className="space-y-8">
            <FileUploader onFileAdd={handleFileAdd} onFhirImport={handleFhirImport} />
            <ConsultationGenerationBox donorData={donorData} onGenerate={onConsultationRequested} />
            <UploadedDocumentsViewer files={uploadedFiles} />
            <DonorNetSubmissionBox checkedItems={checkedItems} onSubmitToDonorNet={() => onSubmitToDonorNet(donorData.summary.donorId)} submittedTimestamp={donorData.summary.submittedToDonorNetTimestamp} />
            <Checklist tiers={COORDINATOR_CHECKLIST_DATA} checkedItems={checkedItems} />
            
            {fileForAttestation && (
                <AttestationModal 
                    file={fileForAttestation} 
                    onClose={() => setFileForAttestation(null)} 
                    onSubmit={handleAttestationSubmit}
                />
            )}
        </div>
    );
};

export default CoordinatorHub;
