import React, { useEffect } from 'react';
import { AppNotification, Persona } from '../../types';

interface NotificationToastProps {
    notification: AppNotification;
    onDismiss: (id: string) => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onDismiss }) => {
    useEffect(() => {
        // Auto-dismiss after 5 seconds
        const timer = setTimeout(() => {
            onDismiss(notification.id);
        }, 5000);

        return () => clearTimeout(timer);
    }, [notification.id, onDismiss]);

    const getPersonaLabel = (persona: Persona): string => {
        const labels: Record<Persona, string> = {
            admin: 'Admin',
            opo: 'OPO Coordinator',
            transplant_center: 'Transplant Center',
            consulting_doctor: 'Consulting Doctor',
            ai_tools: 'AI Tools'
        };
        return (persona && Object.prototype.hasOwnProperty.call(labels, persona)) ? labels[persona] : String(persona || 'Unknown');
    };

    const getPersonaColor = (persona: Persona): string => {
        const colors: Record<Persona, string> = {
            admin: 'border-purple-400 bg-purple-50',
            opo: 'border-blue-400 bg-blue-50',
            transplant_center: 'border-green-400 bg-green-50',
            consulting_doctor: 'border-orange-400 bg-orange-50',
            ai_tools: 'border-gray-400 bg-gray-50'
        };
        return (persona && Object.prototype.hasOwnProperty.call(colors, persona)) ? colors[persona] : 'border-gray-400 bg-gray-50';
    };

    return (
        <div
            className={`flex items-start p-4 rounded-lg shadow-lg border-l-4 ${getPersonaColor(notification.author)} bg-white animate-slide-in-right`}
            style={{ minWidth: '300px', maxWidth: '400px' }}
        >
            <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 mb-1">
                    {getPersonaLabel(notification.author)}
                </p>
                <p className="text-sm text-gray-600">{notification.message}</p>
            </div>
            <button
                onClick={() => onDismiss(notification.id)}
                className="ml-4 text-gray-400 hover:text-gray-600 focus:outline-none"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
};

export default NotificationToast;
