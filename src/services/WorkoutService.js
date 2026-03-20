import { AppConstants } from '../constants/AppConstants';
import { Exercise, WorkoutModel } from '../models/WorkoutModel';
import { collection, addDoc, query, where, getDocs, getDoc, orderBy, limit, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export class WorkoutService {
    /**
     * Check if the user missed their last scheduled workout
     */
    static async hasMissedWorkout(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const q = query(
            collection(db, 'workouts'),
            where('userId', '==', userId),
            orderBy('scheduledFor', 'desc'),
            limit(1)
        );
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) return false;

        const lastWorkout = WorkoutModel.fromFirestore(querySnapshot.docs[0]);

        // If the last generated workout was scheduled before today and was NOT completed, they missed it.
        if (lastWorkout.scheduledFor < today && !lastWorkout.isCompleted) {
            return true;
        }

        return false;
    }

    /**
     * Generate a daily workout based on user profile
     */
    static async generateDailyWorkout(userProfile) {
        const hasPenalty = await this.hasMissedWorkout(userProfile.uid);

        if (hasPenalty) {
            let targetVal = 50;
            if (userProfile.activityLevel === 'Intermediate' || userProfile.level > 10) targetVal = 75;
            if (userProfile.activityLevel === 'Advanced' || userProfile.level > 25) targetVal = 100;

            const penaltyExercises = AppConstants.PENALTY_EXERCISES.map(exerciseName => {
                return new Exercise({
                    name: exerciseName,
                    type: 'reps',
                    targetValue: targetVal,
                    sets: 1,
                    repsPerSet: targetVal,
                    xpReward: 0,
                    difficulty: 'medium',
                    description: 'SYSTEM PENALTY - COMPLETE TO RESUME NORMAL TRAINING'
                });
            });

            const workout = new WorkoutModel({
                id: null,
                userId: userProfile.uid,
                title: 'SYSTEM PENALTY - OVERRIDE PROTOCOL',
                description: 'PENALTY ASSIGNED FOR MISSED QUEST. CLEAR PENALTIES TO RESTORE ACCESS TO NORMAL TRAINING.',
                exercises: penaltyExercises,
                totalXpReward: 0,
                estimatedDuration: 15,
                difficulty: 'hard',
                category: 'penalty',
                scheduledFor: new Date(),
                fitnessGoal: userProfile.fitnessGoal || null,
            });

            const docRef = await addDoc(collection(db, 'workouts'), workout.toFirestore());
            workout.id = docRef.id;
            return workout;
        }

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

            let sets = 1;
            let repsPerSet = scaledReps;
            if (exercise.type === 'reps' && scaledReps > 20) {
                sets = Math.ceil(scaledReps / 20);
                repsPerSet = Math.ceil(scaledReps / sets);
            } else if (exercise.type === 'time' && scaledReps > 60) {
                sets = Math.ceil(scaledReps / 60);
                repsPerSet = Math.ceil(scaledReps / sets);
            }

            return new Exercise({
                ...exercise,
                targetValue: scaledReps,
                sets,
                repsPerSet,
                xpReward: this._calculateExerciseXp(exercise.name, scaledReps, userProfile.level)
            });
        });

        const totalXp = WorkoutModel.calculateTotalXp(scaledExercises);
        const duration = WorkoutModel.calculateDuration(scaledExercises);
        const difficulty = this._calculateWorkoutDifficulty(userProfile.level);
        const baseTitle = this._generateWorkoutTitle(userProfile.fitnessGoal, userProfile.level);

        const workout = new WorkoutModel({
            id: null,
            userId: userProfile.uid,
            title: baseTitle,
            description: this._generateWorkoutDescription(userProfile.fitnessGoal, userProfile.level),
            exercises: scaledExercises,
            totalXpReward: totalXp,
            estimatedDuration: duration,
            difficulty,
            category: this._getCategoryForGoal(userProfile.fitnessGoal),
            scheduledFor: new Date(),
            fitnessGoal: userProfile.fitnessGoal || null,
        });

        const docRef = await addDoc(collection(db, 'workouts'), workout.toFirestore());
        workout.id = docRef.id;

        return workout;
    }

    /**
     * Clears penalty and safely seals missed workouts
     */
    static async clearPenalty(userId) {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const qAll = query(
                collection(db, 'workouts'),
                where('userId', '==', userId)
            );

            const snap = await getDocs(qAll);
            const updatePromises = [];
            const deletePromises = [];

            snap.docs.forEach(d => {
                const data = d.data();
                if (!data.scheduledFor) return;

                const dDate = data.scheduledFor.toDate ? data.scheduledFor.toDate() : new Date(data.scheduledFor);

                // Delete today's penalty objects to unblock Quest generation
                if (dDate >= today && dDate < tomorrow && data.category === 'penalty') {
                    deletePromises.push(deleteDoc(d.ref));
                }

                // Complete anything missing in the past to halt endless penalty generation
                if (dDate < today && !data.isCompleted) {
                    updatePromises.push(updateDoc(d.ref, { isCompleted: true, penaltyCleared: true }));
                }
            });

            await Promise.all([...deletePromises, ...updatePromises]);
        } catch (e) {
            console.error('Safe ClearPenalty Failed:', e);
        }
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
     * Get aggregated workout stats for a user
     */
    static async getWorkoutStats(userId) {
        try {
            const q = query(
                collection(db, 'workouts'),
                where('userId', '==', userId),
                orderBy('scheduledFor', 'desc')
            );

            const querySnapshot = await getDocs(q);
            const allWorkouts = querySnapshot.docs.map(doc => WorkoutModel.fromFirestore(doc));

            let totalWorkouts = 0;
            let totalTime = 0;
            let calories = 0;
            let recentActivity = [];

            // Weekly progress prep (last 7 days including today)
            const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
            const today = new Date();
            const weeklyProgress = [];

            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                date.setHours(0, 0, 0, 0);
                weeklyProgress.push({
                    day: days[date.getDay()],
                    dateStr: date.toISOString().split('T')[0],
                    completed: false,
                    value: 0
                });
            }

            allWorkouts.forEach(w => {
                // Keep the global time/calorie calculation tied to full workflow success
                if (w.isCompleted) {
                    if (w.category !== 'penalty') {
                        totalWorkouts++;
                        totalTime += w.estimatedDuration || 15;
                        calories += (w.estimatedDuration || 15) * 8; // approx 8 kcal/min
                    }
                }

                // For Recent Activity, map individual granular exercise accomplishments instead of overall quests
                if (w.category !== 'penalty') {
                    const exercises = w.exercises || [];
                    const completedReps = w.completedReps || {};

                    exercises.forEach(ex => {
                        const target = ex.targetValue || 0;
                        const logged = completedReps[ex.name] || 0;

                        if (logged >= target && logged > 0) {
                            // Render specific individual completion timestamps securely decoupled from overarching quests
                            let exactMicrostamp = w.scheduledFor;
                            if (w.exerciseTimestamps && w.exerciseTimestamps[ex.name]) {
                                const et = w.exerciseTimestamps[ex.name];
                                exactMicrostamp = et.toDate ? et.toDate() : new Date(et);
                            } else if (w.updatedAt) {
                                exactMicrostamp = w.updatedAt;
                            } else if (w.completedAt) {
                                exactMicrostamp = w.completedAt;
                            }

                            recentActivity.push({
                                id: `${w.id}_${ex.name}`,
                                title: ex.name.replace(/_/g, ' ').toUpperCase(),
                                date: exactMicrostamp,
                                xp: ex.xpReward || 50
                            });
                        }
                    });
                }

                // Check if this workout falls within the last 7 days
                const wDate = new Date(w.scheduledFor);
                wDate.setHours(0, 0, 0, 0);
                const wDateStr = wDate.toISOString().split('T')[0];

                const weekDay = weeklyProgress.find(d => d.dateStr === wDateStr);
                if (weekDay) {
                    const p = Math.round(w.completionPercentage * 100);
                    if (p > weekDay.value) {
                        weekDay.value = p;
                        weekDay.completed = w.isCompleted;
                    }
                }
            });

            const achievements = [];
            if (totalWorkouts > 0) achievements.push({ icon: 'trophy', name: 'FIRST QUEST', color: '#FF9800' });
            if (totalWorkouts >= 5) achievements.push({ icon: 'fitness', name: 'IRON WILL', color: '#4A90E2' });
            if (totalTime >= 120) achievements.push({ icon: 'time', name: 'TIME MASTER', color: '#00FFE5' });
            if (calories >= 1000) achievements.push({ icon: 'flame', name: 'CALORIE BURNER', color: '#FF1744' });

            // Sort recent activity by date descending and limit to top 5 most recent micro-achievements
            recentActivity.sort((a, b) => {
                const dateA = new Date(a.date).getTime();
                const dateB = new Date(b.date).getTime();
                return dateB - dateA;
            });
            recentActivity = recentActivity.slice(0, 5);

            return {
                totalWorkouts,
                totalTime,
                avgDuration: totalWorkouts > 0 ? Math.round(totalTime / totalWorkouts) : 0,
                calories: Math.round(calories),
                weeklyProgress,
                recentActivity,
                achievements
            };
        } catch (error) {
            console.error('Error fetching workout stats:', error);
            return null;
        }
    }

    /**
     * Updates an exercise's progress inside the active workout and calculates full completion
     */
    static async updateWorkoutExercise(workoutId, exerciseName, completedValue) {
        try {
            const workoutRef = doc(db, 'workouts', workoutId);
            const workoutSnap = await getDoc(workoutRef);

            const updateData = {
                [`completedReps.${exerciseName}`]: completedValue,
                [`exerciseTimestamps.${exerciseName}`]: new Date(),
                updatedAt: new Date()
            };

            if (workoutSnap.exists()) {
                const data = workoutSnap.data();
                const exercises = data.exercises || [];
                const currentReps = data.completedReps || {};

                // Simulate the update to check if 100% of all exercises are fulfilled
                currentReps[exerciseName] = completedValue;

                const isFullyComplete = exercises.every(ex => {
                    const target = ex.targetValue || 0;
                    const logged = currentReps[ex.name] || 0;
                    return logged >= target;
                });

                if (isFullyComplete) {
                    updateData.isCompleted = true;
                    updateData.completedAt = new Date();
                    updateData.actualXpEarned = data.totalXpReward;
                }
            }

            await updateDoc(workoutRef, updateData);
            return true;
        } catch (error) {
            console.error('Error updating workout exercise:', error);
            return false;
        }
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
        if (exerciseName === 'running' || exerciseName === 'plank') {
            // Time-based scaling: Grant 1 XP precisely per 20 seconds of sustained time
            return Math.max(1, Math.round(scaledValue / 20));
        }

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
     * Delete ALL workouts scheduled for today (cleanup for duplicates/preference changes)
     */
    static async deleteTodaysWorkouts(userId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const q = query(
            collection(db, 'workouts'),
            where('userId', '==', userId),
            where('scheduledFor', '>=', today),
            where('scheduledFor', '<', tomorrow)
        );

        const querySnapshot = await getDocs(q);
        const deletePromises = querySnapshot.docs.map(docSnapshot => deleteDoc(docSnapshot.ref));
        await Promise.all(deletePromises);
        console.log(`[WorkoutService] Deleted ${deletePromises.length} old/duplicate workouts for today.`);
    }

    /**
     * Delete a workout by ID
     */
    static async deleteWorkout(workoutId) {
        try {
            await deleteDoc(doc(db, 'workouts', workoutId));
        } catch (error) {
            console.error('Error deleting workout:', error);
            throw error;
        }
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
