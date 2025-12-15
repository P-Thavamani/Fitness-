class AppConstants {
  // Level System
  static const int maxLevel = 100;
  static const int baseXpPerLevel = 100;
  static const double xpMultiplier = 1.15; // Exponential scaling
  
  // Streak System
  static const double streakMultiplier = 0.1; // 10% bonus per day
  static const int maxStreakBonus = 50; // Max 50 days for bonus cap
  
  // Workout XP Values
  static const Map<String, int> workoutXpBase = {
    'pushups': 5,
    'situps': 4,
    'squats': 6,
    'plank': 8,
    'burpees': 12,
    'pullups': 15,
    'running': 10, // per minute
    'jumping_jacks': 3,
    'mountain_climbers': 7,
    'lunges': 5,
  };
  
  // Stat System
  static const List<String> statNames = ['STR', 'END', 'AGI', 'VIT', 'FOC'];
  static const int baseStatValue = 10;
  static const int statPointsPerLevel = 2;
  
  // BMI Categories
  static const Map<String, List<double>> bmiRanges = {
    'underweight': [0, 18.5],
    'normal': [18.5, 25],
    'overweight': [25, 30],
    'obese': [30, 100],
  };
  
  // Fitness Goals
  static const List<String> fitnessGoals = [
    'Fat Loss',
    'Muscle Gain', 
    'Endurance',
    'General Fitness'
  ];
  
  // Activity Levels
  static const List<String> activityLevels = [
    'Beginner',
    'Intermediate', 
    'Advanced'
  ];
  
  // Penalty System
  static const int penaltyWorkoutCount = 3;
  static const List<String> penaltyExercises = [
    'pushups',
    'situps', 
    'squats'
  ];
}