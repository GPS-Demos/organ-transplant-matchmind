import React from 'react';
import { AppNotification } from '../../types';
import NotificationToast from './NotificationToast';

interface NotificationContainerProps {
    notifications: AppNotification[];
    onDismiss: (id: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications, onDismiss }) => {
    return (
        <div aria-live="assertive" className="pointer-events-none fixed inset-0 flex items-start px-4 py-6 sm:p-6 z-50">
            <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
                <div className="fixed top-20 right-4 w-full max-w-sm space-y-3">
                    {notifications.map(notification => (
                        <NotificationToast
                            key={notification.id}
                            notification={notification}
                            onDismiss={() => onDismiss(notification.id)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NotificationContainer;
