import React, { createContext, ReactNode, useContext, useState } from 'react';

interface ThemeColors {
    background: string;
    cardBackground: string;
    text: string;
    textSecondary: string;
    border: string;
    primary: string;
    tabBarBackground: string;
    placeholder: string;
}

interface ThemeContextType {
    isDarkMode: boolean;
    colors: ThemeColors;
    toggleDarkMode: () => void;
}

const lightColors: ThemeColors = {
    background: '#FFFFFF',
    cardBackground: '#FFFFFF',
    text: '#000000',
    textSecondary: '#666666',
    border: '#E5E5E5',
    primary: '#A28D4F',
    tabBarBackground: '#FFFFFF',
    placeholder: '#F0F0F0',
};

const darkColors: ThemeColors = {
    background: '#121921',
    cardBackground: '#1E2732',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    border: '#2A3441',
    primary: '#A28D4F',
    tabBarBackground: '#1E2732',
    placeholder: '#2A3441',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    const toggleDarkMode = () => {
        setIsDarkMode(prev => !prev);
    };

    const colors = isDarkMode ? darkColors : lightColors;

    return (
        <ThemeContext.Provider
            value={{
                isDarkMode,
                colors,
                toggleDarkMode,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
};
