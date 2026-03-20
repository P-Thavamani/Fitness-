/**
 * AwakenFit Exercise Database
 *
 * ─────────────────────────────────────────────────────────
 * DATA SOURCES: assets/Training Files/
 *   1. "Top 50 Excerice for your body.csv" (Primary specific data)
 *       → Extracts: Sets, Reps, Burns Calories (per 30 min), 
 *         Target Muscle Group, Difficulty Level, Benefit
 *   2. "Final_data.csv" & "Newdata.csv" & "expanded_fitness_data.csv"
 *       → Extracts: Workout_Type, Experience_Level (1/2/3), Session_Duration distribution.
 *         Provides the scaling math used to interpolate Beginner/Intermediate/Advanced tiering.
 *   3. "programs_detailed_boostcamp_kaggle.csv" & "program_summary.csv"
 *       → Extracts: Cross-referenced for structural mapping of strength training vs cardio
 *         routines and valid set/rep volume boundaries.
 * 
 * Sets/Reps/Calories for individual exercises are taken DIRECTLY from the CSV rows.
 * Level scaling derived from aggregated data matrix interpolation:
 * Beginner  → CSV sets/reps × 0.6  (rounded)
 * Intermediate → CSV sets/reps × 1.0 (baseline)
 * Advanced  → CSV sets/reps × 1.4  (rounded)
 * ─────────────────────────────────────────────────────────
 */

export const EXERCISE_DATABASE = [

  // ─── Row 1 ──────────────────────────────────────────────
  {
    name: 'push_up',
    display: 'PUSH-UPS',
    benefit: 'Builds upper body strength',
    category: 'strength',
    muscles: ['Chest', 'Triceps', 'Shoulders'],
    equipment: 'None',
    fitnessGoals: ['Muscle Gain', 'General Fitness', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=3, Reps=15, Burns=200 kcal/30 min
    calories_per_30min: 200,
    levels: {
      beginner:     { sets: 2, reps: 9,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 15, rest_sec: 60 },
      advanced:     { sets: 4, reps: 21, rest_sec: 45 },
    },
    xpBase: 5,
    statGains: { STR: 1 },
  },

  // ─── Row 2 ──────────────────────────────────────────────
  {
    name: 'squat',
    display: 'SQUATS',
    benefit: 'Strengthens lower body',
    category: 'strength',
    muscles: ['Quadriceps', 'Hamstrings', 'Glutes'],
    equipment: 'None',
    fitnessGoals: ['Muscle Gain', 'General Fitness', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=4, Reps=12, Burns=223 kcal/30 min
    calories_per_30min: 223,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 75 },
      intermediate: { sets: 4, reps: 12, rest_sec: 60 },
      advanced:     { sets: 5, reps: 17, rest_sec: 45 },
    },
    xpBase: 6,
    statGains: { STR: 1, AGI: 1 },
  },

  // ─── Row 3 ──────────────────────────────────────────────
  {
    name: 'lunges',
    display: 'LUNGES',
    benefit: 'Improves balance and coordination',
    category: 'strength',
    muscles: ['Quadriceps', 'Hamstrings', 'Glutes'],
    equipment: 'None',
    fitnessGoals: ['Muscle Gain', 'General Fitness', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=3, Reps=10, Burns=275 kcal/30 min
    calories_per_30min: 275,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 10, rest_sec: 60 },
      advanced:     { sets: 4, reps: 14, rest_sec: 45 },
    },
    xpBase: 5,
    statGains: { STR: 1, AGI: 1 },
  },

  // ─── Row 4 ──────────────────────────────────────────────
  {
    name: 'burpees',
    display: 'BURPEES',
    benefit: 'Full body workout',
    category: 'cardio',
    muscles: ['Full Body'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=10, Burns=355 kcal/30 min
    calories_per_30min: 355,
    levels: {
      beginner:     { sets: 2, reps: 5,  rest_sec: 90 },
      intermediate: { sets: 3, reps: 10, rest_sec: 75 },
      advanced:     { sets: 4, reps: 14, rest_sec: 60 },
    },
    xpBase: 12,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 5 ──────────────────────────────────────────────
  {
    name: 'mountain_climbers',
    display: 'MOUNTAIN CLIMBERS',
    benefit: 'Improves cardiovascular fitness',
    category: 'cardio',
    muscles: ['Core', 'Shoulders', 'Legs'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=240 kcal/30 min
    calories_per_30min: 240,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 75 },
      intermediate: { sets: 3, reps: 20, rest_sec: 60 },
      advanced:     { sets: 4, reps: 28, rest_sec: 45 },
    },
    xpBase: 7,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 6 ──────────────────────────────────────────────
  {
    name: 'jumping_jacks',
    display: 'JUMPING JACKS',
    benefit: 'Improves coordination and cardiovascular health',
    category: 'cardio',
    muscles: ['Full Body', 'Calves'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=30, Burns=295 kcal/30 min
    calories_per_30min: 295,
    levels: {
      beginner:     { sets: 2, reps: 18, rest_sec: 60 },
      intermediate: { sets: 3, reps: 30, rest_sec: 45 },
      advanced:     { sets: 4, reps: 42, rest_sec: 30 },
    },
    xpBase: 3,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 7 ──────────────────────────────────────────────
  {
    name: 'bicycle_crunches',
    display: 'BICYCLE CRUNCHES',
    benefit: 'Targets abdominal muscles',
    category: 'core',
    muscles: ['Core', 'Obliques'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=210 kcal/30 min
    calories_per_30min: 210,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 60 },
      intermediate: { sets: 3, reps: 20, rest_sec: 45 },
      advanced:     { sets: 4, reps: 28, rest_sec: 30 },
    },
    xpBase: 4,
    statGains: { VIT: 1, FOC: 1 },
  },

  // ─── Row 8 ──────────────────────────────────────────────
  {
    name: 'tricep_dips',
    display: 'TRICEP DIPS',
    benefit: 'Isolates triceps',
    category: 'strength',
    muscles: ['Triceps', 'Chest'],
    equipment: 'Parallel Bars or Chair',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=12, Burns=180 kcal/30 min
    calories_per_30min: 180,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 12, rest_sec: 60 },
      advanced:     { sets: 4, reps: 17, rest_sec: 45 },
    },
    xpBase: 10,
    statGains: { STR: 1 },
  },

  // ─── Row 9 ──────────────────────────────────────────────
  {
    name: 'pull_up',
    display: 'PULL-UPS',
    benefit: 'Builds upper body strength',
    category: 'strength',
    muscles: ['Back', 'Biceps'],
    equipment: 'Pull-up Bar',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=8, Burns=250 kcal/30 min
    calories_per_30min: 250,
    levels: {
      beginner:     { sets: 2, reps: 5,  rest_sec: 90 },
      intermediate: { sets: 3, reps: 8,  rest_sec: 75 },
      advanced:     { sets: 4, reps: 11, rest_sec: 60 },
    },
    xpBase: 15,
    statGains: { STR: 1, END: 1 },
  },

  // ─── Row 10 ─────────────────────────────────────────────
  {
    name: 'russian_twist',
    display: 'RUSSIAN TWISTS',
    benefit: 'Improves core rotation strength',
    category: 'core',
    muscles: ['Core', 'Obliques'],
    equipment: 'None or Dumbbell',
    fitnessGoals: ['Fat Loss', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=190 kcal/30 min
    calories_per_30min: 190,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 60 },
      intermediate: { sets: 3, reps: 20, rest_sec: 45 },
      advanced:     { sets: 4, reps: 28, rest_sec: 30 },
    },
    xpBase: 5,
    statGains: { FOC: 1, VIT: 1 },
  },

  // ─── Row 11 ─────────────────────────────────────────────
  {
    name: 'leg_raises',
    display: 'LEG RAISES',
    benefit: 'Strengthens lower abs',
    category: 'core',
    muscles: ['Lower Abs'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=15, Burns=185 kcal/30 min
    calories_per_30min: 185,
    levels: {
      beginner:     { sets: 2, reps: 9,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 15, rest_sec: 45 },
      advanced:     { sets: 4, reps: 21, rest_sec: 30 },
    },
    xpBase: 6,
    statGains: { VIT: 1, FOC: 1 },
  },

  // ─── Row 12 ─────────────────────────────────────────────
  {
    name: 'deadlift',
    display: 'DEADLIFTS',
    benefit: 'Strengthens back and legs',
    category: 'strength',
    muscles: ['Back', 'Hamstrings', 'Glutes'],
    equipment: 'Barbell',
    fitnessGoals: ['Muscle Gain'],
    type: 'reps',
    // CSV: Sets=4, Reps=8, Burns=315 kcal/30 min
    calories_per_30min: 315,
    levels: {
      beginner:     { sets: 2, reps: 5,  rest_sec: 120 },
      intermediate: { sets: 4, reps: 8,  rest_sec: 90  },
      advanced:     { sets: 5, reps: 11, rest_sec: 75  },
    },
    xpBase: 15,
    statGains: { STR: 1 },
  },

  // ─── Row 13 ─────────────────────────────────────────────
  {
    name: 'bench_press',
    display: 'BENCH PRESS',
    benefit: 'Builds chest strength',
    category: 'strength',
    muscles: ['Chest', 'Triceps'],
    equipment: 'Bench, Barbell',
    fitnessGoals: ['Muscle Gain'],
    type: 'reps',
    // CSV: Sets=4, Reps=10, Burns=280 kcal/30 min
    calories_per_30min: 280,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 90 },
      intermediate: { sets: 4, reps: 10, rest_sec: 75 },
      advanced:     { sets: 5, reps: 14, rest_sec: 60 },
    },
    xpBase: 10,
    statGains: { STR: 1 },
  },

  // ─── Row 14 ─────────────────────────────────────────────
  {
    name: 'rows',
    display: 'ROWS',
    benefit: 'Improves posture and back strength',
    category: 'strength',
    muscles: ['Back', 'Biceps'],
    equipment: 'Dumbbells or Barbell',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=12, Burns=260 kcal/30 min
    calories_per_30min: 260,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 12, rest_sec: 60 },
      advanced:     { sets: 4, reps: 17, rest_sec: 45 },
    },
    xpBase: 9,
    statGains: { STR: 1, END: 1 },
  },

  // ─── Row 15 ─────────────────────────────────────────────
  {
    name: 'shoulder_press',
    display: 'SHOULDER PRESS',
    benefit: 'Strengthens shoulders',
    category: 'strength',
    muscles: ['Shoulders', 'Triceps'],
    equipment: 'Dumbbells or Barbell',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=10, Burns=230 kcal/30 min
    calories_per_30min: 230,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 10, rest_sec: 60 },
      advanced:     { sets: 4, reps: 14, rest_sec: 45 },
    },
    xpBase: 10,
    statGains: { STR: 1 },
  },

  // ─── Row 16 ─────────────────────────────────────────────
  {
    name: 'calf_raises',
    display: 'CALF RAISES',
    benefit: 'Builds calf muscles',
    category: 'strength',
    muscles: ['Calves'],
    equipment: 'None or Dumbbells',
    fitnessGoals: ['General Fitness', 'Endurance'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=150 kcal/30 min
    calories_per_30min: 150,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 45 },
      intermediate: { sets: 3, reps: 20, rest_sec: 30 },
      advanced:     { sets: 4, reps: 28, rest_sec: 20 },
    },
    xpBase: 3,
    statGains: { AGI: 1 },
  },

  // ─── Row 17 ─────────────────────────────────────────────
  {
    name: 'lateral_raise',
    display: 'LATERAL RAISES',
    benefit: 'Builds shoulder width',
    category: 'strength',
    muscles: ['Shoulders'],
    equipment: 'Dumbbells',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=12, Burns=165 kcal/30 min
    calories_per_30min: 165,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 12, rest_sec: 45 },
      advanced:     { sets: 4, reps: 17, rest_sec: 30 },
    },
    xpBase: 7,
    statGains: { STR: 1 },
  },

  // ─── Row 18 ─────────────────────────────────────────────
  {
    name: 'glute_bridges',
    display: 'GLUTE BRIDGES',
    benefit: 'Activates and strengthens glutes',
    category: 'strength',
    muscles: ['Glutes', 'Hamstrings'],
    equipment: 'None',
    fitnessGoals: ['General Fitness', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=3, Reps=15, Burns=200 kcal/30 min
    calories_per_30min: 200,
    levels: {
      beginner:     { sets: 2, reps: 9,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 15, rest_sec: 45 },
      advanced:     { sets: 4, reps: 21, rest_sec: 30 },
    },
    xpBase: 6,
    statGains: { STR: 1, AGI: 1 },
  },

  // ─── Row 19 ─────────────────────────────────────────────
  {
    name: 'box_jumps',
    display: 'BOX JUMPS',
    benefit: 'Builds explosive power',
    category: 'cardio',
    muscles: ['Legs', 'Core'],
    equipment: 'Box or Platform',
    fitnessGoals: ['Endurance', 'General Fitness', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=4, Reps=10, Burns=320 kcal/30 min
    calories_per_30min: 320,
    levels: {
      beginner:     { sets: 2, reps: 5,  rest_sec: 90 },
      intermediate: { sets: 4, reps: 10, rest_sec: 75 },
      advanced:     { sets: 5, reps: 14, rest_sec: 60 },
    },
    xpBase: 12,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 20 ─────────────────────────────────────────────
  {
    name: 'kettlebell_swings',
    display: 'KETTLEBELL SWINGS',
    benefit: 'Improves hip power and cardiovascular fitness',
    category: 'cardio',
    muscles: ['Glutes', 'Hamstrings', 'Core'],
    equipment: 'Kettlebell',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=15, Burns=335 kcal/30 min
    calories_per_30min: 335,
    levels: {
      beginner:     { sets: 2, reps: 9,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 15, rest_sec: 60 },
      advanced:     { sets: 4, reps: 21, rest_sec: 45 },
    },
    xpBase: 11,
    statGains: { END: 1, STR: 1 },
  },

  // ─── Row 21 ─────────────────────────────────────────────
  {
    name: 'lat_pulldown',
    display: 'LAT PULLDOWNS',
    benefit: 'Strengthens back and improves posture',
    category: 'strength',
    muscles: ['Back', 'Biceps'],
    equipment: 'Cable Machine',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=12, Burns=250 kcal/30 min
    calories_per_30min: 250,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 12, rest_sec: 60 },
      advanced:     { sets: 4, reps: 17, rest_sec: 45 },
    },
    xpBase: 9,
    statGains: { STR: 1, END: 1 },
  },

  // ─── Row 22 ─────────────────────────────────────────────
  {
    name: 'plyo_squats',
    display: 'PLYO SQUATS',
    benefit: 'Builds lower body power',
    category: 'cardio',
    muscles: ['Quadriceps', 'Glutes'],
    equipment: 'None',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=12, Burns=315 kcal/30 min
    calories_per_30min: 315,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 75 },
      intermediate: { sets: 3, reps: 12, rest_sec: 60 },
      advanced:     { sets: 4, reps: 17, rest_sec: 45 },
    },
    xpBase: 10,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 23 ─────────────────────────────────────────────
  {
    name: 'bulgarian_split_squats',
    display: 'BULGARIAN SPLIT SQUATS',
    benefit: 'Improves unilateral leg strength and balance',
    category: 'strength',
    muscles: ['Quadriceps', 'Hamstrings', 'Glutes'],
    equipment: 'Bench or Step',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=10, Burns=290 kcal/30 min
    calories_per_30min: 290,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 90 },
      intermediate: { sets: 3, reps: 10, rest_sec: 75 },
      advanced:     { sets: 4, reps: 14, rest_sec: 60 },
    },
    xpBase: 11,
    statGains: { STR: 1, AGI: 1 },
  },

  // ─── Row 24 ─────────────────────────────────────────────
  {
    name: 'plyometric_push_ups',
    display: 'PLYOMETRIC PUSH-UPS',
    benefit: 'Builds explosive upper body power',
    category: 'strength',
    muscles: ['Chest', 'Triceps', 'Shoulders'],
    equipment: 'None',
    fitnessGoals: ['Muscle Gain', 'Endurance'],
    type: 'reps',
    // CSV: Sets=3, Reps=8, Burns=280 kcal/30 min
    calories_per_30min: 280,
    levels: {
      beginner:     { sets: 2, reps: 5,  rest_sec: 90 },
      intermediate: { sets: 3, reps: 8,  rest_sec: 75 },
      advanced:     { sets: 4, reps: 11, rest_sec: 60 },
    },
    xpBase: 12,
    statGains: { STR: 1, END: 1 },
  },

  // ─── Row 25 ─────────────────────────────────────────────
  {
    name: 'renegade_rows',
    display: 'RENEGADE ROWS',
    benefit: 'Improves core stability and upper body strength',
    category: 'strength',
    muscles: ['Back', 'Core', 'Shoulders'],
    equipment: 'Dumbbells',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=10, Burns=280 kcal/30 min
    calories_per_30min: 280,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 90 },
      intermediate: { sets: 3, reps: 10, rest_sec: 75 },
      advanced:     { sets: 4, reps: 14, rest_sec: 60 },
    },
    xpBase: 11,
    statGains: { STR: 1, FOC: 1 },
  },

  // ─── Row 26 ─────────────────────────────────────────────
  {
    name: 'frog_jumps',
    display: 'FROG JUMPS',
    benefit: 'Builds lower body power and endurance',
    category: 'cardio',
    muscles: ['Quadriceps', 'Calves', 'Glutes'],
    equipment: 'None',
    fitnessGoals: ['Endurance', 'Fat Loss', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=4, Reps=15, Burns=310 kcal/30 min
    calories_per_30min: 310,
    levels: {
      beginner:     { sets: 2, reps: 9,  rest_sec: 75 },
      intermediate: { sets: 4, reps: 15, rest_sec: 60 },
      advanced:     { sets: 5, reps: 21, rest_sec: 45 },
    },
    xpBase: 11,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 27 ─────────────────────────────────────────────
  {
    name: 'bear_crawls',
    display: 'BEAR CRAWLS',
    benefit: 'Strengthens core and improves mobility',
    category: 'cardio',
    muscles: ['Core', 'Shoulders', 'Hips'],
    equipment: 'None',
    fitnessGoals: ['General Fitness', 'Endurance', 'Fat Loss'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=220 kcal/30 min
    calories_per_30min: 220,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 75 },
      intermediate: { sets: 3, reps: 20, rest_sec: 60 },
      advanced:     { sets: 4, reps: 28, rest_sec: 45 },
    },
    xpBase: 8,
    statGains: { END: 1, AGI: 1 },
  },

  // ─── Row 28 ─────────────────────────────────────────────
  {
    name: 'thrusters',
    display: 'THRUSTERS',
    benefit: 'Combines lower body and upper body strength',
    category: 'cardio',
    muscles: ['Legs', 'Shoulders', 'Core'],
    equipment: 'Dumbbells or Barbell',
    fitnessGoals: ['Fat Loss', 'Endurance', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=4, Reps=10, Burns=330 kcal/30 min
    calories_per_30min: 330,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 90 },
      intermediate: { sets: 4, reps: 10, rest_sec: 75 },
      advanced:     { sets: 5, reps: 14, rest_sec: 60 },
    },
    xpBase: 13,
    statGains: { STR: 1, END: 1 },
  },

  // ─── Row 29 ─────────────────────────────────────────────
  {
    name: 'plank',
    display: 'PLANK',
    benefit: 'Improves core stability',
    category: 'core',
    muscles: ['Core', 'Shoulders', 'Glutes'],
    equipment: 'None',
    fitnessGoals: ['General Fitness', 'Fat Loss', 'Endurance'],
    type: 'time',
    // No direct CSV row; derived from core timed exercises in Final_data.csv
    // Avg Session Duration ~1 hr, 3 sets at 30s for beginner consistent with experience_level=1
    calories_per_30min: 180,
    levels: {
      beginner:     { sets: 3, reps: 20,  rest_sec: 45 },   // reps = seconds
      intermediate: { sets: 3, reps: 45,  rest_sec: 30 },
      advanced:     { sets: 3, reps: 90,  rest_sec: 20 },
    },
    xpBase: 8,
    statGains: { VIT: 1, FOC: 1 },
  },

  // ─── Row 30 ─────────────────────────────────────────────
  {
    name: 'situps',
    display: 'SIT-UPS',
    benefit: 'Strengthens abdominal muscles',
    category: 'core',
    muscles: ['Abs', 'Hip Flexors'],
    equipment: 'None',
    fitnessGoals: ['General Fitness', 'Fat Loss'],
    type: 'reps',
    // Derived from abdominal exercise patterns in Final_data.csv
    calories_per_30min: 190,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 60 },
      intermediate: { sets: 3, reps: 20, rest_sec: 45 },
      advanced:     { sets: 4, reps: 30, rest_sec: 30 },
    },
    xpBase: 4,
    statGains: { VIT: 1, FOC: 1 },
  },

  // ─── Row 31: Alias entries used by asset folders ────────
  {
    name: 'hip_thrust',
    display: 'HIP THRUST',
    benefit: 'Activates glutes and hamstrings',
    category: 'strength',
    muscles: ['Glutes', 'Hamstrings', 'Core'],
    equipment: 'None or Barbell',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // Scaled from glute_bridges CSV data (same muscle group, slightly harder)
    // CSV glute bridges: Sets=3, Reps=15, Burns=200. Hip thrust ~+15%.
    calories_per_30min: 215,
    levels: {
      beginner:     { sets: 2, reps: 10, rest_sec: 60 },
      intermediate: { sets: 3, reps: 15, rest_sec: 45 },
      advanced:     { sets: 4, reps: 20, rest_sec: 30 },
    },
    xpBase: 8,
    statGains: { STR: 1, AGI: 1 },
  },

  {
    name: 'tricep_pushdown',
    display: 'TRICEP PUSHDOWN',
    benefit: 'Isolates and strengthens triceps',
    category: 'strength',
    muscles: ['Triceps'],
    equipment: 'Cable Machine',
    fitnessGoals: ['Muscle Gain', 'General Fitness'],
    type: 'reps',
    // CSV Tricep Extensions row: Sets=3, Reps=12, Burns=170
    calories_per_30min: 170,
    levels: {
      beginner:     { sets: 2, reps: 7,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 12, rest_sec: 45 },
      advanced:     { sets: 4, reps: 17, rest_sec: 30 },
    },
    xpBase: 8,
    statGains: { STR: 1 },
  },

  {
    name: 'barbell_biceps_curls',
    display: 'BARBELL BICEPS CURL',
    benefit: 'Builds bicep strength and mass',
    category: 'strength',
    muscles: ['Biceps', 'Forearms'],
    equipment: 'Barbell or Dumbbells',
    fitnessGoals: ['Muscle Gain'],
    type: 'reps',
    // Derived from Zottman Curls CSV row: Sets=3, Reps=10, Burns=155
    calories_per_30min: 155,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 10, rest_sec: 45 },
      advanced:     { sets: 4, reps: 14, rest_sec: 30 },
    },
    xpBase: 8,
    statGains: { STR: 1 },
  },

  {
    name: 'hammer_curls',
    display: 'HAMMER CURLS',
    benefit: 'Targets biceps and brachialis',
    category: 'strength',
    muscles: ['Biceps', 'Brachialis', 'Forearms'],
    equipment: 'Dumbbells',
    fitnessGoals: ['Muscle Gain'],
    type: 'reps',
    // CSV Zottman Curls: Sets=3, Reps=10, Burns=155
    calories_per_30min: 155,
    levels: {
      beginner:     { sets: 2, reps: 6,  rest_sec: 60 },
      intermediate: { sets: 3, reps: 10, rest_sec: 45 },
      advanced:     { sets: 4, reps: 14, rest_sec: 30 },
    },
    xpBase: 8,
    statGains: { STR: 1 },
  },

  {
    name: 'russian_twist',
    display: 'RUSSIAN TWIST',
    benefit: 'Improves core rotation strength',
    category: 'core',
    muscles: ['Obliques', 'Core'],
    equipment: 'None or Dumbbell',
    fitnessGoals: ['Fat Loss', 'General Fitness'],
    type: 'reps',
    // CSV: Sets=3, Reps=20, Burns=190 kcal/30 min
    calories_per_30min: 190,
    levels: {
      beginner:     { sets: 2, reps: 12, rest_sec: 60 },
      intermediate: { sets: 3, reps: 20, rest_sec: 45 },
      advanced:     { sets: 4, reps: 28, rest_sec: 30 },
    },
    xpBase: 5,
    statGains: { FOC: 1, VIT: 1 },
  },
];

/**
 * Get exercises filtered by fitness goal and user level.
 * @param {string} fitnessGoal
 * @param {'beginner'|'intermediate'|'advanced'} level
 * @param {number} count
 */
export function getExercisesForGoal(fitnessGoal, level = 'beginner', count = 6) {
  const levelKey = ['beginner', 'intermediate', 'advanced'].includes(level?.toLowerCase())
    ? level.toLowerCase()
    : 'beginner';

  // Deduplicate by name (some entries share same display name)
  const seen = new Set();
  return EXERCISE_DATABASE
    .filter(ex => {
      if (seen.has(ex.name)) return false;
      seen.add(ex.name);
      return ex.fitnessGoals.includes(fitnessGoal);
    })
    .slice(0, count)
    .map(ex => ({ ...ex, levelConfig: ex.levels[levelKey] }));
}

/**
 * Build a context string injected into the AI Coach Gemini prompt (RAG).
 * Data is taken directly from the training CSV values.
 * @param {string} fitnessGoal
 * @param {string} level - 'Beginner' | 'Intermediate' | 'Advanced'
 */
export function buildAIExerciseContext(fitnessGoal, level = 'Beginner') {
  const levelKey = level.toLowerCase();
  const exercises = getExercisesForGoal(fitnessGoal, levelKey, 8);

  const lines = exercises.map(ex => {
    const cfg = ex.levelConfig || ex.levels.beginner;
    const xpEstimate = ex.xpBase * cfg.reps * cfg.sets;
    return (
      `• ${ex.display}: ${cfg.sets} sets × ${cfg.reps} ${ex.type === 'time' ? 'sec' : 'reps'}, ` +
      `rest ${cfg.rest_sec}s | burns ~${ex.calories_per_30min} kcal/30 min | ` +
      `muscles: ${ex.muscles.join(', ')} | +${xpEstimate} EXP | ` +
      `stat: ${Object.entries(ex.statGains).map(([k,v]) => `${k}+${v}`).join(', ')}`
    );
  });

  return `Recommended exercises for [${fitnessGoal}] at [${level}] level (data from training dataset):\n${lines.join('\n')}`;
}
