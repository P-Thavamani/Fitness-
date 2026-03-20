import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUser } from '../contexts/UserContext';
import { WorkoutService } from '../services/WorkoutService';
import BottomNavigation from '../components/BottomNavigation';
import ProgressBar from '../components/ProgressBar';
import CornerBrackets from '../components/CornerBrackets';
import { getExerciseMedia } from '../constants/exerciseMedia';
import theme from '../constants/theme';

export default function QuestScreen({ navigation }) {
  const { userProfile, updateStreak } = useUser();
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  const loadQuest = useCallback(async () => {
    if (!userProfile) return;
    try {
      setLoading(true);
      let todaysWorkout = await WorkoutService.getTodaysWorkout(userProfile.uid);


      if (!todaysWorkout) {
        todaysWorkout = await WorkoutService.generateDailyWorkout(userProfile);
      }

      // Redirect to PenaltyScreen if today's workout is a penalty
      if (todaysWorkout?.category === 'penalty') {
        // Strip out non-serializable objects (like Date) to satisfy React Navigation
        const serializableWorkout = {
          ...todaysWorkout,
          createdAt: todaysWorkout.createdAt ? todaysWorkout.createdAt.toISOString() : null,
          scheduledFor: todaysWorkout.scheduledFor ? todaysWorkout.scheduledFor.toISOString() : null,
          completedAt: todaysWorkout.completedAt ? todaysWorkout.completedAt.toISOString() : null,
        };
        navigation.replace('Penalty', { workout: serializableWorkout });
        return;
      }

      setWorkout(todaysWorkout);
    } catch (error) {
      console.error('Error loading daily quest:', error);
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useFocusEffect(
    useCallback(() => {
      loadQuest();
    }, [loadQuest])
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0); // Midnight tonight

      const diffMs = tomorrow - now;
      if (diffMs <= 0) {
        // Midnight hit - refresh quest and possibly trigger penalty logic
        loadQuest();
      } else {
        const h = Math.floor(diffMs / (1000 * 60 * 60));
        const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diffMs % (1000 * 60)) / 1000);
        setTimeLeft({ h, m, s });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (n) => String(Math.floor(n)).padStart(2, '0');

  const questObjectives = workout?.exercises || [];

  // Calculate overall progress based on completedReps
  const calculateOverallProgress = () => {
    if (!questObjectives.length) return 0;

    let totalTarget = 0;
    let totalCompleted = 0;

    for (const ex of questObjectives) {
      totalTarget += ex.targetValue;
      totalCompleted += workout?.completedReps?.[ex.name] || 0;
    }

    return totalTarget > 0 ? Math.min(1, totalCompleted / totalTarget) : 0;
  };

  const overallProgress = calculateOverallProgress();

  // Get icon for exercise type
  const getExerciseIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('push')) return 'fitness-center';
    if (n.includes('sit') || n.includes('plank')) return 'self-improvement';
    if (n.includes('squat') || n.includes('lunge')) return 'directions-walk';
    if (n.includes('run') || n.includes('burpee') || n.includes('jump') || n.includes('climb')) return 'directions-run';
    return 'fitness-center';
  };

  const gender = userProfile?.gender?.toLowerCase() === 'female' ? 'female' : 'male';

  return (
    <View style={styles.container}>
      <CornerBrackets size={30} thickness={2} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* System Notification header */}
        <View style={styles.notifBanner}>
          <MaterialIcons name="notifications" size={14} color={theme.colors.primary} />
          <Text style={styles.notifText}>System Notification</Text>
        </View>

        {/* Title */}
        <Text style={styles.questTitle}>{workout ? workout.title.toUpperCase() : 'DAILY QUEST: PREPARATIONS TO BECOME STRONG'}</Text>

        {/* Countdown Timer */}
        <View style={styles.timerCard}>
          <Text style={styles.timerLabel}>TIME REMAINING TO DAILY RESET</Text>
          <View style={styles.timerRow}>
            <View style={styles.timerUnit}>
              <Text style={styles.timerValue}>{pad(timeLeft.h)}</Text>
              <Text style={styles.timerSub}>Hours</Text>
            </View>
            <Text style={styles.timerColon}>:</Text>
            <View style={styles.timerUnit}>
              <Text style={styles.timerValue}>{pad(timeLeft.m)}</Text>
              <Text style={styles.timerSub}>Min</Text>
            </View>
            <Text style={styles.timerColon}>:</Text>
            <View style={styles.timerUnit}>
              <Text style={styles.timerValue}>{pad(timeLeft.s)}</Text>
              <Text style={styles.timerSub}>Sec</Text>
            </View>
          </View>
          <ProgressBar progress={overallProgress} height={4} style={styles.overallBar} />
          <Text style={styles.overallText}>{Math.round(overallProgress * 100)}% COMPLETE</Text>
        </View>

        {/* Warning footer */}
        <View style={styles.warningBanner}>
          <MaterialIcons name="warning" size={16} color={theme.colors.danger} />
          <Text style={styles.warningText}>
            Warning: Failure to complete the daily quest will result in a penalty.
          </Text>
        </View>

        {/* Quest Objectives */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quest Objectives</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : questObjectives.length === 0 ? (
          <Text style={[styles.sectionTitle, { textAlign: 'center', marginTop: 40 }]}>NO QUEST GENERATED</Text>
        ) : (
          questObjectives.map((obj, index) => {
            const currentReps = workout?.completedReps?.[obj.name] || 0;
            const isCompleted = currentReps >= obj.targetValue;
            const iconName = getExerciseIcon(obj.name);
            const media = getExerciseMedia(obj.name, gender);

            return (
              <TouchableOpacity
                key={index}
                style={[styles.objectiveCard, isCompleted && styles.objectiveCardDone]}
                onPress={() => navigation.navigate('QuestDetail', {
                  quest: {
                    name: obj.name.toUpperCase(),
                    dbKey: obj.name,
                    current: currentReps,
                    target: obj.targetValue,
                    sets: obj.sets || 1,
                    repsPerSet: obj.repsPerSet || obj.targetValue,
                    icon: iconName,
                    xp: obj.xpReward,
                    completed: isCompleted,
                    workoutId: workout.id,
                    isTimeBased: obj.type === 'time'
                  }
                })}
                activeOpacity={0.7}
              >
                <View style={styles.objLeft}>
                  {media?.image ? (
                    <Image
                      source={media.image}
                      style={[styles.objThumb, isCompleted && styles.objThumbDone]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.objIconBg, isCompleted && styles.objIconBgDone]}>
                      <MaterialIcons
                        name={iconName}
                        size={22}
                        color={isCompleted ? theme.colors.success : theme.colors.primary}
                      />
                    </View>
                  )}
                  <View style={styles.objInfo}>
                    <Text style={styles.objName}>{obj.name.replace(/_/g, ' ').toUpperCase()}</Text>
                    <Text style={styles.objProgress}>
                      {currentReps} / {obj.targetValue}{obj.type === 'time' ? ' sec' : ' reps'}
                    </Text>
                  </View>
                </View>
                <View style={styles.objRight}>
                  <Text style={styles.objXp}>+{obj.xpReward} XP</Text>
                  {isCompleted
                    ? <MaterialIcons name="check-circle" size={20} color={theme.colors.success} />
                    : <MaterialIcons name="chevron-right" size={20} color={theme.colors.textSecondary} />
                  }
                </View>
              </TouchableOpacity>
            );
          })
        )}


      </ScrollView>

      <BottomNavigation navigation={navigation} activeScreen="Quests" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000009' },
  scrollContent: { padding: 20, paddingTop: 50, paddingBottom: 100 },
  notifBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(74,144,226,0.08)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.3)',
    padding: 8, borderRadius: 4, marginBottom: 16,
  },
  notifText: {
    fontFamily: theme.fonts.mono, fontSize: 14,
    color: theme.colors.primary, letterSpacing: 2, marginLeft: 6,
  },
  questTitle: {
    fontSize: 22, fontWeight: 'bold',
    color: theme.colors.textPrimary,
    lineHeight: 28, marginBottom: 20, letterSpacing: 0.5,
  },
  timerCard: {
    backgroundColor: '#05050F',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4, padding: 20, marginBottom: 24,
    alignItems: 'center',
  },
  timerLabel: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textSecondary, letterSpacing: 3, marginBottom: 12,
  },
  timerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  timerUnit: { alignItems: 'center', minWidth: 60 },
  timerValue: {
    fontSize: 52, fontWeight: 'bold',
    color: theme.colors.primary, letterSpacing: 2,
    fontFamily: theme.fonts.mono,
  },
  timerSub: {
    fontFamily: theme.fonts.mono, fontSize: 14,
    color: theme.colors.textSecondary, marginTop: 4,
  },
  timerColon: {
    fontSize: 40, fontWeight: 'bold',
    color: theme.colors.primary, marginBottom: 16,
    paddingHorizontal: 4,
  },
  overallBar: { width: '90%', marginBottom: 8 },
  overallText: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textSecondary, letterSpacing: 2,
  },
  sectionHeader: {
    borderBottomWidth: 1, borderBottomColor: 'rgba(74,144,226,0.2)',
    paddingBottom: 8, marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: theme.fonts.mono, fontSize: 16,
    color: theme.colors.primary, letterSpacing: 2,
  },
  objectiveCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#05050F',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.25)',
    borderRadius: 4, padding: 14, marginBottom: 8,
    justifyContent: 'space-between',
  },
  objectiveCardDone: {
    borderColor: 'rgba(0,255,136,0.3)',
    backgroundColor: 'rgba(0,255,136,0.03)',
  },
  objLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  objThumb: {
    width: 48, height: 48, borderRadius: 6, marginRight: 12,
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.35)',
    backgroundColor: '#05050F',
  },
  objThumbDone: {
    borderColor: 'rgba(0,255,136,0.4)',
  },
  objIconBg: {
    width: 40, height: 40, borderRadius: 4,
    backgroundColor: 'rgba(74,144,226,0.1)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.3)',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  objIconBgDone: {
    backgroundColor: 'rgba(0,255,136,0.1)',
    borderColor: 'rgba(0,255,136,0.3)',
  },
  objInfo: {},
  objName: {
    fontSize: 15, fontWeight: 'bold', letterSpacing: 0.879,
    color: theme.colors.textPrimary, marginBottom: 2,
  },
  objProgress: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textSecondary,
  },
  objRight: { alignItems: 'flex-end' },
  objXp: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.primary, marginBottom: 4,
  },
  warningBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,23,68,0.08)',
    borderWidth: 2, borderColor: 'rgba(255,23,68,0.3)',
    borderRadius: 4, padding: 12, marginBottom: 10,
  },
  warningText: {
    fontFamily: theme.fonts.mono, fontSize: 12,
    color: theme.colors.danger, flex: 1, marginLeft: 8, lineHeight: 16,
  },
});