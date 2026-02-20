import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../constants/theme';

export default function CyberInput({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    keyboardType = 'default',
    autoCapitalize = 'none',
    error,
    style,
    ...props
}) {
    const [isSecure, setIsSecure] = useState(secureTextEntry);

    return (
        <View style={[styles.container, style]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={styles.inputContainer}>
                <TextInput
                    style={[styles.input, error && styles.inputError]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.colors.textTertiary}
                    secureTextEntry={isSecure}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    {...props}
                />
                {secureTextEntry && (
                    <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setIsSecure(!isSecure)}
                    >
                        <Ionicons
                            name={isSecure ? 'eye-off' : 'eye'}
                            size={20}
                            color={theme.colors.primary}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.lg,
    },
    label: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.primary,
        fontWeight: theme.fontWeights.bold,
        letterSpacing: theme.letterSpacing.normal,
        marginBottom: theme.spacing.sm,
        textTransform: 'uppercase',
    },
    inputContainer: {
        position: 'relative',
    },
    input: {
        height: theme.input.height,
        backgroundColor: theme.colors.cardBackground,
        borderWidth: theme.input.borderWidth,
        borderColor: theme.colors.border,
        borderRadius: theme.input.borderRadius,
        paddingHorizontal: theme.input.paddingHorizontal,
        color: theme.colors.textPrimary,
        fontSize: theme.fontSizes.lg,
    },
    inputError: {
        borderColor: theme.colors.error,
    },
    eyeIcon: {
        position: 'absolute',
        right: 15,
        top: 15,
    },
    errorText: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.error,
        marginTop: theme.spacing.xs,
    },
});
