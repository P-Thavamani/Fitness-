import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import { useAuth } from '../contexts/AuthContext';
import CyberCard from '../components/CyberCard';
import StatDisplay from '../components/StatDisplay';
import ProgressBar from '../components/ProgressBar';
import CyberButton from '../components/CyberButton';
import BottomNavigation from '../components/BottomNavigation';
import theme from '../constants/theme';

export default function ProfileScreen({ navigation }) {
  const { userProfile } = useUser();
  const { signOut } = useAuth();

  if (!userProfile) return null;

  const xpProgress = userProfile.currentXp / userProfile.xpToNextLevel;
  const isFatigued = userProfile.currentStreak === 0; // Simple fatigue check

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <TouchableOpacity
          style={styles.header}
          onPress={() => navigation.navigate('EditProfile')}
          activeOpacity={0.7}
        >
          <View>
            <Text style={styles.headerLabel}>PLAYER IDENTITY</Text>
            <View style={styles.playerNameRow}>
              <Text style={styles.playerName}>{userProfile.name.toUpperCase()}</Text>
              <Ionicons name="create-outline" size={18} color={theme.colors.primary} />
            </View>
            <Text style={styles.playerClass}>E-RANK HUNTER</Text>
          </View>
          <View style={styles.headerRight}>
            <MaterialCommunityIcons
              name="shield-check"
              size={32}
              color={theme.colors.primary}
            />
            <Text style={styles.systemActive}>SYSTEM ACTIVE</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
          </View>
        </TouchableOpacity>

        {/* Level Section */}
        <CyberCard variant="bordered" style={styles.levelCard}>
          <Text style={styles.levelDisplay}>LV. {userProfile.level}</Text>

          <View style={styles.xpSection}>
            <Text style={styles.xpText}>
              {userProfile.currentXp} / {userProfile.xpToNextLevel} EXP
            </Text>
            <Text style={styles.xpLabel}>E-EXPERIENCE</Text>
          </View>

          <ProgressBar
            progress={xpProgress}
            height={10}
            style={styles.xpProgress}
          />

          <Text style={styles.xpNotification}>
            SYSTEM: {userProfile.xpToNextLevel - userProfile.currentXp} EXP REQUIRED FOR NEXT LEVEL
          </Text>
        </CyberCard>

        {/* Quest Notification */}
        <TouchableOpacity
          style={styles.questNotification}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.7}
        >
          <View style={styles.questNotificationContent}>
            <Ionicons name="alert-circle" size={24} color={theme.colors.warning} />
            <View style={styles.questNotificationText}>
              <Text style={styles.questNotificationTitle}>DAILY QUEST AVAILABLE</Text>
              <Text style={styles.questNotificationSubtitle}>
                Incomplete objectives detected • Tap to view
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.primary} />
          </View>
        </TouchableOpacity>

        {/* Attributes Grid */}
        <Text style={styles.sectionTitle}>ATTRIBUTES</Text>
        <View style={styles.attributesGrid}>
          <StatDisplay
            statType="STR"
            value={userProfile.stats.STR}
            label="STRENGTH"
            style={styles.statCard}
          />
          <StatDisplay
            statType="VIT"
            value={userProfile.stats.VIT}
            label="VITALITY"
            style={styles.statCard}
          />
          <StatDisplay
            statType="AGI"
            value={userProfile.stats.AGI}
            label="AGILITY"
            style={styles.statCard}
          />
          <StatDisplay
            statType="END"
            value={userProfile.stats.END}
            label="ENDURANCE"
            style={styles.statCard}
          />
        </View>

        {/* BMI Card */}
        <CyberCard variant="bordered" style={styles.bmiCard}>
          <View style={styles.bmiHeader}>
            <Text style={styles.bmiLabel}>PHYSICAL INDEX (BMI)</Text>
            <TouchableOpacity>
              <Ionicons name="create-outline" size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.bmiValue}>{userProfile.bmi?.toFixed(1) || '22.4'}</Text>
          <Text style={styles.bmiStatus}>
            STATUS: {userProfile.bmiCategory?.toUpperCase() || 'NORMAL'}
          </Text>
        </CyberCard>

        {/* Warning (if applicable) */}
        {isFatigued && (
          <View style={styles.warningCard}>
            <Ionicons name="warning" size={20} color={theme.colors.warning} />
            <Text style={styles.warningText}>
              WARNING: FATIGUE LEVEL IS RISING. REST RECOMMENDED.
            </Text>
          </View>
        )}

        {/* Additional Info */}
        <CyberCard variant="bordered" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>FITNESS GOAL</Text>
            <Text style={styles.infoValue}>{userProfile.fitnessGoal}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ACTIVITY LEVEL</Text>
            <Text style={styles.infoValue}>{userProfile.activityLevel}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>CURRENT STREAK</Text>
            <Text style={styles.infoValue}>{userProfile.currentStreak} days</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>LONGEST STREAK</Text>
            <Text style={styles.infoValue}>{userProfile.longestStreak} days</Text>
          </View>
        </CyberCard>

        {/* Logout Button */}
        <CyberButton
          title="LOGOUT"
          variant="outline"
          onPress={signOut}
          style={styles.logoutButton}
        />
      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.xl,
    paddingTop: 50,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  headerLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.normal,
    marginBottom: theme.spacing.xs,
  },
  playerName: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
    letterSpacing: theme.letterSpacing.normal,
    marginBottom: theme.spacing.xs,
  },
  playerClass: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
  },
  headerRight: {
    alignItems: 'center',
  },
  systemActive: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.tight,
    marginTop: theme.spacing.xs,
  },
  levelCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  levelDisplay: {
    fontSize: 64,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.wide,
  },
  xpSection: {
    alignItems: 'center',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  xpText: {
    fontSize: theme.fontSizes.lg,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeights.bold,
  },
  xpLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.normal,
    marginTop: theme.spacing.xs,
  },
  xpProgress: {
    width: '100%',
    marginTop: theme.spacing.md,
  },
  xpNotification: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginTop: theme.spacing.md,
    letterSpacing: theme.letterSpacing.tight,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.lg,
  },
  attributesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    width: '48%',
  },
  bmiCard: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  bmiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: theme.spacing.md,
  },
  bmiLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.normal,
    fontWeight: theme.fontWeights.bold,
  },
  bmiValue: {
    fontSize: 48,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
  },
  bmiStatus: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
    marginTop: theme.spacing.xs,
  },
  questNotification: {
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderWidth: 1,
    borderColor: theme.colors.warning,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xl,
    overflow: 'hidden',
  },
  questNotificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  questNotificationText: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  questNotificationTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.warning,
    letterSpacing: theme.letterSpacing.tight,
    marginBottom: theme.spacing.xs,
  },
  questNotificationSubtitle: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderWidth: 1,
    borderColor: theme.colors.warning,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  warningText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    color: theme.colors.warning,
    marginLeft: theme.spacing.md,
    letterSpacing: theme.letterSpacing.tight,
  },
  infoCard: {
    marginBottom: theme.spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  infoLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
  },
  infoValue: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeights.bold,
  },
  logoutButton: {
    marginTop: theme.spacing.md,
  },
});