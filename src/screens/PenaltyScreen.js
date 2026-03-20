import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import CornerBrackets from '../components/CornerBrackets';
import theme from '../constants/theme';
import { useUser } from '../contexts/UserContext';
import { WorkoutService } from '../services/WorkoutService';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function PenaltyScreen({ route, navigation }) {
  const { userProfile } = useUser();
  const workout = route?.params?.workout || null;
  const rawExercises = workout?.exercises || [];

  // Instantly map DB progress directly to the exercise array during render
  const exercises = rawExercises.map(ex => ({
    ...ex,
    completed: (workout?.completedReps?.[ex.name] || 0) >= ex.targetValue
  }));

  useEffect(() => {
    // Aggressively hunt and destroy the legacy 7-workout penalty system
    if (rawExercises.length > 3 && workout?.id) {
       deleteDoc(doc(db, 'workouts', workout.id)).then(() => {
           // Wait a fractional second for Firestore to sync before replacing
           setTimeout(() => navigation.replace('Quests'), 500);
       }).catch(e => {
           console.error(e);
           navigation.replace('Quests');
       });
    }
  }, [workout?.id, rawExercises.length]);

  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // Penalty window closes at midnight
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diffMs = midnight - now;
      if (diffMs <= 0) {
        setTimeLeft({ h: 0, m: 0, s: 0 });
        clearInterval(timer);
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

  const completedCount = exercises.filter(ex => ex.completed).length;
  // If we don't have exercises, that means it's an error state, treat as done.
  const allDone = exercises.length === 0 || completedCount === exercises.length;

  const handleStartExercise = (exercise) => {
    navigation.navigate('QuestDetail', {
      quest: {
        id: exercise.name,
        dbKey: exercise.name,
        workoutId: workout?.id,
        name: exercise.name?.toUpperCase(),
        description: exercise.description || 'Complete the penalty exercise.',
        target: exercise.targetValue,
        current: workout?.completedReps?.[exercise.name] || 0,
        xp: exercise.xpReward || 200,
        sets: exercise.sets || 3,
        repsPerSet: exercise.repsPerSet || exercise.targetValue,
        completed: exercise.completed,
        isTimeBased: exercise.isTimeBased,
        isPenalty: true,
      },
      isPenalty: true,
    });
  };

  const handleReturnToQuests = async () => {
    try {
      if (userProfile?.uid && workout?.id) {
        await WorkoutService.clearPenalty(userProfile.uid);
      }
    } catch (e) {
      console.error('Failed to clear penalty:', e);
    } finally {
      navigation.replace('Quests');
    }
  };

  if (rawExercises.length > 3) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.danger, fontFamily: theme.fonts.mono, fontSize: 14 }}>
          SYSTEM OVERRIDE DETECTED.
        </Text>
        <Text style={{ color: '#fff', textAlign: 'center', padding: 20 }}>
          Purging legacy 7-workout penalty parameters. Normalizing to 3-workout constraint. Please wait...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CornerBrackets size={30} thickness={2} color="rgba(255,0,60,0.7)" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>PENALTY ZONE</Text>
          <Text style={styles.headerSub}>SYSTEM ENFORCEMENT ACTIVE</Text>
        </View>
        <View style={styles.alertBadge}>
          <MaterialIcons name="warning" size={14} color={theme.colors.danger} />
          <Text style={styles.alertText}>OVERRIDE</Text>
        </View>
      </View>

      {/* ── Timer ── */}
      <View style={styles.timerCard}>
        <Text style={styles.timerLabel}>⚠ TIME REMAINING TO COMPLETE</Text>
        <Text style={styles.timerDisplay}>
          {pad(timeLeft.h)}:{pad(timeLeft.m)}:{pad(timeLeft.s)}
        </Text>
        <Text style={styles.timerSub}>
          Failure to complete will escalate penalty to next cycle.
        </Text>
      </View>

      {/* ── Warning Banner ── */}
      <View style={styles.warningBanner}>
        <MaterialIcons name="report" size={16} color={theme.colors.danger} />
        <Text style={styles.warningText}>
          You missed yesterday's workout. {exercises.length} penalty{' '}
          exercise{exercises.length !== 1 ? 's' : ''} must be completed.
        </Text>
      </View>

      {/* ── Exercises ── */}
      <ScrollView style={styles.listContainer} contentContainerStyle={styles.listContent}>
        <Text style={styles.sectionLabel}>UNFINISHED TASKS</Text>

        {exercises.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="check-circle" size={40} color={theme.colors.success} />
            <Text style={styles.emptyText}>All penalties cleared!</Text>
          </View>
        ) : (
          exercises.map((exercise, idx) => (
            <TouchableOpacity
              key={idx}
              style={[
                styles.exerciseRow,
                exercise.completed && styles.exerciseRowDone,
              ]}
              onPress={() => !exercise.completed && handleStartExercise(exercise)}
              disabled={exercise.completed}
            >
              <View style={styles.exerciseIcon}>
                <MaterialIcons
                  name={exercise.completed ? 'check-circle' : 'fitness-center'}
                  size={22}
                  color={exercise.completed ? theme.colors.success : theme.colors.danger}
                />
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={[
                  styles.exerciseName,
                  exercise.completed && styles.exerciseNameDone,
                ]}>
                  {exercise.name?.toUpperCase().replace(/_/g, ' ')}
                </Text>
                <Text style={styles.exerciseMeta}>
                  {exercise.sets || 3} SETS × {exercise.repsPerSet || exercise.targetValue}{' '}
                  {exercise.isTimeBased ? 'SEC' : 'REPS'}
                  {'  '}|{'  '}+{exercise.xpReward || 200} EXP
                </Text>
              </View>
              {!exercise.completed && (
                <MaterialIcons name="chevron-right" size={20} color={theme.colors.danger} />
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* ── Action Button ── */}
      {allDone ? (
        <TouchableOpacity style={styles.clearBtn} onPress={handleReturnToQuests}>
          <MaterialIcons name="check-circle" size={20} color={theme.colors.success} />
          <Text style={styles.clearBtnText}>PENALTIES CLEARED — RETURN TO QUESTS</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.enterBtn}
          onPress={() => exercises.find(ex => !ex.completed) && handleStartExercise(exercises.find(ex => !ex.completed))}
        >
          <MaterialIcons name="warning" size={20} color="#000" />
          <Text style={styles.enterBtnText}>ENTER PENALTY ZONE</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0003',
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,0,60,0.3)',
  },
  headerTitle: {
    fontFamily: theme.fonts.mono, fontSize: 18,
    color: theme.colors.danger, letterSpacing: 4, fontWeight: 'bold',
  },
  headerSub: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: 'rgba(255,80,80,0.7)', letterSpacing: 2, marginTop: 2,
  },
  alertBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,0,60,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,0,60,0.5)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 2,
  },
  alertText: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.danger, letterSpacing: 2, marginLeft: 6,
  },
  timerCard: {
    margin: 16, padding: 16,
    backgroundColor: 'rgba(255,0,60,0.07)',
    borderWidth: 1, borderColor: 'rgba(255,0,60,0.4)',
    borderRadius: 4, alignItems: 'center',
  },
  timerLabel: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: 'rgba(255,80,80,0.7)', letterSpacing: 2, marginBottom: 8,
  },
  timerDisplay: {
    fontFamily: theme.fonts.mono, fontSize: 42,
    fontWeight: 'bold', color: theme.colors.danger,
    textShadowColor: 'rgba(255,0,60,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  timerSub: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: 'rgba(255,80,80,0.6)', marginTop: 8, textAlign: 'center',
  },
  warningBanner: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 4, padding: 10,
    backgroundColor: 'rgba(255,0,60,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,0,60,0.2)', borderRadius: 4,
  },
  warningText: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: 'rgba(255,130,130,0.9)', marginLeft: 8, flex: 1, lineHeight: 16,
  },
  listContainer: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 4 },
  sectionLabel: {
    fontFamily: theme.fonts.mono, fontSize: 10,
    color: theme.colors.danger, letterSpacing: 3, marginBottom: 10,
  },
  exerciseRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,0,60,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,0,60,0.3)',
    borderRadius: 4, padding: 14, marginBottom: 8,
  },
  exerciseRowDone: {
    backgroundColor: 'rgba(0,255,136,0.04)',
    borderColor: 'rgba(0,255,136,0.25)',
  },
  exerciseIcon: { marginRight: 12 },
  exerciseInfo: { flex: 1 },
  exerciseName: {
    fontFamily: theme.fonts.mono, fontSize: 12,
    color: 'rgba(255,150,150,0.95)', fontWeight: 'bold', marginBottom: 4,
  },
  exerciseNameDone: { color: theme.colors.success },
  exerciseMeta: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: 'rgba(255,100,100,0.6)', letterSpacing: 1,
  },
  emptyState: { alignItems: 'center', padding: 24 },
  emptyText: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.success, marginTop: 8,
  },
  enterBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    margin: 16, padding: 16,
    backgroundColor: theme.colors.danger,
    borderRadius: 4,
  },
  enterBtnText: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: '#000', fontWeight: 'bold', letterSpacing: 2, marginLeft: 8,
  },
  clearBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    margin: 16, padding: 16,
    backgroundColor: 'rgba(0,255,136,0.1)',
    borderWidth: 1, borderColor: theme.colors.success,
    borderRadius: 4,
  },
  clearBtnText: {
    fontFamily: theme.fonts.mono, fontSize: 11,
    color: theme.colors.success, fontWeight: 'bold', letterSpacing: 1, marginLeft: 8,
  },
});
