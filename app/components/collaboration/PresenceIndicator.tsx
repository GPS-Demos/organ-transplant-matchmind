import React from 'react';
import { Persona } from '../../types';
import { getPersonaInfo } from '../../utils/personaUtils';

interface PresenceIndicatorProps {
    activePersonas: Persona[];
}

const MAX_AVATARS_SHOWN = 3;

const PresenceIndicator: React.FC<PresenceIndicatorProps> = ({ activePersonas }) => {
    if (activePersonas.length === 0) {
        return null;
    }
    
    const visiblePersonas = activePersonas.slice(0, MAX_AVATARS_SHOWN);
    const hiddenCount = activePersonas.length - visiblePersonas.length;
    
    const hiddenUsersTooltip = hiddenCount > 0 
        ? `And ${hiddenCount} more:\n` + activePersonas.slice(MAX_AVATARS_SHOWN).map(p => getPersonaInfo(p).name).join('\n')
        : '';

    return (
        <div className="flex items-center" title="Other users currently viewing this case">
             <div className="flex -space-x-2 overflow-hidden">
                {visiblePersonas.map((persona) => {
                    const { name, color, initial } = getPersonaInfo(persona);
                    return (
                        <div
                            key={persona}
                            title={name}
                            className={`inline-block h-7 w-7 rounded-full ring-2 ring-white dark:ring-gray-800 flex items-center justify-center text-xs font-bold text-white ${color}`}
                        >
                            {initial}
                        </div>
                    );
                })}
                {hiddenCount > 0 && (
                     <div
                        title={hiddenUsersTooltip}
                        className="inline-block h-7 w-7 rounded-full ring-2 ring-white dark:ring-gray-800 flex items-center justify-center text-xs font-semibold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600"
                    >
                        +{hiddenCount}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PresenceIndicator;