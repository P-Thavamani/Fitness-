import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import theme from '../constants/theme';

export default function ProgressBar({
    progress = 0, // 0 to 1
    height = 8,
    showPercentage = false,
    color = theme.colors.primary,
    backgroundColor = theme.colors.border,
    style,
}) {
    const animatedWidth = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(animatedWidth, {
            toValue: progress,
            duration: 500,
            useNativeDriver: false,
        }).start();
    }, [progress]);

    const widthInterpolated = animatedWidth.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <View style={style}>
            <View style={[styles.container, { height, backgroundColor }]}>
                <Animated.View
                    style={[
                        styles.fill,
                        {
                            width: widthInterpolated,
                            backgroundColor: color,
                        },
                    ]}
                />
            </View>
            {showPercentage && (
                <Text style={styles.percentage}>{Math.round(progress * 100)}%</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderRadius: theme.borderRadius.sm,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: theme.borderRadius.sm,
    },
    percentage: {
        fontSize: theme.fontSizes.sm,
        color: theme.colors.primary,
        marginTop: theme.spacing.xs,
        textAlign: 'right',
    },
});
