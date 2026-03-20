import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import theme from '../constants/theme';

export default function ProgressBar({
    progress = 0,
    height = 8,
    showPercentage = false,
    color = theme.colors.primary,
    backgroundColor = theme.colors.border,
    style,
}) {
    const animatedWidth = useRef(new Animated.Value(0)).current;
    const animRef = useRef(null); // track current animation so we can stop it

    useEffect(() => {
        // STOP previous animation before starting new one
        // This prevents animation queue overflow on rapid updates
        if (animRef.current) {
            animRef.current.stop();
            animRef.current = null;
        }

        const anim = Animated.timing(animatedWidth, {
            toValue: progress,
            duration: 200,          // faster = less queuing
            useNativeDriver: false,
        });

        animRef.current = anim;
        anim.start(({ finished }) => {
            if (finished) animRef.current = null;
        });

        return () => {
            // Cleanup: stop animation when component unmounts or progress changes
            if (animRef.current) {
                animRef.current.stop();
                animRef.current = null;
            }
        };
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
                        { width: widthInterpolated, backgroundColor: color },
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
