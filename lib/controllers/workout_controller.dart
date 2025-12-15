import 'package:flutter/material.dart';
import '../models/workout_model.dart';
import '../models/user_model.dart';
import '../services/workout_service.dart';
import '../services/user_service.dart';
import '../core/constants/app_constants.dart';

class WorkoutController extends ChangeNotifier {
  final WorkoutService _workoutService = WorkoutService();
  final UserService _userService = UserService();

  WorkoutModel? _currentWorkout;
  List<WorkoutModel> _workoutHistory = [];
  Map<String, int> _currentProgress = {};
  bool _isLoading = false;
  String? _errorMessage;
  bool _isWorkoutActive = false;
  DateTime? _workoutStartTime;

  // Getters
  WorkoutModel? get currentWorkout => _currentWorkout;
  List<WorkoutModel> get workoutHistory => _workoutHistory;
  Map<String, int> get currentProgress => _currentProgress;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  bool get isWorkoutActive => _isWorkoutActive;
  DateTime? get workoutStartTime => _workoutStartTime;

  // Get today's workout
  Future<void> loadTodaysWorkout(String userId) async {
    _setLoading(true);
    _clearError();

    try {
      _currentWorkout = await _workoutService.getTodaysWorkout(userId);
      
      if (_currentWorkout != null) {
        _initializeProgress();
      }
      
      _setLoading(false);
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
    }
  }

  // Generate new workout
  Future<void> generateWorkout(UserModel user, {bool isPenalty = false}) async {
    _setLoading(true);
    _clearError();

    try {
      _currentWorkout = await _workoutService.generateWorkout(user, isPenalty: isPenalty);
      _initializeProgress();
      _setLoading(false);
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
    }
  }

  // Start workout
  void startWorkout() {
    if (_currentWorkout == null) {
      _setError('No workout available');
      return;
    }

    _isWorkoutActive = true;
    _workoutStartTime = DateTime.now();
    _initializeProgress();
    notifyListeners();
  }

  // Update exercise progress
  void updateExerciseProgress(String exerciseName, int completedReps) {
    _currentProgress[exerciseName] = completedReps;
    notifyListeners();
  }

  // Complete exercise
  void completeExercise(String exerciseName, int completedReps) {
    _currentProgress[exerciseName] = completedReps;
    notifyListeners();
  }

  // Complete workout
  Future<int> completeWorkout(UserModel user) async {
    if (_currentWorkout == null) {
      _setError('No active workout');
      return 0;
    }

    _setLoading(true);
    _clearError();

    try {
      // Complete workout in database
      WorkoutModel completedWorkout = await _workoutService.completeWorkout(
        _currentWorkout!.id,
        _currentProgress,
      );

      // Calculate XP and update user
      int xpGained = completedWorkout.actualXpEarned ?? 0;
      
      // Apply streak multiplier
      double streakMultiplier = 1.0 + (user.currentStreak * AppConstants.streakMultiplier);
      if (user.currentStreak > AppConstants.maxStreakBonus) {
        streakMultiplier = 1.0 + (AppConstants.maxStreakBonus * AppConstants.streakMultiplier);
      }
      
      int finalXp = (xpGained * streakMultiplier).round();

      // Update user XP and streak
      await _userService.addXp(user.uid, finalXp);
      await _userService.updateStreak(user.uid, true);

      // Clear penalty workouts if this was a penalty workout
      if (_currentWorkout!.category == 'penalty') {
        await _userService.clearPenaltyWorkouts(user.uid);
      }

      // Reset workout state
      _currentWorkout = completedWorkout;
      _isWorkoutActive = false;
      _workoutStartTime = null;
      
      _setLoading(false);
      return finalXp;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return 0;
    }
  }

  // Skip workout (add penalty)
  Future<void> skipWorkout(UserModel user) async {
    _setLoading(true);
    _clearError();

    try {
      // Update streak (missed workout)
      await _userService.updateStreak(user.uid, false);
      
      // Add penalty workouts
      await _userService.addPenaltyWorkouts(
        user.uid,
        AppConstants.penaltyExercises,
      );

      // Reset current workout
      _currentWorkout = null;
      _isWorkoutActive = false;
      _workoutStartTime = null;
      _currentProgress.clear();
      
      _setLoading(false);
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
    }
  }

  // Load workout history
  Future<void> loadWorkoutHistory(String userId, {int limit = 10}) async {
    _setLoading(true);
    _clearError();

    try {
      _workoutHistory = await _workoutService.getUserWorkouts(userId, limit: limit);
      _setLoading(false);
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
    }
  }

  // Get workout statistics
  Future<Map<String, dynamic>?> getWorkoutStats(String userId) async {
    try {
      return await _workoutService.getWorkoutStats(userId);
    } catch (e) {
      _setError(e.toString());
      return null;
    }
  }

  // Check if workout is completed
  bool get isWorkoutCompleted {
    if (_currentWorkout == null) return false;
    return _currentWorkout!.isCompleted;
  }

  // Get workout completion percentage
  double get workoutCompletionPercentage {
    if (_currentWorkout == null || _currentWorkout!.exercises.isEmpty) return 0.0;

    int totalExercises = _currentWorkout!.exercises.length;
    int completedExercises = 0;

    for (Exercise exercise in _currentWorkout!.exercises) {
      int completed = _currentProgress[exercise.name] ?? 0;
      if (completed >= exercise.targetValue) {
        completedExercises++;
      }
    }

    return completedExercises / totalExercises;
  }

  // Get current exercise
  Exercise? get currentExercise {
    if (_currentWorkout == null || !_isWorkoutActive) return null;

    for (Exercise exercise in _currentWorkout!.exercises) {
      int completed = _currentProgress[exercise.name] ?? 0;
      if (completed < exercise.targetValue) {
        return exercise;
      }
    }

    return null; // All exercises completed
  }

  // Get exercise progress for specific exercise
  double getExerciseProgress(String exerciseName) {
    if (_currentWorkout == null) return 0.0;

    Exercise? exercise = _currentWorkout!.exercises
        .where((e) => e.name == exerciseName)
        .firstOrNull;

    if (exercise == null) return 0.0;

    int completed = _currentProgress[exerciseName] ?? 0;
    return (completed / exercise.targetValue).clamp(0.0, 1.0);
  }

  // Initialize progress tracking
  void _initializeProgress() {
    _currentProgress.clear();
    if (_currentWorkout != null) {
      for (Exercise exercise in _currentWorkout!.exercises) {
        _currentProgress[exercise.name] = 0;
      }
    }
  }

  // Reset workout state
  void resetWorkout() {
    _currentWorkout = null;
    _isWorkoutActive = false;
    _workoutStartTime = null;
    _currentProgress.clear();
    notifyListeners();
  }

  // Helper methods
  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String error) {
    _errorMessage = error;
    notifyListeners();
  }

  void _clearError() {
    _errorMessage = null;
  }

  void clearError() {
    _clearError();
    notifyListeners();
  }
}