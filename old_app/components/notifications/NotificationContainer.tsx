import React, { useState, useEffect } from 'react';
import { AppNotification } from '../../types';
import NotificationToast from './NotificationToast';

interface NotificationContainerProps {
    notifications: AppNotification[];
    onDismiss: (id: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications, onDismiss }) => {
    const [visibleNotifications, setVisibleNotifications] = useState<AppNotification[]>([]);

    useEffect(() => {
        setVisibleNotifications(notifications);
    }, [notifications]);

    const handleDismiss = (id: string) => {
        setVisibleNotifications(prev => prev.filter(n => n.id !== id));
        onDismiss(id);
    };

    if (visibleNotifications.length === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 space-y-2">
            {visibleNotifications.map(notification => (
                <NotificationToast
                    key={notification.id}
                    notification={notification}
                    onDismiss={handleDismiss}
                />
            ))}
        </div>
    );
};

export default NotificationContainer;
