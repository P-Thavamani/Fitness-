import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useUser } from '../contexts/UserContext';
import { WorkoutService } from '../services/WorkoutService';
import BottomNavigation from '../components/BottomNavigation';
import CyberCard from '../components/CyberCard';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';

export default function StatsScreen({ navigation }) {
  const { userProfile } = useUser();
  const scanAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, []);

  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (userProfile?.uid) {
        setLoading(true);
        WorkoutService.getWorkoutStats(userProfile.uid).then(data => {
          if (data) setStatsData(data);
          setLoading(false);
        });
      }
    }, [userProfile?.uid])
  );

  const formatTimeAgo = (date) => {
    if (!date) return 'Unknown';
    const seconds = Math.floor((new Date() - date) / 1000);
    const intervals = {
      year: 31536000, month: 2592000, week: 604800,
      day: 86400, hour: 3600, minute: 60, second: 1
    };
    for (const [unit, secs] of Object.entries(intervals)) {
      const amount = Math.floor(seconds / secs);
      if (amount >= 1) return `${amount} ${unit}${amount !== 1 ? 's' : ''} ago`;
    }
    return 'Just now';
  };

  const workoutStats = statsData || {
    totalWorkouts: 0, totalTime: 0, avgDuration: 0, calories: 0, streak: userProfile?.currentStreak || 0
  };

  const weeklyProgress = statsData?.weeklyProgress || [
    { day: 'SUN', completed: false, value: 0 }, { day: 'MON', completed: false, value: 0 },
    { day: 'TUE', completed: false, value: 0 }, { day: 'WED', completed: false, value: 0 },
    { day: 'THU', completed: false, value: 0 }, { day: 'FRI', completed: false, value: 0 },
    { day: 'SAT', completed: false, value: 0 }
  ];

  const achievements = statsData?.achievements || [{ icon: 'star', name: 'NEWCOMER', color: '#888' }];
  const recentActivity = statsData?.recentActivity || [];

  return (
    <View style={styles.container}>
      {/* Background Grid Effect */}
      <View style={styles.gridOverlay} />
      
      {/* Scanning Line Effect */}
      <Animated.View 
        style={[
          styles.scanLine, 
          { 
            transform: [{ 
              translateY: scanAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-100, 800]
              }) 
            }] 
          }
        ]} 
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerGlow} />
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
            <Text style={styles.statValue}>{userProfile?.currentStreak || 0}</Text>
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

        {/* Holographic Weekly Progress */}
        <CyberCard variant="bordered" style={styles.progressCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>WEEKLY PROGRESS</Text>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>SYNCED</Text>
            </View>
          </View>
          
          <View style={styles.weeklyGrid}>
            {/* Horizontal Grid Lines */}
            <View style={[styles.gridLine, { bottom: '25%' }]} />
            <View style={[styles.gridLine, { bottom: '50%' }]} />
            <View style={[styles.gridLine, { bottom: '75%' }]} />
            <View style={[styles.gridLine, { bottom: '100%' }]} />

            {weeklyProgress.map((day, index) => (
              <View key={index} style={styles.dayColumn}>
                <View style={styles.barTrack}>
                  {day.value > 0 && (
                    <LinearGradient
                      colors={day.completed 
                        ? [theme.colors.primary, 'rgba(74,144,226,0.1)'] 
                        : ['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.05)']}
                      style={[
                        styles.dayBar,
                        { height: `${day.value}%` },
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                    />
                  )}
                </View>
                <Text style={[styles.dayLabel, day.completed && styles.dayLabelActive]}>{day.day}</Text>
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
          {loading ? (
             <ActivityIndicator size="small" color={theme.colors.primary} style={{ margin: 20 }} />
          ) : recentActivity.length === 0 ? (
             <Text style={[styles.activityTime, { marginLeft: 0 }]}>No recent activity found.</Text>
          ) : (
            recentActivity.map((act, index) => (
              <View key={index}>
                <View style={styles.activityItem}>
                  <MaterialCommunityIcons name="arm-flex" size={20} color={theme.colors.primary} />
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityName}>{act.title}</Text>
                    <Text style={styles.activityTime}>{formatTimeAgo(act.date)}</Text>
                  </View>
                  <Text style={styles.activityXp}>+{act.xp} XP</Text>
                </View>
                {index < recentActivity.length - 1 && <View style={styles.activityDivider} />}
              </View>
            ))
          )}
        </CyberCard>
      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Stats" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000009',
    overflow: 'hidden',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
    backgroundImage: `linear-gradient(rgba(74, 144, 226, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(74, 144, 226, 0.2) 1px, transparent 1px)`,
    backgroundSize: '30px 30px',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(74, 144, 226, 0.5)',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 1,
  },
  headerGlow: {
    position: 'absolute',
    top: -50,
    alignSelf: 'center',
    width: 200,
    height: 100,
    backgroundColor: theme.colors.primary,
    opacity: 0.15,
    borderRadius: 100,
    transform: [{ scaleX: 2 }],
  },
  scrollContent: {
    padding: theme.spacing.xl,
    paddingTop: 50,
    paddingBottom: 110,
    zIndex: 2,
  },
  title: {
    fontFamily: theme.fonts.mono,
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.xs,
    textShadowColor: 'rgba(74, 144, 226, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  subtitle: {
    fontFamily: theme.fonts.mono,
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
    backgroundColor: 'rgba(5, 5, 15, 0.8)',
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  statValue: {
    fontFamily: theme.fonts.mono,
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
    marginTop: theme.spacing.sm,
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowRadius: 4,
  },
  statLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  progressCard: {
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.xl,
    backgroundColor: 'rgba(5, 5, 15, 0.8)',
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: theme.fonts.mono,
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 136, 0.3)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.success,
    marginRight: 6,
    shadowColor: theme.colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  liveText: {
    fontFamily: theme.fonts.mono,
    fontSize: 9,
    color: theme.colors.success,
    letterSpacing: 1,
  },
  weeklyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
    marginTop: theme.spacing.md,
    paddingBottom: 25,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74, 144, 226, 0.4)',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderStyle: 'dashed',
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: '45%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    justifyContent: 'flex-end',
    borderRadius: 2,
    overflow: 'hidden',
  },
  dayBar: {
    width: '100%',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  dayLabel: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textSecondary,
    position: 'absolute',
    bottom: -22,
  },
  dayLabelActive: {
    color: theme.colors.primary,
    fontWeight: 'bold',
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
    backgroundColor: 'rgba(5, 5, 15, 0.8)',
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  achievementIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  achievementName: {
    fontFamily: theme.fonts.mono,
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    letterSpacing: theme.letterSpacing.tight,
  },
  activityCard: {
    padding: theme.spacing.xl,
    backgroundColor: 'rgba(5, 5, 15, 0.8)',
    borderColor: 'rgba(74, 144, 226, 0.3)',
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
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  activityTime: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    color: theme.colors.textSecondary,
  },
  activityXp: {
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.primary,
  },
  activityDivider: {
    height: 1,
    backgroundColor: 'rgba(74, 144, 226, 0.15)',
  },
});