import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TextInput, TouchableOpacity, Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn, signUp } = useAuth();

  const handleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Scanline overlay */}
      <View style={styles.scanlines} pointerEvents="none" />

      <CornerBrackets size={40} thickness={2} />

      {/* Top status bar */}
      <View style={styles.topBar}>
        <Text style={styles.systemVersion}>SYSTEM v4.02.1</Text>
        <View style={styles.statusDotRow}>
          <View style={styles.statusDot} />
          <Text style={styles.statusOnline}>ONLINE</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.systemLabel}>◆ SYSTEM INTERFACE ◆</Text>
          <Text style={styles.title}>IDENTIFICATION{'\n'}REQUIRED</Text>
          <Text style={styles.subtitle}>Synchronizing Player Data...</Text>
        </View>

        {/* Auth Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="security" size={20} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>
              {isLogin ? 'AUTHORIZATION KEY' : 'CREATE RECORD'}
            </Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <MaterialIcons name="warning" size={16} color={theme.colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>PLAYER ID (EMAIL)</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="alternate-email" size={16} color={theme.colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="player@system.net"
                placeholderTextColor={theme.colors.textTertiary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ACCESS CODE (PASSWORD)</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="lock" size={16} color={theme.colors.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={theme.colors.textTertiary}
                secureTextEntry
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            <Text style={styles.submitBtnText}>
              {loading ? 'AUTHENTICATING...' : isLogin ? '[ AUTHORIZE ACCESS ]' : '[ CREATE RECORD ]'}
            </Text>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            {isLogin ? (
              <>
                <Text style={styles.switchText}>New Player? </Text>
                <TouchableOpacity onPress={() => setIsLogin(false)}>
                  <Text style={styles.switchLink}>Create Record</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.switchText}>Existing Player? </Text>
                <TouchableOpacity onPress={() => setIsLogin(true)}>
                  <Text style={styles.switchLink}>Lost Authorization Key?</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>AWAKENING PROTOCOL ACTIVE // DUNGEON SYSTEM v2.4</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000009',
  },
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
  },
  systemVersion: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textTertiary,
    letterSpacing: 2,
  },
  statusDotRow: { flexDirection: 'row', alignItems: 'center' },
  statusDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: theme.colors.success,
    marginRight: 6,
  },
  statusOnline: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.success,
    letterSpacing: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 30,
  },
  header: {
    marginBottom: 32,
  },
  systemLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    color: theme.colors.primary,
    letterSpacing: 4,
    marginBottom: 12,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    lineHeight: 42,
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.textSecondary,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#05050F',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4,
    padding: 24,
    marginBottom: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74,144,226,0.2)',
    paddingBottom: 12,
  },
  cardTitle: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.primary,
    letterSpacing: 3,
    marginLeft: 8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,23,68,0.1)',
    borderWidth: 1,
    borderColor: theme.colors.danger,
    padding: 10,
    borderRadius: 4,
    marginBottom: 16,
  },
  errorText: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    color: theme.colors.danger,
    marginLeft: 8,
    flex: 1,
  },
  inputGroup: { marginBottom: 16 },
  inputLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textSecondary,
    letterSpacing: 2,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a0a1a',
    borderWidth: 1,
    borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4,
    paddingHorizontal: 12,
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    height: 48,
    fontFamily: theme.fonts.mono,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  submitBtn: {
    backgroundColor: 'rgba(74,144,226,0.15)',
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: 4,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: {
    fontFamily: theme.fonts.mono,
    fontSize: 13,
    color: theme.colors.primary,
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  switchText: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  switchLink: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  footer: {
    fontFamily: theme.fonts.mono,
    fontSize: 9,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    letterSpacing: 1,
  },
});