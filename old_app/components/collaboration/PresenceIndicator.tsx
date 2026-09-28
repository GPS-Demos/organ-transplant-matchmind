import React, { useState, useEffect } from 'react';
import { Persona } from '../../types';

interface PresenceIndicatorProps {
    donorId: string;
    currentPersona: Persona;
    sessionId: string;
}

interface PresenceData {
    persona: Persona;
    sessionId: string;
    timestamp: number;
}

const PresenceIndicator: React.FC<PresenceIndicatorProps> = ({ donorId, currentPersona, sessionId }) => {
    const [activeUsers, setActiveUsers] = useState<PresenceData[]>([]);
    const PRESENCE_TIMEOUT = 5000; // 5 seconds

    useEffect(() => {
        const updatePresence = () => {
            const storageKey = `presence-${donorId}`;
            const now = Date.now();

            let presenceList: PresenceData[] = [];
            try {
                const storedData = sessionStorage.getItem(storageKey);
                if (storedData) {
                    presenceList = JSON.parse(storedData);
                }
            } catch (e) {
                console.error("Error reading presence data:", e);
                presenceList = [];
            }

            // Update or add current user's presence
            presenceList = presenceList.filter(p => p.sessionId !== sessionId);
            presenceList.push({ persona: currentPersona, sessionId, timestamp: now });

            // Remove stale presence (older than timeout)
            presenceList = presenceList.filter(p => now - p.timestamp < PRESENCE_TIMEOUT);

            try {
                sessionStorage.setItem(storageKey, JSON.stringify(presenceList));
            } catch (e) {
                console.error("Error saving presence data:", e);
            }
            setActiveUsers(presenceList.filter(p => p.sessionId !== sessionId));
        };

        // Update presence immediately
        updatePresence();

        // Update presence every 2 seconds
        const interval = setInterval(updatePresence, 2000);

        // Clean up on unmount
        return () => {
            clearInterval(interval);
            // Remove this user's presence
            const storageKey = `presence-${donorId}`;
            try {
                const storedData = sessionStorage.getItem(storageKey);
                if (storedData) {
                    let presenceList: PresenceData[] = JSON.parse(storedData);
                    presenceList = presenceList.filter(p => p.sessionId !== sessionId);
                    sessionStorage.setItem(storageKey, JSON.stringify(presenceList));
                }
            } catch (e) {
                console.error("Error cleaning up presence data:", e);
            }
        };
    }, [donorId, currentPersona, sessionId]);

    const getPersonaLabel = (persona: Persona): string => {
        const labels: Record<Persona, string> = {
            admin: 'Admin',
            opo: 'OPO',
            transplant_center: 'TC',
            consulting_doctor: 'CD',
            ai_tools: 'AI'
        };
        return labels[persona] || persona;
    };

    const getPersonaColor = (persona: Persona): string => {
        const colors: Record<Persona, string> = {
            admin: 'bg-purple-500',
            opo: 'bg-blue-500',
            transplant_center: 'bg-green-500',
            consulting_doctor: 'bg-orange-500',
            ai_tools: 'bg-gray-500'
        };
        return colors[persona] || 'bg-gray-500';
    };

    // Group active users by persona to avoid duplicates
    const uniquePersonas = Array.from(new Set(activeUsers.map(u => u.persona)));

    if (uniquePersonas.length === 0) {
        return null;
    }

    return (
        <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Also viewing:</span>
            <div className="flex gap-1">
                {uniquePersonas.map(persona => (
                    <div
                        key={persona}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold ${getPersonaColor(persona)}`}
                        title={`${getPersonaLabel(persona)} is viewing`}
                    >
                        {getPersonaLabel(persona)}
                    </div>
                ))}
            </div>
            <div className="relative">
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
        </div>
    );
};

export default PresenceIndicator;
