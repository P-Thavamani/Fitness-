import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CornerBrackets from '../components/CornerBrackets';
import CyberButton from '../components/CyberButton';
import ProgressBar from '../components/ProgressBar';
import theme from '../constants/theme';

export default function WorkoutScreen({ route, navigation }) {
  const quest = route?.params?.quest || {
    name: 'PUSH-UPS',
    target: 100,
    icon: 'arm-flex',
  };

  const [reps, setReps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [bpm, setBpm] = useState(0);
  const [calories, setCalories] = useState(0);
  const intervalRef = useRef(null);

  const isTimeBased = quest.name === 'PLANK';
  const targetValue = isTimeBased ? 60 : quest.target; // 60 seconds for plank, else reps
  const currentValue = isTimeBased ? seconds : reps;
  const progress = currentValue / targetValue;

  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
        // Simulate BPM (random 120-140)
        setBpm(Math.floor(Math.random() * 20) + 120);
        // Simulate calories (0.5 cal per 2 seconds)
        if (seconds % 2 === 0) {
          setCalories((c) => c + 0.5);
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, isPaused, seconds]);

  const handleStart = () => {
    setIsActive(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setReps(0);
    setSeconds(0);
    setBpm(0);
    setCalories(0);
  };

  const handleAddRep = () => {
    if (!isTimeBased) {
      setReps((r) => r + 1);
      if (!isActive) {
        setIsActive(true);
      }
    }
  };

  const handleComplete = () => {
    handleReset();
    navigation.navigate('Home');
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isCompleted = currentValue >= targetValue;
  const expGained = Math.floor((currentValue / targetValue) * 450);

  return (
    <View style={styles.container}>
      <CornerBrackets size={30} thickness={2} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.questLabel}>DAILY QUEST: {quest.name}</Text>
        <Text style={styles.questProgress}>{Math.round(progress * 100)}%</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <Text style={styles.progressLabel}>QUEST PROGRESSION</Text>
        <ProgressBar progress={progress} height={8} />
        <Text style={styles.progressText}>
          SET {isTimeBased ? '01' : Math.floor(currentValue / 20) + 1} / 05
        </Text>
      </View>

      {/* Exercise Image Area */}
      <View style={styles.exerciseArea}>
        <View style={styles.imagePlaceholder}>
          <Ionicons
            name={isTimeBased ? 'timer' : 'fitness'}
            size={120}
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.exerciseLabel}>
          <Text style={styles.exerciseName}>
            {quest.name.replace('-', ' ')}
          </Text>
        </View>
      </View>

      {/* Status Badge */}
      {isActive && (
        <View style={styles.statusBadge}>
          <Ionicons name="flash" size={16} color={theme.colors.warning} />
          <Text style={styles.statusText}>ADRENALINE SURGE ACTIVE</Text>
          <Text style={styles.expGain}>+{expGained} EXP GAINED</Text>
        </View>
      )}

      {/* Stats Display */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons name="time" size={20} color={theme.colors.primary} />
          </View>
          <Text style={styles.statLabel}>TIME ELAPSED</Text>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{formatTime(seconds)}</Text>
            <Text style={styles.statUnit}>/{Math.floor(currentValue / 20) + 1}</Text>
          </View>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statIcon}>
            <Ionicons
              name={isTimeBased ? 'timer' : 'pulse'}
              size={20}
              color={theme.colors.primary}
            />
          </View>
          <Text style={styles.statLabel}>
            {isTimeBased ? 'TIME COUNTER' : 'REP COUNTER'}
          </Text>
          <View style={styles.statValueContainer}>
            <Text style={styles.statValue}>{currentValue}</Text>
            <Text style={styles.statUnit}>/{targetValue}</Text>
          </View>
        </View>
      </View>

      {/* Additional Stats */}
      <View style={styles.additionalStats}>
        <View style={styles.additionalStatItem}>
          <Ionicons name="heart" size={16} color={theme.colors.error} />
          <Text style={styles.additionalStatText}>{bpm} BPM</Text>
        </View>
        <View style={styles.additionalStatItem}>
          <Ionicons name="flame" size={16} color={theme.colors.warning} />
          <Text style={styles.additionalStatText}>{calories.toFixed(1)} KCAL</Text>
        </View>
      </View>

      {/* Control Buttons */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={handleReset}>
          <Ionicons name="play-skip-back" size={24} color={theme.colors.textSecondary} />
          <Text style={styles.controlLabel}>PREVIOUS</Text>
        </TouchableOpacity>

        {!isActive ? (
          <TouchableOpacity
            style={[styles.controlButton, styles.primaryControl]}
            onPress={handleStart}
          >
            <Ionicons name="play" size={32} color={theme.colors.primary} />
            <Text style={styles.controlLabelPrimary}>START</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.controlButton, styles.primaryControl]}
            onPress={handlePause}
          >
            <Ionicons
              name={isPaused ? 'play' : 'pause'}
              size={32}
              color={theme.colors.primary}
            />
            <Text style={styles.controlLabelPrimary}>
              {isPaused ? 'RESUME' : 'PAUSE'}
            </Text>
          </TouchableOpacity>
        )}

        {isCompleted ? (
          <TouchableOpacity
            style={[styles.controlButton, styles.completeButton]}
            onPress={handleComplete}
          >
            <Ionicons name="checkmark-circle" size={24} color={theme.colors.success} />
            <Text style={styles.controlLabel}>COMPLETE</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.controlButton}
            onPress={!isTimeBased ? handleAddRep : null}
          >
            <Ionicons name="add-circle" size={24} color={theme.colors.textSecondary} />
            <Text style={styles.controlLabel}>{isTimeBased ? 'SKIP' : 'ADD REP'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  questLabel: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textPrimary,
    letterSpacing: theme.letterSpacing.tight,
  },
  questProgress: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
  progressSection: {
    marginBottom: theme.spacing.xl,
  },
  progressLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    letterSpacing: theme.letterSpacing.wide,
    marginBottom: theme.spacing.sm,
  },
  progressText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
  },
  exerciseArea: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  imagePlaceholder: {
    width: '100%',
    height: 250,
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    position: 'relative',
  },
  exerciseLabel: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  exerciseName: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    letterSpacing: theme.letterSpacing.wide,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderWidth: 1,
    borderColor: theme.colors.warning,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.lg,
  },
  statusText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.warning,
    fontWeight: theme.fontWeights.bold,
    marginLeft: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  expGain: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.primary,
    marginLeft: theme.spacing.md,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  statIcon: {
    marginBottom: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statValue: {
    fontSize: theme.fontSizes.xxxl,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textPrimary,
  },
  statUnit: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  additionalStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.xxxl,
    marginBottom: theme.spacing.xl,
  },
  additionalStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  additionalStatText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.fontWeights.bold,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  controlButton: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  primaryControl: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
  },
  completeButton: {
    borderColor: theme.colors.success,
    backgroundColor: 'rgba(0, 255, 136, 0.1)',
  },
  controlLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.tight,
  },
  controlLabelPrimary: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.fontWeights.bold,
    marginTop: theme.spacing.xs,
    letterSpacing: theme.letterSpacing.wide,
  },
});