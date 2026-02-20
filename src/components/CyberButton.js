import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import theme from '../constants/theme';

export default function CyberButton({
    title,
    onPress,
    variant = 'filled', // 'filled' | 'outline' | 'danger'
    loading = false,
    disabled = false,
    style,
    textStyle,
    ...props
}) {
    const buttonStyle = [
        styles.button,
        variant === 'filled' && styles.filled,
        variant === 'outline' && styles.outline,
        variant === 'danger' && styles.danger,
        (disabled || loading) && styles.disabled,
        style,
    ];

    const textStyles = [
        styles.text,
        variant === 'filled' && styles.textFilled,
        variant === 'outline' && styles.textOutline,
        variant === 'danger' && styles.textDanger,
        textStyle,
    ];

    return (
        <TouchableOpacity
            style={buttonStyle}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
            {...props}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'filled' ? theme.colors.background : theme.colors.primary} />
            ) : (
                <Text style={textStyles}>{title}</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        height: theme.button.height,
        borderRadius: theme.button.borderRadius,
        paddingHorizontal: theme.button.paddingHorizontal,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
    },
    filled: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    outline: {
        backgroundColor: 'transparent',
        borderColor: theme.colors.primary,
    },
    danger: {
        backgroundColor: theme.colors.danger,
        borderColor: theme.colors.danger,
    },
    disabled: {
        opacity: 0.5,
    },
    text: {
        fontSize: theme.fontSizes.lg,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.wide,
        textTransform: 'uppercase',
    },
    textFilled: {
        color: theme.colors.background,
    },
    textOutline: {
        color: theme.colors.primary,
    },
    textDanger: {
        color: theme.colors.textPrimary,
    },
});
