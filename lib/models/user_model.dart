import 'package:cloud_firestore/cloud_firestore.dart';

class UserModel {
  final String uid;
  final String name;
  final int age;
  final String gender;
  final double height; // cm
  final double weight; // kg
  final String fitnessGoal;
  final String activityLevel;
  final double bmi;
  final String bmiCategory;
  final int level;
  final int currentXp;
  final int xpToNextLevel;
  final Map<String, int> stats; // STR, END, AGI, VIT, FOC
  final int availableStatPoints;
  final int currentStreak;
  final int longestStreak;
  final DateTime? lastWorkoutDate;
  final List<String> penaltyWorkouts;
  final DateTime createdAt;
  final DateTime updatedAt;

  UserModel({
    required this.uid,
    required this.name,
    required this.age,
    required this.gender,
    required this.height,
    required this.weight,
    required this.fitnessGoal,
    required this.activityLevel,
    required this.bmi,
    required this.bmiCategory,
    this.level = 1,
    this.currentXp = 0,
    this.xpToNextLevel = 100,
    Map<String, int>? stats,
    this.availableStatPoints = 0,
    this.currentStreak = 0,
    this.longestStreak = 0,
    this.lastWorkoutDate,
    this.penaltyWorkouts = const [],
    DateTime? createdAt,
    DateTime? updatedAt,
  }) : 
    stats = stats ?? {
      'STR': 10, // Strength
      'END': 10, // Endurance  
      'AGI': 10, // Agility
      'VIT': 10, // Vitality
      'FOC': 10, // Focus
    },
    createdAt = createdAt ?? DateTime.now(),
    updatedAt = updatedAt ?? DateTime.now();

  // Calculate BMI
  static double calculateBmi(double weight, double height) {
    return weight / ((height / 100) * (height / 100));
  }

  // Get BMI Category
  static String getBmiCategory(double bmi) {
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  // Calculate XP needed for next level
  static int calculateXpForLevel(int level) {
    return (100 * (level * 1.15)).round();
  }

  // Calculate total XP earned
  int get totalXpEarned {
    int total = currentXp;
    for (int i = 1; i < level; i++) {
      total += calculateXpForLevel(i);
    }
    return total;
  }

  // Get total stat points
  int get totalStatPoints {
    return stats.values.reduce((a, b) => a + b);
  }

  // Check if user has penalty workouts
  bool get hasPenaltyWorkouts {
    return penaltyWorkouts.isNotEmpty;
  }

  // Create from Firestore document
  factory UserModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    
    return UserModel(
      uid: doc.id,
      name: data['name'] ?? '',
      age: data['age'] ?? 0,
      gender: data['gender'] ?? '',
      height: (data['height'] ?? 0).toDouble(),
      weight: (data['weight'] ?? 0).toDouble(),
      fitnessGoal: data['fitnessGoal'] ?? '',
      activityLevel: data['activityLevel'] ?? '',
      bmi: (data['bmi'] ?? 0).toDouble(),
      bmiCategory: data['bmiCategory'] ?? '',
      level: data['level'] ?? 1,
      currentXp: data['currentXp'] ?? 0,
      xpToNextLevel: data['xpToNextLevel'] ?? 100,
      stats: Map<String, int>.from(data['stats'] ?? {}),
      availableStatPoints: data['availableStatPoints'] ?? 0,
      currentStreak: data['currentStreak'] ?? 0,
      longestStreak: data['longestStreak'] ?? 0,
      lastWorkoutDate: data['lastWorkoutDate']?.toDate(),
      penaltyWorkouts: List<String>.from(data['penaltyWorkouts'] ?? []),
      createdAt: data['createdAt']?.toDate() ?? DateTime.now(),
      updatedAt: data['updatedAt']?.toDate() ?? DateTime.now(),
    );
  }

  // Convert to Firestore document
  Map<String, dynamic> toFirestore() {
    return {
      'name': name,
      'age': age,
      'gender': gender,
      'height': height,
      'weight': weight,
      'fitnessGoal': fitnessGoal,
      'activityLevel': activityLevel,
      'bmi': bmi,
      'bmiCategory': bmiCategory,
      'level': level,
      'currentXp': currentXp,
      'xpToNextLevel': xpToNextLevel,
      'stats': stats,
      'availableStatPoints': availableStatPoints,
      'currentStreak': currentStreak,
      'longestStreak': longestStreak,
      'lastWorkoutDate': lastWorkoutDate,
      'penaltyWorkouts': penaltyWorkouts,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
    };
  }

  // Copy with method for updates
  UserModel copyWith({
    String? name,
    int? age,
    String? gender,
    double? height,
    double? weight,
    String? fitnessGoal,
    String? activityLevel,
    double? bmi,
    String? bmiCategory,
    int? level,
    int? currentXp,
    int? xpToNextLevel,
    Map<String, int>? stats,
    int? availableStatPoints,
    int? currentStreak,
    int? longestStreak,
    DateTime? lastWorkoutDate,
    List<String>? penaltyWorkouts,
    DateTime? updatedAt,
  }) {
    return UserModel(
      uid: uid,
      name: name ?? this.name,
      age: age ?? this.age,
      gender: gender ?? this.gender,
      height: height ?? this.height,
      weight: weight ?? this.weight,
      fitnessGoal: fitnessGoal ?? this.fitnessGoal,
      activityLevel: activityLevel ?? this.activityLevel,
      bmi: bmi ?? this.bmi,
      bmiCategory: bmiCategory ?? this.bmiCategory,
      level: level ?? this.level,
      currentXp: currentXp ?? this.currentXp,
      xpToNextLevel: xpToNextLevel ?? this.xpToNextLevel,
      stats: stats ?? this.stats,
      availableStatPoints: availableStatPoints ?? this.availableStatPoints,
      currentStreak: currentStreak ?? this.currentStreak,
      longestStreak: longestStreak ?? this.longestStreak,
      lastWorkoutDate: lastWorkoutDate ?? this.lastWorkoutDate,
      penaltyWorkouts: penaltyWorkouts ?? this.penaltyWorkouts,
      createdAt: createdAt,
      updatedAt: updatedAt ?? DateTime.now(),
    );
  }
}