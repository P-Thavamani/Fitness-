import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/workout_model.dart';
import '../models/user_model.dart';
import '../core/constants/app_constants.dart';

class WorkoutService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final String _collection = 'workouts';

  // Generate workout based on user profile
  Future<WorkoutModel> generateWorkout(UserModel user, {bool isPenalty = false}) async {
    try {
      List<Exercise> exercises = [];
      String category = 'strength';
      String title = 'Daily Quest: Strength Training';
      
      if (isPenalty) {
        exercises = _generatePenaltyExercises(user);
        category = 'penalty';
        title = 'SYSTEM WARNING: Penalty Quest';
      } else {
        exercises = _generateRegularExercises(user);
        category = _getCategoryForGoal(user.fitnessGoal);
        title = 'Daily Quest: ${_getQuestTitle(user.fitnessGoal)}';
      }

      int totalXp = WorkoutModel.calculateTotalXp(exercises);
      int duration = WorkoutModel.calculateDuration(exercises);
      
      WorkoutModel workout = WorkoutModel(
        id: '', // Will be set by Firestore
        userId: user.uid,
        title: title,
        description: _getWorkoutDescription(user, isPenalty),
        exercises: exercises,
        totalXpReward: totalXp,
        estimatedDuration: duration,
        difficulty: _getDifficultyForLevel(user.level),
        category: category,
        scheduledFor: DateTime.now(),
      );

      return await createWorkout(workout);
    } catch (e) {
      throw Exception('Failed to generate workout: $e');
    }
  }

  // Create workout
  Future<WorkoutModel> createWorkout(WorkoutModel workout) async {
    try {
      DocumentReference docRef = await _firestore.collection(_collection).add(workout.toFirestore());
      
      DocumentSnapshot doc = await docRef.get();
      return WorkoutModel.fromFirestore(doc);
    } catch (e) {
      throw Exception('Failed to create workout: $e');
    }
  }

  // Get workout by ID
  Future<WorkoutModel?> getWorkout(String workoutId) async {
    try {
      DocumentSnapshot doc = await _firestore.collection(_collection).doc(workoutId).get();
      if (doc.exists) {
        return WorkoutModel.fromFirestore(doc);
      }
      return null;
    } catch (e) {
      throw Exception('Failed to get workout: $e');
    }
  }

  // Get user's workouts
  Future<List<WorkoutModel>> getUserWorkouts(String userId, {int limit = 10}) async {
    try {
      QuerySnapshot query = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: userId)
          .orderBy('scheduledFor', descending: true)
          .limit(limit)
          .get();

      return query.docs.map((doc) => WorkoutModel.fromFirestore(doc)).toList();
    } catch (e) {
      throw Exception('Failed to get user workouts: $e');
    }
  }

  // Get today's workout
  Future<WorkoutModel?> getTodaysWorkout(String userId) async {
    try {
      DateTime now = DateTime.now();
      DateTime startOfDay = DateTime(now.year, now.month, now.day);
      DateTime endOfDay = startOfDay.add(Duration(days: 1));

      QuerySnapshot query = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: userId)
          .where('scheduledFor', isGreaterThanOrEqualTo: startOfDay)
          .where('scheduledFor', isLessThan: endOfDay)
          .limit(1)
          .get();

      if (query.docs.isNotEmpty) {
        return WorkoutModel.fromFirestore(query.docs.first);
      }
      return null;
    } catch (e) {
      throw Exception('Failed to get today\'s workout: $e');
    }
  }

  // Complete workout
  Future<WorkoutModel> completeWorkout(String workoutId, Map<String, int> completedReps) async {
    try {
      WorkoutModel? workout = await getWorkout(workoutId);
      if (workout == null) throw Exception('Workout not found');

      // Calculate actual XP based on performance
      int actualXp = _calculateActualXp(workout.exercises, completedReps);

      WorkoutModel completedWorkout = workout.copyWith(
        isCompleted: true,
        completedAt: DateTime.now(),
        completedReps: completedReps,
        actualXpEarned: actualXp,
      );

      await _firestore.collection(_collection).doc(workoutId).update(completedWorkout.toFirestore());
      return completedWorkout;
    } catch (e) {
      throw Exception('Failed to complete workout: $e');
    }
  }

  // Get workout statistics
  Future<Map<String, dynamic>> getWorkoutStats(String userId) async {
    try {
      QuerySnapshot allWorkouts = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: userId)
          .get();

      QuerySnapshot completedWorkouts = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: userId)
          .where('isCompleted', isEqualTo: true)
          .get();

      int totalWorkouts = allWorkouts.docs.length;
      int completed = completedWorkouts.docs.length;
      int totalXpEarned = 0;
      int totalMinutesWorked = 0;

      for (var doc in completedWorkouts.docs) {
        WorkoutModel workout = WorkoutModel.fromFirestore(doc);
        totalXpEarned += workout.actualXpEarned ?? 0;
        totalMinutesWorked += workout.estimatedDuration;
      }

      return {
        'totalWorkouts': totalWorkouts,
        'completedWorkouts': completed,
        'completionRate': totalWorkouts > 0 ? (completed / totalWorkouts) * 100 : 0,
        'totalXpEarned': totalXpEarned,
        'totalMinutesWorked': totalMinutesWorked,
      };
    } catch (e) {
      throw Exception('Failed to get workout stats: $e');
    }
  }

  // Generate regular exercises based on user profile
  List<Exercise> _generateRegularExercises(UserModel user) {
    List<Exercise> exercises = [];
    
    // Base exercises scaled by level and BMI
    Map<String, int> baseReps = _getBaseRepsForUser(user);
    
    // Select exercises based on fitness goal
    List<String> selectedExercises = _selectExercisesForGoal(user.fitnessGoal, user.level);
    
    for (String exerciseName in selectedExercises) {
      int targetReps = _scaleRepsForLevel(baseReps[exerciseName] ?? 10, user.level);
      int xpReward = _calculateExerciseXp(exerciseName, targetReps, user.level);
      
      exercises.add(Exercise(
        name: exerciseName,
        type: _getExerciseType(exerciseName),
        targetValue: targetReps,
        xpReward: xpReward,
        difficulty: _getDifficultyForLevel(user.level),
        description: _getExerciseDescription(exerciseName),
      ));
    }
    
    return exercises;
  }

  // Generate penalty exercises
  List<Exercise> _generatePenaltyExercises(UserModel user) {
    List<Exercise> exercises = [];
    
    for (String exerciseName in AppConstants.penaltyExercises) {
      int targetReps = _scaleRepsForLevel(15, user.level); // Base penalty reps
      int xpReward = _calculateExerciseXp(exerciseName, targetReps, user.level) ~/ 2; // Half XP for penalties
      
      exercises.add(Exercise(
        name: exerciseName,
        type: 'reps',
        targetValue: targetReps,
        xpReward: xpReward,
        difficulty: 'medium',
        description: 'Penalty exercise for missed workout',
      ));
    }
    
    return exercises;
  }

  // Get base reps based on user's BMI and activity level
  Map<String, int> _getBaseRepsForUser(UserModel user) {
    Map<String, int> baseReps = {
      'pushups': 10,
      'situps': 15,
      'squats': 20,
      'plank': 30, // seconds
      'burpees': 5,
      'pullups': 3,
      'jumping_jacks': 20,
      'mountain_climbers': 10,
      'lunges': 12,
    };

    // Adjust based on BMI category
    double multiplier = 1.0;
    switch (user.bmiCategory) {
      case 'underweight':
        multiplier = 0.8;
        break;
      case 'normal':
        multiplier = 1.0;
        break;
      case 'overweight':
        multiplier = 0.9;
        break;
      case 'obese':
        multiplier = 0.7;
        break;
    }

    // Adjust based on activity level
    switch (user.activityLevel) {
      case 'Beginner':
        multiplier *= 0.8;
        break;
      case 'Intermediate':
        multiplier *= 1.0;
        break;
      case 'Advanced':
        multiplier *= 1.3;
        break;
    }

    return baseReps.map((key, value) => MapEntry(key, (value * multiplier).round()));
  }

  // Scale reps based on user level
  int _scaleRepsForLevel(int baseReps, int level) {
    double levelMultiplier = 1.0 + (level - 1) * 0.1; // 10% increase per level
    return (baseReps * levelMultiplier).round();
  }

  // Calculate XP for exercise
  int _calculateExerciseXp(String exerciseName, int reps, int level) {
    int baseXp = AppConstants.workoutXpBase[exerciseName] ?? 5;
    double levelBonus = 1.0 + (level - 1) * 0.05; // 5% bonus per level
    return ((baseXp * reps / 10) * levelBonus).round();
  }

  // Calculate actual XP based on performance
  int _calculateActualXp(List<Exercise> exercises, Map<String, int> completedReps) {
    int totalXp = 0;
    
    for (Exercise exercise in exercises) {
      int completed = completedReps[exercise.name] ?? 0;
      int target = exercise.targetValue;
      
      if (completed >= target) {
        totalXp += exercise.xpReward;
        // Bonus for exceeding target
        if (completed > target) {
          double bonus = (completed - target) / target * 0.2; // 20% bonus for excess
          totalXp += (exercise.xpReward * bonus).round();
        }
      } else {
        // Partial XP for partial completion
        double completion = completed / target;
        totalXp += (exercise.xpReward * completion).round();
      }
    }
    
    return totalXp;
  }

  // Helper methods
  List<String> _selectExercisesForGoal(String goal, int level) {
    Map<String, List<String>> goalExercises = {
      'Fat Loss': ['burpees', 'jumping_jacks', 'mountain_climbers', 'squats'],
      'Muscle Gain': ['pushups', 'pullups', 'squats', 'plank'],
      'Endurance': ['running', 'jumping_jacks', 'mountain_climbers', 'plank'],
      'General Fitness': ['pushups', 'situps', 'squats', 'plank'],
    };
    
    List<String> exercises = goalExercises[goal] ?? goalExercises['General Fitness']!;
    
    // Add more exercises for higher levels
    if (level > 20) {
      exercises.add('pullups');
    }
    if (level > 50) {
      exercises.add('burpees');
    }
    
    return exercises.take(4).toList(); // Limit to 4 exercises per workout
  }

  String _getCategoryForGoal(String goal) {
    switch (goal) {
      case 'Fat Loss':
      case 'Endurance':
        return 'cardio';
      case 'Muscle Gain':
        return 'strength';
      default:
        return 'general';
    }
  }

  String _getQuestTitle(String goal) {
    switch (goal) {
      case 'Fat Loss':
        return 'Fat Burn Protocol';
      case 'Muscle Gain':
        return 'Strength Enhancement';
      case 'Endurance':
        return 'Endurance Training';
      default:
        return 'General Training';
    }
  }

  String _getDifficultyForLevel(int level) {
    if (level < 20) return 'easy';
    if (level < 50) return 'medium';
    if (level < 80) return 'hard';
    return 'extreme';
  }

  String _getExerciseType(String exerciseName) {
    if (exerciseName == 'plank') return 'time';
    if (exerciseName == 'running') return 'distance';
    return 'reps';
  }

  String _getWorkoutDescription(UserModel user, bool isPenalty) {
    if (isPenalty) {
      return 'Complete these penalty exercises to clear your missed workout violation.';
    }
    
    return 'Level ${user.level} training protocol designed for ${user.fitnessGoal.toLowerCase()}.';
  }

  String _getExerciseDescription(String exerciseName) {
    Map<String, String> descriptions = {
      'pushups': 'Standard push-up with proper form',
      'situps': 'Abdominal crunches with controlled movement',
      'squats': 'Bodyweight squats with full range of motion',
      'plank': 'Hold plank position with straight body line',
      'burpees': 'Full body burpee with jump',
      'pullups': 'Pull-ups with full extension',
      'jumping_jacks': 'Standard jumping jacks',
      'mountain_climbers': 'Mountain climber exercise',
      'lunges': 'Alternating forward lunges',
    };
    
    return descriptions[exerciseName] ?? 'Perform exercise with proper form';
  }
}