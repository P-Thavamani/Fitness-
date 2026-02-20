import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import BottomNavigation from '../components/BottomNavigation';
import CyberCard from '../components/CyberCard';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';

export default function StatsScreen({ navigation }) {
  const { userProfile } = useUser();

  // Mock workout history data
  const workoutStats = {
    totalWorkouts: 24,
    totalTime: 480, // minutes
    avgDuration: 20, // minutes
    streak: userProfile?.streak || 0,
    longestStreak: userProfile?.longestStreak || 0,
    calories: 1240,
  };

  const weeklyProgress = [
    { day: 'MON', completed: true, value: 80 },
    { day: 'TUE', completed: true, value: 100 },
    { day: 'WED', completed: false, value: 0 },
    { day: 'THU', completed: true, value: 60 },
    { day: 'FRI', completed: true, value: 90 },
    { day: 'SAT', completed: false, value: 0 },
    { day: 'SUN', completed: true, value: 100 },
  ];

  const achievements = [
    { icon: 'trophy', name: 'FIRST QUEST', color: theme.colors.warning },
    { icon: 'flame', name: '5 DAY STREAK', color: theme.colors.error },
    { icon: 'star', name: 'LEVEL 5', color: theme.colors.primary },
    { icon: 'rocket', name: 'SPEED DEMON', color: theme.colors.success },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>STATISTICS</Text>
        <Text style={styles.subtitle}>PERFORMANCE ANALYTICS</Text>

        {/* Overview Cards */}
        <View style={styles.overviewGrid}>
          <CyberCard variant="bordered" style={styles.statCard}>
            <Ionicons name="fitness" size={32} color={theme.colors.primary} />
            <Text style={styles.statValue}>{workoutStats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>TOTAL WORKOUTS</Text>
          </CyberCard>

          <CyberCard variant="bordered" style={styles.statCard}>
            <Ionicons name="flame" size={32} color={theme.colors.error} />
            <Text style={styles.statValue}>{workoutStats.streak}</Text>
            <Text style={styles.statLabel}>DAY STREAK</Text>
          </CyberCard>

          <CyberCard variant="bordered" style={styles.statCard}>
            <Ionicons name="time" size={32} color={theme.colors.warning} />
            <Text style={styles.statValue}>{workoutStats.totalTime}</Text>
            <Text style={styles.statLabel}>TOTAL MINS</Text>
          </CyberCard>

          <CyberCard variant="bordered" style={styles.statCard}>
            <Ionicons name="pulse" size={32} color={theme.colors.success} />
            <Text style={styles.statValue}>{workoutStats.calories}</Text>
            <Text style={styles.statLabel}>CALORIES</Text>
          </CyberCard>
        </View>

        {/* Weekly Progress */}
        <CyberCard variant="bordered" style={styles.progressCard}>
          <Text style={styles.sectionTitle}>WEEKLY PROGRESS</Text>
          <View style={styles.weeklyGrid}>
            {weeklyProgress.map((day, index) => (
              <View key={index} style={styles.dayColumn}>
                <View
                  style={[
                    styles.dayBar,
                    { height: `${day.value}%` },
                    day.completed && styles.dayBarActive,
                  ]}
                />
                <Text style={styles.dayLabel}>{day.day}</Text>
              </View>
            ))}
          </View>
        </CyberCard>

        {/* Achievements */}
        <Text style={styles.sectionTitle}>ACHIEVEMENTS</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map((achievement, index) => (
            <CyberCard key={index} variant="bordered" style={styles.achievementCard}>
              <View style={[styles.achievementIcon, { borderColor: achievement.color }]}>
                <Ionicons name={achievement.icon} size={32} color={achievement.color} />
              </View>
              <Text style={styles.achievementName}>{achievement.name}</Text>
            </CyberCard>
          ))}
        </View>

        {/* Recent Activity */}
        <CyberCard variant="bordered" style={styles.activityCard}>
          <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
          <View style={styles.activityItem}>
            <MaterialCommunityIcons name="arm-flex" size={20} color={theme.colors.primary} />
            <View style={styles.activityInfo}>
              <Text style={styles.activityName}>PUSH-UPS COMPLETED</Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
            <Text style={styles.activityXp}>+100 XP</Text>
          </View>
          <View style={styles.activityDivider} />
          <View style={styles.activityItem}>
            <MaterialCommunityIcons name="human" size={20} color={theme.colors.primary} />
            <View style={styles.activityInfo}>
              <Text style={styles.activityName}>SIT-UPS COMPLETED</Text>
              <Text style={styles.activityTime}>1 day ago</Text>
            </View>
            <Text style={styles.activityXp}>+80 XP</Text>
          </View>
          <View style={styles.activityDivider} />
          <View style={styles.activityItem}>
            <MaterialCommunityIcons name="dumbbell" size={20} color={theme.colors.primary} />
            <View style={styles.activityInfo}>
              <Text style={styles.activityName}>SQUATS IN PROGRESS</Text>
              <Text style={styles.activityTime}>50 / 100 reps</Text>
            </View>
            <Text style={styles.activityXp}>+45 XP</Text>
          </View>
        </CyberCard>
      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Stats" />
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
  title: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.tight,
    marginBottom: theme.spacing.xxxl,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  statValue: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  progressCard: {
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.lg,
  },
  weeklyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    marginTop: theme.spacing.lg,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  dayBar: {
    width: '60%',
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
  },
  dayBarActive: {
    backgroundColor: theme.colors.primary,
  },
  dayLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  achievementCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  achievementIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  achievementName: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    letterSpacing: theme.letterSpacing.tight,
  },
  activityCard: {
    padding: theme.spacing.xl,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
  },
  activityInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  activityName: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeights.bold,
    marginBottom: theme.spacing.xs,
  },
  activityTime: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
  activityXp: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
  },
  activityDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
});