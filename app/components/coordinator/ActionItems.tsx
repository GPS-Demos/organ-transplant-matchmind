

import React, { useState, useEffect } from 'react';
import { ActionReminder } from '../../types';
import Card from '../Card';
import Section from '../Section';

interface ActionItemsProps {
    reminders: ActionReminder[];
    consultationCompleted: boolean;
}

const getIconForReminder = (id: ActionReminder['id']) => {
    switch (id) {
        case 'consult_complete':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
        case 'incomplete_case':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
        case 'missing_critical':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
        case 'vitals':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
        case 'labs_vents':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547a2 2 0 00-.547 1.806l.477 2.387a6 6 0 00.517 3.86l.158.318a6 6 0 00.517 3.86l2.387.477a2 2 0 001.806-.547a2 2 0 00.547-1.806l-.477-2.387a6 6 0 00-.517-3.86l-.158-.318a6 6 0 01-.517-3.86l-.477-2.387a2 2 0 00-.547-1.806z" /><path strokeLinecap="round" strokeLinejoin="round" d="M14.53 4.53l-1.06-1.06a3.5 3.5 0 00-4.95 0l-1.06 1.06a3.5 3.5 0 000 4.95l1.06 1.06a3.5 3.5 0 004.95 0l1.06-1.06a3.5 3.5 0 000-4.95z" /></svg>;
        case 'cxr_initial':
        case 'cxr_24h':
            return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
        default:
            return null;
    }
};

const ActionItems: React.FC<ActionItemsProps> = ({ reminders, consultationCompleted }) => {
    const [currentReminders, setCurrentReminders] = useState(reminders);
    
    useEffect(() => {
        const baseReminders = [...reminders];
        if (consultationCompleted && !baseReminders.some(r => r.id === 'consult_complete')) {
            const completionReminder: ActionReminder = {
                id: 'consult_complete',
                title: 'Consultation Finalized',
                message: 'The physician consultation has been completed. Review the updated Management Recommendations before proceeding.',
                urgency: 'info'
            };
            // Add to top and remove potentially irrelevant 'incomplete' warning
            setCurrentReminders([completionReminder, ...baseReminders.filter(r => r.id !== 'incomplete_case')]);
        } else {
            setCurrentReminders(baseReminders);
        }
    }, [reminders, consultationCompleted]);


    if (currentReminders.length === 0) {
        return null;
    }

    const urgencyStyles = {
        info: 'bg-blue-50 border-blue-200 text-blue-800',
        warning: 'bg-yellow-50 border-yellow-300 text-yellow-800',
    };

    return (
        <Card>
            <Section title="Action Center">
                <div className="space-y-4">
                    {currentReminders.map(reminder => (
                        <div key={reminder.id} className={`p-4 border-l-4 rounded-r-lg ${urgencyStyles[reminder.urgency]}`}>
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    {getIconForReminder(reminder.id)}
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-bold">{reminder.title}</p>
                                    <p className="mt-1 text-sm">{reminder.message}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>
        </Card>
    );
};

export default ActionItems;
