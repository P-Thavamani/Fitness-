import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../contexts/AuthContext';
import CyberButton from '../components/CyberButton';
import CyberInput from '../components/CyberInput';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    const result = isLogin
      ? await signIn(email, password)
      : await signUp(email, password);

    if (!result.success) {
      Alert.alert('Error', result.error);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <CornerBrackets size={30} thickness={2} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* System Badge */}
          <View style={styles.systemBadge}>
            <Text style={styles.systemText}>SYSTEM V4.02.1</Text>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              <Text style={styles.titleWhite}>IDENTIFICATION </Text>
              <Text style={styles.titleCyan}>REQUIRED</Text>
            </Text>
            <View style={styles.syncContainer}>
              <Text style={styles.syncIcon}>■</Text>
              <Text style={styles.syncText}>SYNCHRONIZING PLAYER DATA...</Text>
            </View>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <CyberInput
              label="PLAYER_ID"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <CyberInput
              label="AUTHENTICATION_KEY"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={true}
            />

            <CyberButton
              title={isLogin ? 'INITIALIZE' : 'REGISTER'}
              onPress={handleEmailAuth}
              loading={loading}
              variant="filled"
              style={styles.submitButton}
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>EXTERNAL LINK</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Button - Placeholder for now */}
            <CyberButton
              title="G LINK GOOGLE ACCOUNT"
              onPress={() => Alert.alert('Info', 'Google Sign-In coming soon')}
              variant="outline"
            />
          </View>

          {/* Footer Links */}
          <View style={styles.footer}>
            <Text style={styles.footerLink}>LOST AUTHORIZATION KEY?</Text>

            <View style={styles.footerDivider} />

            <Text style={styles.footerText}>
              {isLogin ? 'NEW PLAYER? ' : 'HAVE AN ACCOUNT? '}
              <Text style={styles.footerLink} onPress={() => setIsLogin(!isLogin)}>
                {isLogin ? 'CREATE RECORD' : 'SIGN IN'}
              </Text>
            </Text>
          </View>

          {/* System Status */}
          <View style={styles.systemStatus}>
            <Text style={styles.statusText}>LVL.01</Text>
            <Text style={styles.statusSeparator}>|</Text>
            <Text style={styles.statusText}>EXP READY: 12.0MS</Text>
            <Text style={styles.statusSeparator}>|</Text>
            <Text style={styles.statusText}>TIME: 03.9%</Text>
          </View>

          <CyberButton
            title="STANDBY MODE"
            onPress={() => { }}
            variant="outline"
            style={styles.standbyButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    position: 'relative',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: 60,
    paddingBottom: theme.spacing.xl,
  },
  systemBadge: {
    alignSelf: 'center',
    backgroundColor: theme.colors.backgroundTertiary,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xxxl,
  },
  systemText: {
    color: theme.colors.primary,
    fontSize: theme.fontSizes.xs,
    letterSpacing: theme.letterSpacing.normal,
    fontWeight: theme.fontWeights.bold,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxxl,
  },
  title: {
    fontSize: theme.fontSizes.huge,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: theme.spacing.lg,
    textAlign: 'center',
  },
  titleWhite: {
    color: theme.colors.textPrimary,
  },
  titleCyan: {
    color: theme.colors.primary,
  },
  syncContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncIcon: {
    color: theme.colors.primary,
    fontSize: theme.fontSizes.sm,
    marginRight: theme.spacing.xs,
  },
  syncText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSizes.xs,
    letterSpacing: theme.letterSpacing.normal,
  },
  form: {
    width: '100%',
    marginBottom: theme.spacing.xl,
  },
  submitButton: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },
  dividerText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSizes.xs,
    paddingHorizontal: theme.spacing.md,
    letterSpacing: theme.letterSpacing.normal,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  footerLink: {
    color: theme.colors.primary,
    fontSize: theme.fontSizes.sm,
    letterSpacing: theme.letterSpacing.normal,
  },
  footerDivider: {
    width: 40,
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.sm,
  },
  footerText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSizes.sm,
    letterSpacing: theme.letterSpacing.tight,
  },
  systemStatus: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  statusText: {
    color: theme.colors.textTertiary,
    fontSize: theme.fontSizes.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  statusSeparator: {
    color: theme.colors.textTertiary,
    fontSize: theme.fontSizes.xs,
    marginHorizontal: theme.spacing.sm,
  },
  standbyButton: {
    marginTop: theme.spacing.md,
  },
});