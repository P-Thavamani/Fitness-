import { Platform } from 'react-native';

export const theme = {
    // Colors
    colors: {
        // Primary - Thunder/Lightning Blue
        primary: '#4A90E2', // Thunder blue accent
        primaryDark: '#2E5C8A',

        // Backgrounds
        background: '#000000',
        backgroundSecondary: '#0a0a0a',
        backgroundTertiary: '#1a1a1a',

        // Text
        textPrimary: '#FFFFFF',
        textSecondary: '#888888',
        textTertiary: '#666666',
        textBlue: '#4A90E2',

        // Borders
        border: '#333333',
        borderBlue: '#4A90E2',
        borderBlueDim: 'rgba(74, 144, 226, 0.3)',

        // Status colors
        success: '#00FF88',
        warning: '#FF9800',
        error: '#FF4444',
        danger: '#FF1744',

        // Special
        overlay: 'rgba(0, 0, 0, 0.8)',
        cardBackground: 'rgba(255, 255, 255, 0.05)',
    },

    // Typography
    fonts: {
        regular: 'System',
        mono: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },

    fontSizes: {
        xs: 10,
        sm: 12,
        md: 14,
        lg: 16,
        xl: 18,
        xxl: 20,
        xxxl: 24,
        huge: 32,
        massive: 48,
    },

    fontWeights: {
        normal: 'normal',
        bold: 'bold',
    },

    letterSpacing: {
        tight: 0.5,
        normal: 1,
        wide: 2,
        wider: 4,
        widest: 8,
    },

    // Spacing
    spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
        xxl: 24,
        xxxl: 30,
        huge: 40,
    },

    // Border Radius
    borderRadius: {
        none: 0,
        sm: 4,
        md: 8,
        lg: 12,
        xl: 16,
        round: 9999,
    },

    // Shadows & Glows
    shadows: {
        blue: {
            shadowColor: '#4A90E2',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 10,
            elevation: 5,
        },
        red: {
            shadowColor: '#FF1744',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.5,
            shadowRadius: 10,
            elevation: 5,
        },
    },

    // Component Specific
    button: {
        height: 50,
        borderRadius: 8,
        paddingHorizontal: 20,
    },

    input: {
        height: 50,
        borderRadius: 8,
        paddingHorizontal: 15,
        borderWidth: 1,
    },

    card: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 20,
    },
};

// Helper function to get spacing
export const getSpacing = (...multipliers) => {
    return multipliers.map(m => theme.spacing.md * m).join(' ');
};

export default theme;
