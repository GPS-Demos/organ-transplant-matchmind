import { Persona, UserRole } from '../types';

export const personaToRoleMap: Record<Persona, UserRole | null> = {
    'admin': 'admin',
    'opo': 'opo',
    'transplant_center': 'transplant_center',
    'consulting_doctor': 'consulting_doctor',
    'ai_tools': null
};

export function getPersonaInfo(persona: Persona): { 
    title: string; 
    description: string; 
    icon: string;
    role: UserRole | null;
    const role = (persona && Object.prototype.hasOwnProperty.call(personaToRoleMap, persona)) 
        ? personaToRoleMap[persona] 
        : null;
    
    switch (persona) {
        case 'admin':
            return {
                title: 'Admin Dashboard',
                description: 'System administration and overview',
                icon: '⚙️',
                role
            };
        case 'opo':
            return {
                title: 'OPO Coordinator',
                description: 'Manage donor cases and generate reports',
                icon: '🏥',
                role
            };
        case 'transplant_center':
            return {
                title: 'Transplant Center',
                description: 'Review matching results and manage recipients',
                icon: '🫀',
                role
            };
        case 'consulting_doctor':
            return {
                title: 'Consulting Doctor',
                description: 'Provide expert consultation on donor cases',
                icon: '👨‍⚕️',
                role
            };
        case 'ai_tools':
            return {
                title: 'AI Tools',
                description: 'Access AI-powered analysis tools',
                icon: '🤖',
                role
            };
        default:
            return {
                title: 'Unknown',
                description: 'Unknown persona',
                icon: '❓',
                role: null
            };
    }
}

export function isValidPersonaForRole(userRole: UserRole, persona: Persona): boolean {
    if (userRole === 'admin') {
        // Admin can access all personas
        return true;
    }
    
    // Other roles can only access their own persona
    return userRole === persona;
}
