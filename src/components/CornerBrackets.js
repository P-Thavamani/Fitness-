import React from 'react';
import { View, StyleSheet } from 'react-native';
import theme from '../constants/theme';

export default function CornerBrackets({ size = 20, thickness = 2, color = theme.colors.primary }) {
    const bracketStyle = {
        width: size,
        height: size,
        borderColor: color,
        borderWidth: thickness,
    };

    return (
        <>
            {/* Top Left */}
            <View
                style={[
                    styles.bracket,
                    styles.topLeft,
                    bracketStyle,
                    { borderRightWidth: 0, borderBottomWidth: 0 },
                ]}
            />
            {/* Top Right */}
            <View
                style={[
                    styles.bracket,
                    styles.topRight,
                    bracketStyle,
                    { borderLeftWidth: 0, borderBottomWidth: 0 },
                ]}
            />
            {/* Bottom Left */}
            <View
                style={[
                    styles.bracket,
                    styles.bottomLeft,
                    bracketStyle,
                    { borderRightWidth: 0, borderTopWidth: 0 },
                ]}
            />
            {/* Bottom Right */}
            <View
                style={[
                    styles.bracket,
                    styles.bottomRight,
                    bracketStyle,
                    { borderLeftWidth: 0, borderTopWidth: 0 },
                ]}
            />
        </>
    );
}

const styles = StyleSheet.create({
    bracket: {
        position: 'absolute',
        zIndex: 10,
    },
    topLeft: {
        top: 0,
        left: 0,
    },
    topRight: {
        top: 0,
        right: 0,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
    },
});
