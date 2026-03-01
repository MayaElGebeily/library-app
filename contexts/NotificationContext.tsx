import React, { createContext, ReactNode, useContext, useState } from 'react';
import { Alert } from 'react-native';

interface NotificationContextType {
    notificationsEnabled: boolean;
    toggleNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    const toggleNotifications = () => {
        if (notificationsEnabled) {
            // If already enabled, just disable
            setNotificationsEnabled(false);
        } else {
            // If disabled, ask for user acceptance
            Alert.alert(
                'Enable Notifications',
                'Would you like to receive notifications about book requests, due dates, and library updates?',
                [
                    {
                        text: 'Cancel',
                        style: 'cancel',
                    },
                    {
                        text: 'Enable',
                        onPress: () => setNotificationsEnabled(true),
                    },
                ]
            );
        }
    };

    return (
        <NotificationContext.Provider
            value={{
                notificationsEnabled,
                toggleNotifications,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};
