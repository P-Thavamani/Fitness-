export class Exercise {
  constructor({
    name,
    type, // 'reps', 'time', 'distance'
    targetValue, // total overall reps, seconds, or meters
    sets = 1, // number of sets
    repsPerSet = targetValue, // default all reps in one set
    xpReward,
    difficulty, // 'easy', 'medium', 'hard', 'extreme'
    description = null,
    videoUrl = null,
    imageUrl = null,
  }) {
    this.name = name;
    this.type = type;
    this.targetValue = targetValue;
    this.sets = sets;
    this.repsPerSet = repsPerSet;
    this.xpReward = xpReward;
    this.difficulty = difficulty;
    this.description = description;
    this.videoUrl = videoUrl;
    this.imageUrl = imageUrl;
  }

  static fromMap(map) {
    return new Exercise({
      name: map.name || '',
      type: map.type || '',
      targetValue: map.targetValue || 0,
      sets: map.sets || 1,
      repsPerSet: map.repsPerSet || map.targetValue || 0,
      xpReward: map.xpReward || 0,
      difficulty: map.difficulty || 'easy',
      description: map.description,
      videoUrl: map.videoUrl,
      imageUrl: map.imageUrl,
    });
  }

  toMap() {
    return {
      name: this.name,
      type: this.type,
      targetValue: this.targetValue,
      sets: this.sets,
      repsPerSet: this.repsPerSet,
      xpReward: this.xpReward,
      difficulty: this.difficulty,
      description: this.description,
      videoUrl: this.videoUrl,
      imageUrl: this.imageUrl,
    };
  }
}

export class WorkoutModel {
  constructor({
    id,
    userId,
    title,
    description,
    exercises,
    totalXpReward,
    estimatedDuration, // minutes
    difficulty,
    category, // 'strength', 'cardio', 'flexibility', 'penalty'
    isCompleted = false,
    completedAt = null,
    completedReps = null, // exercise name -> actual reps
    exerciseTimestamps = {}, // exercise name -> timestamp of completion
    actualXpEarned = null,
    createdAt = null,
    scheduledFor = null,
    fitnessGoal = null,  // snapshot user goal when workout was generated
  }) {
    this.id = id;
    this.userId = userId;
    this.title = title;
    this.description = description;
    this.exercises = exercises;
    this.totalXpReward = totalXpReward;
    this.estimatedDuration = estimatedDuration;
    this.difficulty = difficulty;
    this.category = category;
    this.isCompleted = isCompleted;
    this.completedAt = completedAt;
    this.completedReps = completedReps;
    this.exerciseTimestamps = exerciseTimestamps;
    this.actualXpEarned = actualXpEarned;
    this.createdAt = createdAt || new Date();
    this.scheduledFor = scheduledFor || new Date();
    this.fitnessGoal = fitnessGoal;
  }

  // Calculate total XP from exercises
  static calculateTotalXp(exercises) {
    return exercises.reduce((sum, exercise) => sum + exercise.xpReward, 0);
  }

  // Calculate estimated duration
  static calculateDuration(exercises) {
    let totalMinutes = 0;
    for (const exercise of exercises) {
      switch (exercise.type) {
        case 'reps':
          totalMinutes += Math.ceil(exercise.targetValue * 0.05); // ~3 seconds per rep
          break;
        case 'time':
          totalMinutes += Math.ceil(exercise.targetValue / 60);
          break;
        case 'distance':
          totalMinutes += Math.ceil(exercise.targetValue / 100); // ~100m per minute
          break;
      }
    }
    return totalMinutes + 2; // Add 2 minutes for rest
  }

  // Check if workout is overdue
  get isOverdue() {
    if (this.isCompleted) return false;
    const oneDayLater = new Date(this.scheduledFor);
    oneDayLater.setDate(oneDayLater.getDate() + 1);
    return new Date() > oneDayLater;
  }

  // Check if workout is today
  get isToday() {
    const now = new Date();
    const scheduled = this.scheduledFor;
    return now.getFullYear() === scheduled.getFullYear() &&
      now.getMonth() === scheduled.getMonth() &&
      now.getDate() === scheduled.getDate();
  }

  // Get completion percentage
  get completionPercentage() {
    if (!this.isCompleted || !this.completedReps) return 0.0;

    let totalTarget = 0;
    let totalCompleted = 0;

    for (const exercise of this.exercises) {
      totalTarget += exercise.targetValue;
      totalCompleted += this.completedReps[exercise.name] || 0;
    }

    return totalTarget > 0 ? Math.max(0, Math.min(1, totalCompleted / totalTarget)) : 0.0;
  }

  static fromFirestore(doc) {
    const data = doc.data();

    return new WorkoutModel({
      id: doc.id,
      userId: data.userId || '',
      title: data.title || '',
      description: data.description || '',
      exercises: (data.exercises || []).map(e => Exercise.fromMap(e)),
      totalXpReward: data.totalXpReward || 0,
      estimatedDuration: data.estimatedDuration || 0,
      difficulty: data.difficulty || 'easy',
      category: data.category || 'strength',
      isCompleted: data.isCompleted || false,
      completedAt: data.completedAt?.toDate() || null,
      completedReps: data.completedReps || null,
      exerciseTimestamps: data.exerciseTimestamps || {},
      actualXpEarned: data.actualXpEarned || null,
      createdAt: data.createdAt?.toDate() || new Date(),
      scheduledFor: data.scheduledFor?.toDate() || new Date(),
      fitnessGoal: data.fitnessGoal || null,
    });
  }

  toFirestore() {
    return {
      userId: this.userId,
      title: this.title,
      description: this.description,
      exercises: this.exercises.map(e => e.toMap()),
      totalXpReward: this.totalXpReward,
      estimatedDuration: this.estimatedDuration,
      difficulty: this.difficulty,
      category: this.category,
      isCompleted: this.isCompleted,
      completedAt: this.completedAt,
      completedReps: this.completedReps,
      exerciseTimestamps: this.exerciseTimestamps,
      actualXpEarned: this.actualXpEarned,
      createdAt: this.createdAt,
      scheduledFor: this.scheduledFor,
      fitnessGoal: this.fitnessGoal || null,
    };
  }
}