import { AppConstants } from '../constants/AppConstants';
import { Exercise, WorkoutModel } from '../models/WorkoutModel';
import { collection, addDoc, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../config/firebase';

export class WorkoutService {
    /**
     * Generate a daily workout based on user profile
     */
    static async generateDailyWorkout(userProfile) {
        const exercises = this._selectExercisesForGoal(
            userProfile.fitnessGoal,
            userProfile.level,
            userProfile.bmiCategory,
            userProfile.activityLevel
        );

        const scaledExercises = exercises.map(exercise => {
            const scaledReps = this._scaleRepsForLevel(
                exercise.targetValue,
                userProfile.level,
                userProfile.activityLevel
            );

            return new Exercise({
                ...exercise,
                targetValue: scaledReps,
                xpReward: this._calculateExerciseXp(exercise.name, scaledReps, userProfile.level)
            });
        });

        const totalXp = WorkoutModel.calculateTotalXp(scaledExercises);
        const duration = WorkoutModel.calculateDuration(scaledExercises);
        const difficulty = this._calculateWorkoutDifficulty(userProfile.level);

        const workout = new WorkoutModel({
            id: null, // Will be set when saved to Firestore
            userId: userProfile.uid,
            title: this._generateWorkoutTitle(userProfile.fitnessGoal, userProfile.level),
            description: this._generateWorkoutDescription(userProfile.fitnessGoal, userProfile.level),
            exercises: scaledExercises,
            totalXpReward: totalXp,
            estimatedDuration: duration,
            difficulty,
            category: this._getCategoryForGoal(userProfile.fitnessGoal),
            scheduledFor: new Date(),
        });

        // Save to Firestore
        const docRef = await addDoc(collection(db, 'workouts'), workout.toFirestore());
        workout.id = docRef.id;

        return workout;
    }

    /**
     * Get today's workout for user
     */
    static async getTodaysWorkout(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const q = query(
            collection(db, 'workouts'),
            where('userId', '==', userId),
            where('scheduledFor', '>=', today),
            where('scheduledFor', '<', tomorrow),
            limit(1)
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            return WorkoutModel.fromFirestore(querySnapshot.docs[0]);
        }

        return null;
    }

    /**
     * Generate weekly workout schedule
     */
    static generateWeeklySchedule(userProfile) {
        const schedule = [];
        const restDays = this._getRestDaysForLevel(userProfile.level);

        for (let day = 0; day < 7; day++) {
            if (restDays.includes(day)) {
                schedule.push({ day, type: 'rest', description: 'RECOVERY DAY' });
            } else {
                const workoutType = this._getWorkoutTypeForDay(day, userProfile.fitnessGoal);
                schedule.push({ day, type: workoutType, description: `${workoutType.toUpperCase()} TRAINING` });
            }
        }

        return schedule;
    }

    /**
     * Generate penalty workout for missed days
     */
    static generatePenaltyWorkout(userId) {
        const penaltyExercises = AppConstants.PENALTY_EXERCISES.map(exerciseName => {
            return new Exercise({
                name: exerciseName,
                type: 'reps',
                targetValue: 50, // Fixed penalty amount
                xpReward: 0, // No XP for penalty workouts
                difficulty: 'medium',
                description: 'PENALTY EXERCISE - COMPLETE TO RESUME NORMAL TRAINING'
            });
        });

        return new WorkoutModel({
            id: null,
            userId,
            title: 'SYSTEM PENALTY: MISSED WORKOUT',
            description: 'Complete this penalty workout to resume your normal training schedule.',
            exercises: penaltyExercises,
            totalXpReward: 0,
            estimatedDuration: WorkoutModel.calculateDuration(penaltyExercises),
            difficulty: 'medium',
            category: 'penalty',
            scheduledFor: new Date(),
        });
    }

    /**
     * Calculate XP reward for workout completion
     */
    static calculateXpReward(workout, completionPercentage, currentStreak) {
        const baseXp = workout.totalXpReward;
        const completionMultiplier = completionPercentage;

        // Streak bonus: 10% per day, max 50 days
        const streakBonus = Math.min(currentStreak * AppConstants.STREAK_MULTIPLIER,
            AppConstants.MAX_STREAK_BONUS * AppConstants.STREAK_MULTIPLIER);

        const totalXp = Math.round(baseXp * completionMultiplier * (1 + streakBonus));

        return totalXp;
    }

    // ============ PRIVATE HELPER METHODS ============

    /**
     * Select exercises based on fitness goal and level
     */
    static _selectExercisesForGoal(goal, level, bmiCategory, activityLevel) {
        const exercisePool = [];

        // Base exercises for all goals
        const baseExercises = [
            { name: 'pushups', type: 'reps', targetValue: 10, difficulty: 'easy' },
            { name: 'squats', type: 'reps', targetValue: 15, difficulty: 'easy' },
            { name: 'plank', type: 'time', targetValue: 30, difficulty: 'medium' },
        ];

        // Goal-specific exercises
        switch (goal) {
            case 'Fat Loss':
                exercisePool.push(
                    { name: 'burpees', type: 'reps', targetValue: 10, difficulty: 'hard' },
                    { name: 'jumping_jacks', type: 'reps', targetValue: 30, difficulty: 'easy' },
                    { name: 'mountain_climbers', type: 'reps', targetValue: 20, difficulty: 'medium' },
                    { name: 'running', type: 'time', targetValue: 300, difficulty: 'medium' } // 5 minutes
                );
                break;

            case 'Muscle Gain':
                exercisePool.push(
                    { name: 'pullups', type: 'reps', targetValue: 5, difficulty: 'hard' },
                    { name: 'pushups', type: 'reps', targetValue: 15, difficulty: 'medium' },
                    { name: 'lunges', type: 'reps', targetValue: 12, difficulty: 'medium' },
                    { name: 'situps', type: 'reps', targetValue: 20, difficulty: 'easy' }
                );
                break;

            case 'Endurance':
                exercisePool.push(
                    { name: 'running', type: 'time', targetValue: 600, difficulty: 'hard' }, // 10 minutes
                    { name: 'jumping_jacks', type: 'reps', targetValue: 50, difficulty: 'medium' },
                    { name: 'burpees', type: 'reps', targetValue: 15, difficulty: 'hard' },
                    { name: 'mountain_climbers', type: 'reps', targetValue: 30, difficulty: 'medium' }
                );
                break;

            case 'General Fitness':
            default:
                exercisePool.push(...baseExercises);
                exercisePool.push(
                    { name: 'situps', type: 'reps', targetValue: 15, difficulty: 'easy' },
                    { name: 'lunges', type: 'reps', targetValue: 10, difficulty: 'medium' }
                );
                break;
        }

        // Select 4-6 exercises based on level
        const exerciseCount = level < 20 ? 4 : level < 50 ? 5 : 6;
        const selectedExercises = exercisePool.slice(0, exerciseCount);

        return selectedExercises.map(ex => new Exercise({
            ...ex,
            xpReward: 0, // Will be calculated after scaling
            description: `Complete ${ex.targetValue} ${ex.type === 'reps' ? 'reps' : 'seconds'}`,
            videoUrl: null,
            imageUrl: null
        }));
    }

    /**
     * Scale reps/time based on user level
     */
    static _scaleRepsForLevel(baseValue, level, activityLevel) {
        // Level scaling: exponential growth
        const levelMultiplier = 1 + (level - 1) * 0.05; // 5% increase per level

        // Activity level multiplier
        const activityMultipliers = {
            'Beginner': 0.7,
            'Intermediate': 1.0,
            'Advanced': 1.3
        };
        const activityMultiplier = activityMultipliers[activityLevel] || 1.0;

        const scaledValue = Math.round(baseValue * levelMultiplier * activityMultiplier);

        return Math.max(scaledValue, baseValue); // Never go below base value
    }

    /**
     * Calculate XP for individual exercise
     */
    static _calculateExerciseXp(exerciseName, scaledValue, level) {
        const baseXp = AppConstants.WORKOUT_XP_BASE[exerciseName] || 5;

        // XP scales with difficulty (reps/time) and level
        const difficultyMultiplier = scaledValue / 10; // Rough difficulty estimate
        const levelBonus = level * 0.5; // Bonus XP for higher levels

        return Math.round(baseXp * difficultyMultiplier + levelBonus);
    }

    /**
     * Calculate overall workout difficulty
     */
    static _calculateWorkoutDifficulty(level) {
        if (level < 10) return 'easy';
        if (level < 30) return 'medium';
        if (level < 60) return 'hard';
        return 'extreme';
    }

    /**
     * Generate workout title
     */
    static _generateWorkoutTitle(goal, level) {
        const titles = {
            'Fat Loss': ['CARDIO BURN', 'FAT ELIMINATION', 'CALORIE DESTROYER'],
            'Muscle Gain': ['STRENGTH BUILDER', 'MUSCLE FORGE', 'POWER TRAINING'],
            'Endurance': ['STAMINA QUEST', 'ENDURANCE TRIAL', 'CARDIO CHALLENGE'],
            'General Fitness': ['DAILY QUEST', 'FITNESS PROTOCOL', 'SYSTEM TRAINING']
        };

        const goalTitles = titles[goal] || titles['General Fitness'];
        const titleIndex = Math.floor(level / 33) % goalTitles.length;

        return `LEVEL ${level} - ${goalTitles[titleIndex]}`;
    }

    /**
     * Generate workout description
     */
    static _generateWorkoutDescription(goal, level) {
        if (level < 20) {
            return 'Foundation training to build your base stats. Focus on form and consistency.';
        } else if (level < 50) {
            return 'Intermediate protocol. Increased volume and intensity. Push your limits.';
        } else if (level < 80) {
            return 'Advanced training regimen. High difficulty. Only the strong survive.';
        } else {
            return 'Elite hunter protocol. Maximum intensity. Prove your worth to the System.';
        }
    }

    /**
     * Get category for fitness goal
     */
    static _getCategoryForGoal(goal) {
        const categoryMap = {
            'Fat Loss': 'cardio',
            'Muscle Gain': 'strength',
            'Endurance': 'cardio',
            'General Fitness': 'strength'
        };
        return categoryMap[goal] || 'strength';
    }

    /**
     * Get rest days based on level
     */
    static _getRestDaysForLevel(level) {
        if (level < 20) {
            return [2, 5]; // 2 rest days per week for beginners (Wed, Sat)
        } else if (level < 50) {
            return [5]; // 1 rest day per week for intermediate (Sat)
        } else {
            return [6]; // 1 rest day per week for advanced (Sun)
        }
    }

    /**
     * Get workout type for specific day
     */
    static _getWorkoutTypeForDay(day, goal) {
        // Alternate between strength and cardio
        const types = ['strength', 'cardio', 'strength', 'cardio', 'strength', 'cardio', 'strength'];

        if (goal === 'Fat Loss' || goal === 'Endurance') {
            return day % 2 === 0 ? 'cardio' : 'strength';
        } else {
            return day % 2 === 0 ? 'strength' : 'cardio';
        }
    }
}
