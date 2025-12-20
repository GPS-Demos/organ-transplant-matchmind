import { Persona } from '../types';

export const COLLABORATION_ROLES = [
    'Coordinator on Site',
    'Upcoming Coordinator',
    'AOC', // Administrator on Call
    'Consultant MD',
];

// Maps a user's core persona to a specific collaboration role string for notifications.
// This is a simplification for the demo.
export const personaToRoleMap: Partial<Record<Persona, string>> = {
    'opo': 'Coordinator on Site',
    'consulting_doctor': 'Consultant MD',
};


export const getPersonaInfo = (persona: Persona) => {
    switch (persona) {
        case 'opo':
            return { name: 'OPO Coordinator', color: 'bg-blue-500', initial: 'O' };
        case 'consulting_doctor':
            return { name: 'Physician', color: 'bg-green-500', initial: 'P' };
        case 'transplant_center':
            return { name: 'Transplant Ctr.', color: 'bg-purple-500', initial: 'T' };
        case 'admin':
            return { name: 'Admin', color: 'bg-gray-500', initial: 'A' };
        default:
            return { name: 'User', color: 'bg-gray-400', initial: 'U' };
    }
};