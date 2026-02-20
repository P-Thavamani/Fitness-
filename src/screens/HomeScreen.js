import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import CyberCard from '../components/CyberCard';
import ProgressBar from '../components/ProgressBar';
import CyberButton from '../components/CyberButton';
import BottomNavigation from '../components/BottomNavigation';
import theme from '../constants/theme';

export default function HomeScreen({ navigation }) {
  const { userProfile } = useUser();
  const [timeRemaining, setTimeRemaining] = useState(86400); // 24 hours in seconds

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => (prev > 0 ? prev - 1 : 86400));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!userProfile) return null;

  const hours = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;

  // Mock quest data - in real app, this would come from WorkoutService
  const questObjectives = [
    { name: 'PUSH-UPS', current: 0, target: 100, xp: 100, completed: false, icon: 'arm-flex' },
    { name: 'SIT-UPS', current: 0, target: 100, xp: 80, completed: false, icon: 'human' },
    { name: 'SQUATS', current: 50, target: 100, xp: 90, completed: false, icon: 'dumbbell' },
    { name: 'PLANK', current: 60, target: 60, xp: 120, completed: true, icon: 'timer-outline' },
  ];

  const totalProgress = questObjectives.reduce((acc, obj) => acc + (obj.current / obj.target), 0) / questObjectives.length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Quest Header */}
        <View style={styles.questHeader}>
          <Text style={styles.systemLabel}>SYSTEM NOTIFICATION</Text>
          <Text style={styles.questTitle}>DAILY QUEST</Text>
          <Text style={styles.questSubtitle}>PREPARATIONS TO BECOME STRONG</Text>

          {/* Countdown Timer */}
          <View style={styles.timerContainer}>
            <View style={styles.timerBox}>
              <Text style={styles.timerValue}>{String(hours).padStart(2, '0')}</Text>
            </View>
            <Text style={styles.timerSeparator}>:</Text>
            <View style={styles.timerBox}>
              <Text style={styles.timerValue}>{String(minutes).padStart(2, '0')}</Text>
            </View>
            <Text style={styles.timerSeparator}>:</Text>
            <View style={styles.timerBox}>
              <Text style={styles.timerValue}>{String(seconds).padStart(2, '0')}</Text>
            </View>
          </View>
        </View>

        {/* Global Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>GLOBAL PROGRESS</Text>
            <Text style={styles.progressPercentage}>{Math.round(totalProgress * 100)}%</Text>
          </View>
          <ProgressBar progress={totalProgress} height={10} />
        </View>

        {/* Quest Objectives */}
        <Text style={styles.sectionTitle}>QUEST OBJECTIVES</Text>
        <View style={styles.objectivesList}>
          {questObjectives.map((objective, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => navigation.navigate('QuestDetail', { quest: objective })}
              activeOpacity={0.7}
            >
              <CyberCard variant="bordered" style={styles.objectiveCard}>
                <View style={styles.objectiveHeader}>
                  <View style={styles.objectiveLeft}>
                    <MaterialCommunityIcons
                      name={objective.icon}
                      size={32}
                      color={objective.completed ? theme.colors.success : theme.colors.primary}
                    />
                    <View style={styles.objectiveInfo}>
                      <Text style={styles.objectiveName}>{objective.name}</Text>
                      <Text style={styles.objectiveProgress}>
                        {objective.current} / {objective.target}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.objectiveRight}>
                    <Text style={styles.objectiveXp}>+{objective.xp} XP</Text>
                    {objective.completed && (
                      <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
                    )}
                  </View>
                </View>
                <ProgressBar
                  progress={objective.current / objective.target}
                  height={8}
                  color={objective.completed ? theme.colors.success : theme.colors.primary}
                />
              </CyberCard>
            </TouchableOpacity>
          ))}
        </View>

        {/* Rewards Section */}
        <View style={styles.rewardsSection}>
          <Text style={styles.rewardsLabel}>REWARDS</Text>
          <View style={styles.rewardsIcons}>
            <View style={styles.rewardBox}>
              <Ionicons name="trophy" size={32} color={theme.colors.warning} />
            </View>
            <View style={styles.rewardBox}>
              <Ionicons name="star" size={32} color={theme.colors.primary} />
            </View>
            <View style={styles.rewardBox}>
              <Ionicons name="gift" size={32} color={theme.colors.success} />
            </View>
          </View>
        </View>

        <CyberButton
          title="ACCEPT REWARD"
          variant="filled"
          onPress={() => navigation.navigate('Workout')}
          style={styles.acceptButton}
        />

        {/* Warning */}
        <View style={styles.warningFooter}>
          <Ionicons name="warning-outline" size={16} color={theme.colors.error} />
          <Text style={styles.warningText}>
            FAILURE TO COMPLETE QUEST WILL RESULT IN PENALTY WORKOUT
          </Text>
        </View>
      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Home" />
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
  questHeader: {
    marginBottom: theme.spacing.xl,
  },
  systemLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.xs,
  },
  questTitle: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
    letterSpacing: theme.letterSpacing.normal,
  },
  questSubtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
    marginTop: theme.spacing.xs,
  },
  timerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  timerBox: {
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  timerValue: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    fontFamily: theme.fonts.mono,
  },
  timerSeparator: {
    fontSize: theme.fontSizes.xxxl,
    color: theme.colors.primary,
    marginHorizontal: theme.spacing.sm,
  },
  progressSection: {
    marginBottom: theme.spacing.xl,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  progressLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.normal,
  },
  progressPercentage: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.lg,
  },
  objectivesList: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  objectiveCard: {
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
  },
  objectiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  objectiveInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  objectiveName: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
    letterSpacing: theme.letterSpacing.tight,
  },
  objectiveProgress: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  objectiveRight: {
    alignItems: 'flex-end',
  },
  objectiveXp: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    marginBottom: theme.spacing.xs,
  },
  objectiveProgressBar: {
    marginTop: theme.spacing.sm,
  },
  rewardsSection: {
    marginBottom: theme.spacing.lg,
  },
  rewardsLabel: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.normal,
    marginBottom: theme.spacing.md,
  },
  rewardsIcons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  rewardBox: {
    width: 60,
    height: 60,
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptButton: {
    marginBottom: theme.spacing.lg,
  },
  warningFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  warningText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.error,
    marginLeft: theme.spacing.sm,
    letterSpacing: theme.letterSpacing.tight,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: theme.colors.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingVertical: theme.spacing.md,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
  },
  navLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  navLabelInactive: {
    color: theme.colors.textSecondary,
  },
});