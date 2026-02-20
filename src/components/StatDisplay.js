import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import theme from '../constants/theme';
import CornerBrackets from './CornerBrackets';

const STAT_ICONS = {
    STR: 'sword',
    VIT: 'heart-pulse',
    AGI: 'lightning-bolt',
    END: 'shield',
    FOC: 'brain',
};

export default function StatDisplay({ statType, value, label, withBrackets = true, style }) {
    const iconName = STAT_ICONS[statType] || 'help-circle';

    return (
        <View style={[styles.container, style]}>
            {withBrackets && <CornerBrackets size={15} thickness={1} />}
            <MaterialCommunityIcons name={iconName} size={32} color={theme.colors.primary} />
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label}>{label || statType}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.cardBackground,
        borderWidth: 1,
        borderColor: theme.colors.borderBlue,
        borderRadius: theme.borderRadius.md,
        padding: theme.spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 120,
        position: 'relative',
    },
    value: {
        fontSize: theme.fontSizes.xxxl,
        fontWeight: theme.fontWeights.bold,
        color: theme.colors.textPrimary,
        marginTop: theme.spacing.sm,
    },
    label: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.textSecondary,
        letterSpacing: theme.letterSpacing.normal,
        marginTop: theme.spacing.xs,
        textTransform: 'uppercase',
    },
});
