import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-xs text-center py-6 mt-auto border-t border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
                <p className="font-semibold text-gray-600 dark:text-gray-300">CONFIDENTIAL: PROTECTED HEALTH INFORMATION (PHI)</p>
                <p>
                    This application contains confidential and sensitive information protected under HIPAA. Access, use, and disclosure of this data are strictly limited to authorized personnel for the purposes of donor evaluation and management as defined in the Business Associate Agreement (BAA/DUA).
                </p>
                <p>
                    All activities are logged and audited. Unauthorized use is prohibited and may be subject to legal action.
                </p>
            </div>
        </footer>
    );
};

export default Footer;