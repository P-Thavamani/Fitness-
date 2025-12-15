import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/user_model.dart';
import '../core/constants/app_constants.dart';

class UserService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final String _collection = 'users';

  // Create user profile
  Future<void> createUserProfile(UserModel user) async {
    try {
      await _firestore.collection(_collection).doc(user.uid).set(user.toFirestore());
    } catch (e) {
      throw Exception('Failed to create user profile: $e');
    }
  }

  // Get user profile
  Future<UserModel?> getUserProfile(String uid) async {
    try {
      DocumentSnapshot doc = await _firestore.collection(_collection).doc(uid).get();
      if (doc.exists) {
        return UserModel.fromFirestore(doc);
      }
      return null;
    } catch (e) {
      throw Exception('Failed to get user profile: $e');
    }
  }

  // Update user profile
  Future<void> updateUserProfile(UserModel user) async {
    try {
      await _firestore.collection(_collection).doc(user.uid).update(user.toFirestore());
    } catch (e) {
      throw Exception('Failed to update user profile: $e');
    }
  }

  // Add XP and handle level up
  Future<UserModel> addXp(String uid, int xpGained) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      int newXp = user.currentXp + xpGained;
      int newLevel = user.level;
      int availablePoints = user.availableStatPoints;

      // Check for level up
      while (newXp >= user.xpToNextLevel) {
        newXp -= user.xpToNextLevel;
        newLevel++;
        availablePoints += AppConstants.statPointsPerLevel;
      }

      // Calculate XP needed for next level
      int xpToNext = UserModel.calculateXpForLevel(newLevel);

      UserModel updatedUser = user.copyWith(
        level: newLevel,
        currentXp: newXp,
        xpToNextLevel: xpToNext,
        availableStatPoints: availablePoints,
      );

      await updateUserProfile(updatedUser);
      return updatedUser;
    } catch (e) {
      throw Exception('Failed to add XP: $e');
    }
  }

  // Update stats
  Future<void> updateStats(String uid, Map<String, int> newStats) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      // Calculate stat points used
      int currentTotal = user.stats.values.reduce((a, b) => a + b);
      int newTotal = newStats.values.reduce((a, b) => a + b);
      int pointsUsed = newTotal - currentTotal;

      if (pointsUsed > user.availableStatPoints) {
        throw Exception('Not enough stat points available');
      }

      UserModel updatedUser = user.copyWith(
        stats: newStats,
        availableStatPoints: user.availableStatPoints - pointsUsed,
      );

      await updateUserProfile(updatedUser);
    } catch (e) {
      throw Exception('Failed to update stats: $e');
    }
  }

  // Update streak
  Future<UserModel> updateStreak(String uid, bool workoutCompleted) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      DateTime now = DateTime.now();
      DateTime? lastWorkout = user.lastWorkoutDate;
      
      int newStreak = user.currentStreak;
      int longestStreak = user.longestStreak;

      if (workoutCompleted) {
        // Check if this is consecutive day
        if (lastWorkout != null) {
          DateTime yesterday = now.subtract(Duration(days: 1));
          bool isConsecutive = lastWorkout.year == yesterday.year &&
                              lastWorkout.month == yesterday.month &&
                              lastWorkout.day == yesterday.day;
          
          if (isConsecutive) {
            newStreak++;
          } else {
            newStreak = 1; // Reset streak
          }
        } else {
          newStreak = 1; // First workout
        }

        // Update longest streak
        if (newStreak > longestStreak) {
          longestStreak = newStreak;
        }
      } else {
        // Workout missed - reset streak
        newStreak = 0;
      }

      UserModel updatedUser = user.copyWith(
        currentStreak: newStreak,
        longestStreak: longestStreak,
        lastWorkoutDate: workoutCompleted ? now : user.lastWorkoutDate,
      );

      await updateUserProfile(updatedUser);
      return updatedUser;
    } catch (e) {
      throw Exception('Failed to update streak: $e');
    }
  }

  // Add penalty workouts
  Future<void> addPenaltyWorkouts(String uid, List<String> penalties) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      List<String> currentPenalties = List.from(user.penaltyWorkouts);
      currentPenalties.addAll(penalties);

      UserModel updatedUser = user.copyWith(
        penaltyWorkouts: currentPenalties,
      );

      await updateUserProfile(updatedUser);
    } catch (e) {
      throw Exception('Failed to add penalty workouts: $e');
    }
  }

  // Clear penalty workouts
  Future<void> clearPenaltyWorkouts(String uid) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      UserModel updatedUser = user.copyWith(
        penaltyWorkouts: [],
      );

      await updateUserProfile(updatedUser);
    } catch (e) {
      throw Exception('Failed to clear penalty workouts: $e');
    }
  }

  // Update weight and recalculate BMI
  Future<void> updateWeight(String uid, double newWeight) async {
    try {
      UserModel? user = await getUserProfile(uid);
      if (user == null) throw Exception('User not found');

      double newBmi = UserModel.calculateBmi(newWeight, user.height);
      String newBmiCategory = UserModel.getBmiCategory(newBmi);

      UserModel updatedUser = user.copyWith(
        weight: newWeight,
        bmi: newBmi,
        bmiCategory: newBmiCategory,
      );

      await updateUserProfile(updatedUser);
    } catch (e) {
      throw Exception('Failed to update weight: $e');
    }
  }

  // Get user stream for real-time updates
  Stream<UserModel?> getUserStream(String uid) {
    return _firestore
        .collection(_collection)
        .doc(uid)
        .snapshots()
        .map((doc) => doc.exists ? UserModel.fromFirestore(doc) : null);
  }

  // Delete user profile
  Future<void> deleteUserProfile(String uid) async {
    try {
      await _firestore.collection(_collection).doc(uid).delete();
    } catch (e) {
      throw Exception('Failed to delete user profile: $e');
    }
  }
}