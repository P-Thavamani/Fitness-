import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';

export default function LoadingScreen() {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotate animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <CornerBrackets size={40} thickness={2} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.systemLabel}>SYSTEM V4.02.1</Text>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>ONLINE</Text>
          </View>
        </View>

        <Animated.View
          style={[
            styles.iconContainer,
            { transform: [{ scale: pulseScale }, { rotate }] },
          ]}
        >
          <Ionicons name="flash" size={80} color={theme.colors.primary} />
        </Animated.View>

        <Text style={styles.title}>SYSTEM INITIALIZING</Text>

        <View style={styles.loadingBarContainer}>
          <View style={styles.loadingBar}>
            <Animated.View
              style={[
                styles.loadingBarFill,
                {
                  opacity: pulseAnim,
                },
              ]}
            />
          </View>
        </View>

        <Text style={styles.statusMessage}>□ LOADING PLAYER DATA...</Text>
        <Text style={styles.statusMessage}>□ SYNCHRONIZING QUESTS...</Text>
        <Text style={styles.statusMessage}>□ ESTABLISHING CONNECTION...</Text>

        <View style={styles.footer}>
          <Text style={styles.footerText}>POWERED BY AWAKENING PROTOCOL</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  content: {
    alignItems: 'center',
    width: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: theme.spacing.xxxl,
  },
  systemLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.wide,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.success,
    marginRight: theme.spacing.xs,
  },
  statusText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.success,
    letterSpacing: theme.letterSpacing.wide,
  },
  iconContainer: {
    marginBottom: theme.spacing.xxxl,
  },
  title: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.xxxl,
    textAlign: 'center',
  },
  loadingBarContainer: {
    width: '100%',
    marginBottom: theme.spacing.xxxl,
  },
  loadingBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    width: '100%',
  },
  statusMessage: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
    marginBottom: theme.spacing.md,
    fontFamily: theme.fonts.mono,
  },
  footer: {
    marginTop: theme.spacing.xxxl,
  },
  footerText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textTertiary,
    letterSpacing: theme.letterSpacing.wide,
  },
});