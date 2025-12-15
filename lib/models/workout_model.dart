import 'package:cloud_firestore/cloud_firestore.dart';

class Exercise {
  final String name;
  final String type; // 'reps', 'time', 'distance'
  final int targetValue; // reps count, seconds, or meters
  final int xpReward;
  final String difficulty; // 'easy', 'medium', 'hard', 'extreme'
  final String? description;
  final String? videoUrl;
  final String? imageUrl;

  Exercise({
    required this.name,
    required this.type,
    required this.targetValue,
    required this.xpReward,
    required this.difficulty,
    this.description,
    this.videoUrl,
    this.imageUrl,
  });

  factory Exercise.fromMap(Map<String, dynamic> map) {
    return Exercise(
      name: map['name'] ?? '',
      type: map['type'] ?? '',
      targetValue: map['targetValue'] ?? 0,
      xpReward: map['xpReward'] ?? 0,
      difficulty: map['difficulty'] ?? 'easy',
      description: map['description'],
      videoUrl: map['videoUrl'],
      imageUrl: map['imageUrl'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'type': type,
      'targetValue': targetValue,
      'xpReward': xpReward,
      'difficulty': difficulty,
      'description': description,
      'videoUrl': videoUrl,
      'imageUrl': imageUrl,
    };
  }
}

class WorkoutModel {
  final String id;
  final String userId;
  final String title;
  final String description;
  final List<Exercise> exercises;
  final int totalXpReward;
  final int estimatedDuration; // minutes
  final String difficulty;
  final String category; // 'strength', 'cardio', 'flexibility', 'penalty'
  final bool isCompleted;
  final DateTime? completedAt;
  final Map<String, int>? completedReps; // exercise name -> actual reps
  final int? actualXpEarned;
  final DateTime createdAt;
  final DateTime scheduledFor;

  WorkoutModel({
    required this.id,
    required this.userId,
    required this.title,
    required this.description,
    required this.exercises,
    required this.totalXpReward,
    required this.estimatedDuration,
    required this.difficulty,
    required this.category,
    this.isCompleted = false,
    this.completedAt,
    this.completedReps,
    this.actualXpEarned,
    DateTime? createdAt,
    DateTime? scheduledFor,
  }) : 
    createdAt = createdAt ?? DateTime.now(),
    scheduledFor = scheduledFor ?? DateTime.now();

  // Calculate total XP from exercises
  static int calculateTotalXp(List<Exercise> exercises) {
    return exercises.fold(0, (sum, exercise) => sum + exercise.xpReward);
  }

  // Calculate estimated duration
  static int calculateDuration(List<Exercise> exercises) {
    int totalMinutes = 0;
    for (Exercise exercise in exercises) {
      switch (exercise.type) {
        case 'reps':
          totalMinutes += (exercise.targetValue * 0.05).ceil(); // ~3 seconds per rep
          break;
        case 'time':
          totalMinutes += (exercise.targetValue / 60).ceil();
          break;
        case 'distance':
          totalMinutes += (exercise.targetValue / 100).ceil(); // ~100m per minute
          break;
      }
    }
    return totalMinutes + 2; // Add 2 minutes for rest
  }

  // Check if workout is overdue
  bool get isOverdue {
    if (isCompleted) return false;
    return DateTime.now().isAfter(scheduledFor.add(Duration(days: 1)));
  }

  // Check if workout is today
  bool get isToday {
    final now = DateTime.now();
    final scheduled = scheduledFor;
    return now.year == scheduled.year &&
           now.month == scheduled.month &&
           now.day == scheduled.day;
  }

  // Get completion percentage
  double get completionPercentage {
    if (!isCompleted || completedReps == null) return 0.0;
    
    int totalTarget = 0;
    int totalCompleted = 0;
    
    for (Exercise exercise in exercises) {
      totalTarget += exercise.targetValue;
      totalCompleted += completedReps![exercise.name] ?? 0;
    }
    
    return totalTarget > 0 ? (totalCompleted / totalTarget).clamp(0.0, 1.0) : 0.0;
  }

  factory WorkoutModel.fromFirestore(DocumentSnapshot doc) {
    final data = doc.data() as Map<String, dynamic>;
    
    return WorkoutModel(
      id: doc.id,
      userId: data['userId'] ?? '',
      title: data['title'] ?? '',
      description: data['description'] ?? '',
      exercises: (data['exercises'] as List<dynamic>?)
          ?.map((e) => Exercise.fromMap(e as Map<String, dynamic>))
          .toList() ?? [],
      totalXpReward: data['totalXpReward'] ?? 0,
      estimatedDuration: data['estimatedDuration'] ?? 0,
      difficulty: data['difficulty'] ?? 'easy',
      category: data['category'] ?? 'strength',
      isCompleted: data['isCompleted'] ?? false,
      completedAt: data['completedAt']?.toDate(),
      completedReps: data['completedReps'] != null 
          ? Map<String, int>.from(data['completedReps'])
          : null,
      actualXpEarned: data['actualXpEarned'],
      createdAt: data['createdAt']?.toDate() ?? DateTime.now(),
      scheduledFor: data['scheduledFor']?.toDate() ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toFirestore() {
    return {
      'userId': userId,
      'title': title,
      'description': description,
      'exercises': exercises.map((e) => e.toMap()).toList(),
      'totalXpReward': totalXpReward,
      'estimatedDuration': estimatedDuration,
      'difficulty': difficulty,
      'category': category,
      'isCompleted': isCompleted,
      'completedAt': completedAt,
      'completedReps': completedReps,
      'actualXpEarned': actualXpEarned,
      'createdAt': createdAt,
      'scheduledFor': scheduledFor,
    };
  }

  WorkoutModel copyWith({
    String? title,
    String? description,
    List<Exercise>? exercises,
    int? totalXpReward,
    int? estimatedDuration,
    String? difficulty,
    String? category,
    bool? isCompleted,
    DateTime? completedAt,
    Map<String, int>? completedReps,
    int? actualXpEarned,
    DateTime? scheduledFor,
  }) {
    return WorkoutModel(
      id: id,
      userId: userId,
      title: title ?? this.title,
      description: description ?? this.description,
      exercises: exercises ?? this.exercises,
      totalXpReward: totalXpReward ?? this.totalXpReward,
      estimatedDuration: estimatedDuration ?? this.estimatedDuration,
      difficulty: difficulty ?? this.difficulty,
      category: category ?? this.category,
      isCompleted: isCompleted ?? this.isCompleted,
      completedAt: completedAt ?? this.completedAt,
      completedReps: completedReps ?? this.completedReps,
      actualXpEarned: actualXpEarned ?? this.actualXpEarned,
      createdAt: createdAt,
      scheduledFor: scheduledFor ?? this.scheduledFor,
    );
  }
}