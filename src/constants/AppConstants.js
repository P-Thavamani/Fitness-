export const AppConstants = {
  // Level System
  MAX_LEVEL: 100,
  BASE_XP_PER_LEVEL: 100,
  XP_MULTIPLIER: 1.15, // Exponential scaling
  
  // Streak System
  STREAK_MULTIPLIER: 0.1, // 10% bonus per day
  MAX_STREAK_BONUS: 50, // Max 50 days for bonus cap
  
  // Workout XP Values
  WORKOUT_XP_BASE: {
    pushups: 5,
    situps: 4,
    squats: 6,
    plank: 8,
    burpees: 12,
    pullups: 15,
    running: 10, // per minute
    jumping_jacks: 3,
    mountain_climbers: 7,
    lunges: 5,
  },
  
  // Stat System
  STAT_NAMES: ['STR', 'END', 'AGI', 'VIT', 'FOC'],
  BASE_STAT_VALUE: 10,
  STAT_POINTS_PER_LEVEL: 2,
  
  // BMI Categories
  BMI_RANGES: {
    underweight: [0, 18.5],
    normal: [18.5, 25],
    overweight: [25, 30],
    obese: [30, 100],
  },
  
  // Fitness Goals
  FITNESS_GOALS: [
    'Fat Loss',
    'Muscle Gain', 
    'Endurance',
    'General Fitness'
  ],
  
  // Activity Levels
  ACTIVITY_LEVELS: [
    'Beginner',
    'Intermediate', 
    'Advanced'
  ],
  
  // Penalty System
  PENALTY_WORKOUT_COUNT: 3,
  PENALTY_EXERCISES: [
    'pushups',
    'situps', 
    'squats'
  ],

  // Gemini AI API Key
  GEMINI_API_KEY: 'AIzaSyAnjd6jSywFuYlNwBZ4sjT8JQNGQNOo8hc'
};