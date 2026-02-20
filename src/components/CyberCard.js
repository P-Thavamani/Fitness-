import React from 'react';
import { View, StyleSheet } from 'react-native';
import theme from '../constants/theme';
import CornerBrackets from './CornerBrackets';

export default function CyberCard({
    children,
    variant = 'default', // 'default' | 'bordered' | 'glow'
    withBrackets = false,
    style,
    ...props
}) {
    const cardStyle = [
        styles.card,
        variant === 'bordered' && styles.bordered,
        variant === 'glow' && styles.glow,
        style,
    ];

    return (
        <View style={cardStyle} {...props}>
            {withBrackets && <CornerBrackets />}
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.cardBackground,
        borderRadius: theme.card.borderRadius,
        padding: theme.card.padding,
    },
    bordered: {
        borderWidth: theme.card.borderWidth,
        borderColor: theme.colors.borderBlue,
    },
    glow: {
        borderWidth: theme.card.borderWidth,
        borderColor: theme.colors.borderBlue,
        ...theme.shadows.blue,
    },
});
