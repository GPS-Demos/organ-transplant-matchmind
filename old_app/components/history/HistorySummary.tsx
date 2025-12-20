import React, { useState } from 'react';
import Card from '../Card';
import Section from '../Section';
import AiEditModal from '../AiEditModal';
import { DonorData, Persona } from '../../types';
import { rewriteSection } from '../../utils/gemini';

interface HistorySummaryProps {
  donorData: DonorData;
  setDonorData: React.Dispatch<React.SetStateAction<DonorData>>;
  setError: (message: string | null) => void;
  persona: Persona;
}

interface EditableSection {
    key: keyof DonorData['history'];
    title: string;
    content: string;
}

const HistorySummary: React.FC<HistorySummaryProps> = ({ donorData, setDonorData, setError, persona }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<EditableSection | null>(null);

  const data = donorData.history;

  const handleEditClick = (key: keyof DonorData['history'], title: string) => {
    setEditingSection({ key, title, content: data[key] });
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (instructions: string) => {
    if (!editingSection) return;

    try {
        setError(null);
        const newContent = await rewriteSection(editingSection.content, instructions);
        setDonorData(prevData => ({ 
            ...prevData, 
            history: {
                ...prevData.history,
                [editingSection.key]: newContent
            } 
        }));
    } catch (error) {
        console.error("Failed to update section:", error);
        setError("There was an error updating the section. The AI service may be unavailable or the request could not be completed.");
    } finally {
        setEditingSection(null);
        setIsModalOpen(false);
    }
  };

  const AiEditButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button
      onClick={onClick}
      className="absolute top-0 right-0 p-1 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
      title="Edit with AI"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
      </svg>
    </button>
  );

  return (
    <>
      <Card>
        <Section title="History Summary">
          <div className="space-y-6">
            <div className="relative group">
              <h4 className="font-semibold text-lg mb-2 text-slate-700 dark:text-slate-300">History of present illness (HPI):</h4>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed pr-8">{data.hpi}</p>
              {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick('hpi', 'History of Present Illness')} />}
            </div>
            <div className="relative group">
              <h4 className="font-semibold text-lg mb-2 text-slate-700 dark:text-slate-300">Past medical history (PMH):</h4>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed pr-8">{data.pmh}</p>
              {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick('pmh', 'Past Medical History')} />}
            </div>
            <div className="relative group">
              <h4 className="font-semibold text-lg mb-2 text-slate-700 dark:text-slate-300">Social history (SH):</h4>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed pr-8">{data.sh}</p>
              {persona !== 'transplant_center' && <AiEditButton onClick={() => handleEditClick('sh', 'Social History')} />}
            </div>
          </div>
        </Section>
      </Card>
      
      {editingSection && (
        <AiEditModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleModalSubmit}
          sectionTitle={editingSection.title}
          originalText={editingSection.content}
        />
      )}
    </>
  );
};

export default HistorySummary;