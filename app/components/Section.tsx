import React from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

const Section: React.FC<SectionProps> = ({ title, children, className = '' }) => {
  return (
    <div className={className}>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 px-6 pt-5 pb-4 border-b border-gray-200 dark:border-gray-700">{title}</h3>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Section;