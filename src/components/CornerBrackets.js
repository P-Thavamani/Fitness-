import React from 'react';
import { View } from 'react-native';
import theme from '../constants/theme';

/**
 * CornerBrackets – renders 4 corner decorators.
 * Uses a wrapping View with position:absolute / StyleSheet.absoluteFill
 * so it never returns a Fragment (which causes crashes in React Native).
 */
export default function CornerBrackets({
  size = 20,
  thickness = 2,
  color = theme.colors.primary,
}) {
  const b = {
    position: 'absolute',
    width: size,
    height: size,
    borderColor: color,
  };

  return (
    // Wrapper fills the parent but lets touches pass through
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 10,
      }}
    >
      {/* Top-left */}
      <View
        style={[b, {
          top: 12, left: 12,
          borderTopWidth: thickness,
          borderLeftWidth: thickness,
        }]}
      />
      {/* Top-right */}
      <View
        style={[b, {
          top: 12, right: 12,
          borderTopWidth: thickness,
          borderRightWidth: thickness,
        }]}
      />
      {/* Bottom-left */}
      <View
        style={[b, {
          bottom: 12, left: 12,
          borderBottomWidth: thickness,
          borderLeftWidth: thickness,
        }]}
      />
      {/* Bottom-right */}
      <View
        style={[b, {
          bottom: 12, right: 12,
          borderBottomWidth: thickness,
          borderRightWidth: thickness,
        }]}
      />
    </View>
  );
}
