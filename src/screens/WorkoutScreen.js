import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';
import { WorkoutService } from '../services/WorkoutService';
import { useUser } from '../contexts/UserContext';

// Map exercise key → which stats to increment on completion
const EXERCISE_STAT_MAP = {
  pushups: { STR: 1 },
  push_up: { STR: 1 },
  pullups: { STR: 1, END: 1 },
  pull_up: { STR: 1, END: 1 },
  situps: { VIT: 1, FOC: 1 },
  sit_up: { VIT: 1, FOC: 1 },
  squats: { STR: 1, AGI: 1 },
  squat: { STR: 1, AGI: 1 },
  lunges: { STR: 1, AGI: 1 },
  plank: { VIT: 1, FOC: 1 },
  burpees: { END: 1, AGI: 1 },
  jumping_jacks: { END: 1, AGI: 1 },
  mountain_climbers: { END: 1, AGI: 1 },
  running: { END: 1, VIT: 1 },
  deadlift: { STR: 1 },
  bench_press: { STR: 1 },
  shoulder_press: { STR: 1 },
  lat_pulldown: { STR: 1, END: 1 },
  tricep_dips: { STR: 1 },
  hip_thrust: { STR: 1, AGI: 1 },
  leg_raises: { VIT: 1, FOC: 1 },
  russian_twist: { FOC: 1, VIT: 1 },
  hammer_curls: { STR: 1 },
  bicep_curls: { STR: 1 },
  lateral_raise: { STR: 1 },
  leg_extension: { STR: 1, AGI: 1 },
  tricep_pushdown: { STR: 1 },
};

export default function WorkoutScreen({ route, navigation }) {
  const { addXp, updateStreak, updateStats, userProfile } = useUser();

  const quest = route?.params?.quest || {
    name: 'PUSH-UPS',
    target: 100,
    current: 0,
    xp: 100,
    sets: 1,
    repsPerSet: 100,
  };

  const isTimeBased = quest.name === 'PLANK' || quest.isTimeBased;
  const [reps, setReps] = useState(quest.current || 0);
  const [elapsed, setElapsed] = useState(quest.current || 0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [bpm, setBpm] = useState(0);
  const intervalRef = useRef(null);

  const repsRef = useRef(quest.current || 0);
  const elapsedRef = useRef(quest.current || 0);
  const navigatingRef = useRef(false);
  const isActiveRef = useRef(false);
  const lastTapRef = useRef(0);
  const THROTTLE_MS = 80;

  const rawTarget = parseInt(quest.target, 10);
  const safeTarget = (isNaN(rawTarget) || rawTarget <= 0) ? (isTimeBased ? 60 : 100) : rawTarget;

  const targetValue = safeTarget;
  const currentValue = isTimeBased ? elapsed : reps;
  const progress = targetValue > 0 ? Math.min(currentValue / targetValue, 1) : 0;
  const isCompleted = currentValue >= targetValue;

  // Calculate final base XP reward allowing immediate bypass of out-of-date database cache constraints
  let baseTargetXp = quest.xp || 450;
  if (quest.id === 'running' || quest.id === 'plank' || quest.isTimeBased) {
    baseTargetXp = Math.max(1, Math.round(targetValue / 20));
  }

  const expGained = Math.floor(progress * baseTargetXp);

  const repsPerSet = quest.repsPerSet || targetValue;
  const totalSets = quest.sets || 1;
  const calculatedSetNum = Math.min(Math.floor(currentValue / repsPerSet) + 1, totalSets);

  const setRemainderValues = currentValue % repsPerSet;
  const currentSetReps = isCompleted ? repsPerSet : setRemainderValues;

  const calories = isTimeBased
    ? parseFloat((elapsed * 0.15).toFixed(1))
    : parseFloat((reps * 0.5).toFixed(1));

  useEffect(() => {
    repsRef.current = reps;
    elapsedRef.current = elapsed;
  }, [reps, elapsed]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (!navigatingRef.current && quest.workoutId && quest.dbKey) {
        const finalValue = isTimeBased ? elapsedRef.current : repsRef.current;
        const finalCompleted = finalValue >= targetValue;
        WorkoutService.updateWorkoutExercise(quest.workoutId, quest.dbKey, finalValue, finalCompleted)
          .catch(err => console.error('Failed to background save workout progress:', err));
      }
    };
  }, []);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => prev + 1);
        if (isTimeBased) {
          setBpm(Math.floor(Math.random() * 20) + 130);
        } else {
          setBpm(prev => Math.max(80, prev - 2));
        }
      }, 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, isPaused, isTimeBased]);

  const handleStart = () => {
    isActiveRef.current = true;
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(prev => !prev);
    if (quest.workoutId && quest.dbKey) {
      const currentVal = isTimeBased ? elapsedRef.current : repsRef.current;
      WorkoutService.updateWorkoutExercise(quest.workoutId, quest.dbKey, currentVal, currentVal >= targetValue)
        .catch(e => console.error('Pause sync failed:', e));
    }
  };

  const handleAddRep = () => {
    if (isTimeBased) return;
    const now = Date.now();
    if (now - lastTapRef.current < THROTTLE_MS) return;
    lastTapRef.current = now;

    const nextReps = repsRef.current + 1;
    if (nextReps > targetValue) return;

    setReps(nextReps);
    setBpm(Math.floor(Math.random() * 20) + 140);

    if (!isActiveRef.current) {
      isActiveRef.current = true;
      setIsActive(true);
    }
  };

  const handleComplete = async () => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // 1. Save final progress to Firestore
    if (quest.workoutId && quest.dbKey) {
      await WorkoutService.updateWorkoutExercise(quest.workoutId, quest.dbKey, currentValue, false);
    }

    // 2. Award XP
    if (isCompleted && expGained > 0) {
      const xpResult = await addXp(expGained);
      if (xpResult?.leveledUp) {
        Alert.alert(
          '⚡ LEVEL UP!',
          `Congratulations! You reached Level ${xpResult.newLevel}!\n+2 Stat Points awarded.`,
          [{ text: 'CONTINUE', style: 'default' }]
        );
      }
    }

    // 3. Update streak
    if (isCompleted) {
      await updateStreak(true);
    }

    // 4. Auto-increment the relevant RPG stat based on exercise type
    if (isCompleted && userProfile) {
      const exerciseKey = (quest.dbKey || quest.name || '')
        .toLowerCase()
        .replace(/-/g, '_')
        .replace(/ /g, '_');
      const statGains = EXERCISE_STAT_MAP[exerciseKey];
      if (statGains) {
        const currentStats = userProfile.stats || {};
        const updatedStats = {};
        for (const [stat, gain] of Object.entries(statGains)) {
          updatedStats[stat] = (currentStats[stat] || 10) + gain;
        }
        await updateStats(updatedStats);
      }
    }

    navigation.navigate('Quests');
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.cornerTL} />
      <View style={styles.cornerTR} />
      <View style={styles.cornerBL} />
      <View style={styles.cornerBR} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.questLabel} numberOfLines={1}>
          DAILY QUEST: {quest.name}
        </Text>
        <Text style={styles.stamina}>⚡ {Math.round(progress * 100)}%</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>QUEST PROGRESSION</Text>
        <Text style={styles.setLabel}>
          SET {String(calculatedSetNum).padStart(2, '0')} / {String(totalSets).padStart(2, '0')}
        </Text>
      </View>
      <ProgressBar progress={progress} height={6} style={styles.mainBar} />

      {/* Status badge */}
      {isActive && (
        <View style={styles.statusRow}>
          <View style={styles.statusBadge}>
            <MaterialIcons name="bolt" size={12} color={theme.colors.warning} />
            <Text style={styles.statusText}>ADRENALINE SURGE ACTIVE</Text>
          </View>
          <View style={styles.expBadge}>
            <Text style={styles.expText}>+{expGained} EXP GAINED</Text>
          </View>
        </View>
      )}

      {/* ── CENTER FRAME: Set Counter (replaced dumbbell icon) ── */}
      <View style={styles.exerciseFrame}>
        <View style={styles.exerciseContent}>
          {isCompleted ? (
            <>
              <MaterialIcons name="check-circle" size={60} color={theme.colors.success} />
              <Text style={styles.completedLabel}>COMPLETE!</Text>
            </>
          ) : (
            <>
              <View style={styles.setDisplay}>
                <Text style={styles.setDisplaySub}>SET</Text>
                <Text style={styles.setDisplayNum}>{calculatedSetNum}</Text>
                <View style={styles.setDividerLine} />
                <Text style={styles.setDisplayTotal}>{totalSets}</Text>
              </View>
              <Text style={styles.setRepCount}>
                {isTimeBased
                  ? `${currentSetReps}s / ${repsPerSet}s`
                  : `${currentSetReps} / ${repsPerSet} reps`}
              </Text>
            </>
          )}
        </View>
        <View style={styles.exerciseLabel}>
          <Text style={styles.exerciseName}>
            STANDARD {quest.name.replace(/-/g, ' ')}
          </Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <MaterialIcons name="timer" size={16} color={theme.colors.primary} />
          <Text style={styles.statBoxLabel}>TIME ELAPSED</Text>
          <View style={styles.statValueRow}>
            <Text style={styles.statMain}>{formatTime(elapsed)}</Text>
          </View>
        </View>

        <View style={styles.statBox}>
          <MaterialIcons
            name={isTimeBased ? 'timer' : 'repeat'}
            size={16}
            color={theme.colors.primary}
          />
          <Text style={styles.statBoxLabel}>
            {isTimeBased ? 'CURRENT SECONDS' : 'CURRENT REPS'}
          </Text>
          <View style={styles.statValueRow}>
            <Text style={styles.statMain}>{currentSetReps}</Text>
            <Text style={styles.statUnit}> / {repsPerSet}</Text>
          </View>
        </View>
      </View>

      {/* BPM / KCAL */}
      <View style={styles.miniStats}>
        <View style={styles.miniItem}>
          <MaterialIcons name="favorite" size={14} color={theme.colors.danger} />
          <Text style={styles.miniText}>{bpm} BPM</Text>
        </View>
        <View style={styles.miniItem}>
          <MaterialIcons name="local-fire-department" size={14} color={theme.colors.warning} />
          <Text style={styles.miniText}>{calories.toFixed(1)} KCAL</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.ctrlBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="skip-previous" size={22} color={theme.colors.textSecondary} />
          <Text style={styles.ctrlLabel}>PREVIOUS</Text>
        </TouchableOpacity>

        {!isActive ? (
          <TouchableOpacity style={[styles.ctrlBtn, styles.ctrlPrimary]} onPress={handleStart}>
            <MaterialIcons name="play-arrow" size={30} color={theme.colors.primary} />
            <Text style={styles.ctrlLabelPrimary}>START</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.ctrlBtn, styles.ctrlPrimary]} onPress={handlePause}>
            <MaterialIcons
              name={isPaused ? 'play-arrow' : 'pause'}
              size={30}
              color={theme.colors.primary}
            />
            <Text style={styles.ctrlLabelPrimary}>
              {isPaused ? 'RESUME SESSION' : 'PAUSE SESSION'}
            </Text>
          </TouchableOpacity>
        )}

        {isCompleted ? (
          <TouchableOpacity style={[styles.ctrlBtn, styles.ctrlDone]} onPress={handleComplete}>
            <MaterialIcons name="check-circle" size={22} color={theme.colors.success} />
            <Text style={[styles.ctrlLabel, { color: theme.colors.success }]}>FINISH SET</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.ctrlBtn}
            onPress={handleAddRep}
            disabled={isTimeBased}
          >
            <MaterialIcons
              name="add-circle-outline"
              size={22}
              color={isTimeBased ? theme.colors.textTertiary : theme.colors.textSecondary}
            />
            <Text style={[styles.ctrlLabel, isTimeBased && { color: theme.colors.textTertiary }]}>
              {isTimeBased ? 'TIMER' : 'ADD REP'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.footer}>SYSTEM INTERFACE v2.4</Text>
    </View>
  );
}

const CORNER_SIZE = 20;
const CORNER_THICKNESS = 2;
const CORNER_COLOR = 'rgba(74,144,226,0.6)';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000009',
    padding: 20,
    paddingTop: 50,
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute', top: 12, left: 12,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderColor: CORNER_COLOR,
  },
  cornerTR: {
    position: 'absolute', top: 12, right: 12,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderTopWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderColor: CORNER_COLOR,
  },
  cornerBL: {
    position: 'absolute', bottom: 12, left: 12,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS, borderLeftWidth: CORNER_THICKNESS,
    borderColor: CORNER_COLOR,
  },
  cornerBR: {
    position: 'absolute', bottom: 12, right: 12,
    width: CORNER_SIZE, height: CORNER_SIZE,
    borderBottomWidth: CORNER_THICKNESS, borderRightWidth: CORNER_THICKNESS,
    borderColor: CORNER_COLOR,
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  questLabel: {
    fontFamily: theme.fonts.mono, fontSize: 11,
    color: theme.colors.textPrimary, letterSpacing: 1, flex: 1,
  },
  stamina: {
    fontSize: 18, fontWeight: 'bold', color: theme.colors.primary, marginLeft: 8,
  },
  progressRow: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6,
  },
  progressLabel: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.textSecondary, letterSpacing: 2,
  },
  setLabel: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.primary, letterSpacing: 1,
  },
  mainBar: { marginBottom: 10 },
  statusRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 10, flexWrap: 'wrap', gap: 8,
  },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,152,0,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,152,0,0.4)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 2,
  },
  statusText: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.warning, letterSpacing: 1, marginLeft: 4,
  },
  expBadge: {
    backgroundColor: 'rgba(74,144,226,0.1)',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.3)',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 2,
  },
  expText: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.primary, letterSpacing: 1,
  },
  exerciseFrame: {
    flex: 1, borderWidth: 2, borderColor: 'rgba(74,144,226,0.4)',
    borderRadius: 4, overflow: 'hidden', marginBottom: 12,
    backgroundColor: 'rgba(74,144,226,0.03)',
  },
  exerciseContent: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
  },
  // ── Set Counter Display (replaces dumbbell icon) ──
  setDisplay: {
    alignItems: 'center', justifyContent: 'center',
  },
  setDisplaySub: {
    fontFamily: theme.fonts.mono, fontSize: 11,
    color: theme.colors.textSecondary, letterSpacing: 4,
    marginBottom: 4,
  },
  setDisplayNum: {
    fontFamily: theme.fonts.mono, fontSize: 90,
    fontWeight: 'bold', color: theme.colors.primary,
    lineHeight: 96,
    textShadowColor: 'rgba(74,144,226,0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  setDividerLine: {
    width: 60, height: 2,
    backgroundColor: theme.colors.primary,
    opacity: 0.5, marginVertical: 6,
  },
  setDisplayTotal: {
    fontFamily: theme.fonts.mono, fontSize: 40,
    fontWeight: 'bold', color: theme.colors.textSecondary,
  },
  setRepCount: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textSecondary, marginTop: 8, letterSpacing: 1,
  },
  completedLabel: {
    fontFamily: theme.fonts.mono, fontSize: 18,
    color: theme.colors.success, letterSpacing: 4,
    fontWeight: 'bold', marginTop: 8,
  },
  exerciseLabel: {
    backgroundColor: '#050510',
    borderTopWidth: 1, borderTopColor: 'rgba(74,144,226,0.4)',
    padding: 10, alignItems: 'center',
  },
  exerciseName: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.primary, letterSpacing: 3, fontWeight: 'bold',
  },
  statsGrid: { flexDirection: 'row', marginBottom: 10 },
  statBox: {
    flex: 1, backgroundColor: '#05050F',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.2)',
    borderRadius: 4, padding: 10, alignItems: 'center',
    marginRight: 8,
  },
  statBoxLabel: {
    fontFamily: theme.fonts.mono, fontSize: 8,
    color: theme.colors.textSecondary, letterSpacing: 1, marginTop: 4, textAlign: 'center',
  },
  statValueRow: {
    flexDirection: 'row', alignItems: 'baseline', marginTop: 4,
  },
  statMain: {
    fontFamily: theme.fonts.mono, fontSize: 28,
    fontWeight: 'bold', color: theme.colors.textPrimary,
  },
  statUnit: {
    fontFamily: theme.fonts.mono, fontSize: 13,
    color: theme.colors.textSecondary,
  },
  miniStats: {
    flexDirection: 'row', justifyContent: 'center',
    marginBottom: 12,
  },
  miniItem: { flexDirection: 'row', alignItems: 'center', marginRight: 24 },
  miniText: {
    fontFamily: theme.fonts.mono, fontSize: 12,
    color: theme.colors.textSecondary,
  },
  controls: { flexDirection: 'row', marginBottom: 8 },
  ctrlBtn: {
    flex: 1, backgroundColor: '#05050F',
    borderWidth: 1, borderColor: 'rgba(74,144,226,0.2)',
    borderRadius: 4, paddingVertical: 12,
    alignItems: 'center', justifyContent: 'center', minHeight: 68,
  },
  ctrlPrimary: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(74,144,226,0.1)',
  },
  ctrlDone: {
    borderColor: theme.colors.success,
    backgroundColor: 'rgba(0,255,136,0.08)',
  },
  ctrlLabel: {
    fontFamily: theme.fonts.mono, fontSize: 8,
    color: theme.colors.textSecondary, marginTop: 4, letterSpacing: 1,
  },
  ctrlLabelPrimary: {
    fontFamily: theme.fonts.mono, fontSize: 8,
    color: theme.colors.primary, marginTop: 4, letterSpacing: 1, fontWeight: 'bold',
  },
  footer: {
    fontFamily: theme.fonts.mono, fontSize: 9,
    color: theme.colors.textTertiary, textAlign: 'center', letterSpacing: 1,
  },
});