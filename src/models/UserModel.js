export class UserModel {
  constructor({
    uid,
    name,
    age,
    gender,
    height, // cm
    weight, // kg
    fitnessGoal,
    activityLevel,
    bmi,
    bmiCategory,
    level = 1,
    currentXp = 0,
    xpToNextLevel = 100,
    stats = null,
    availableStatPoints = 0,
    currentStreak = 0,
    longestStreak = 0,
    lastWorkoutDate = null,
    penaltyWorkouts = [],
    createdAt = null,
    updatedAt = null,
  }) {
    this.uid = uid;
    this.name = name;
    this.age = age;
    this.gender = gender;
    this.height = height;
    this.weight = weight;
    this.fitnessGoal = fitnessGoal;
    this.activityLevel = activityLevel;
    this.bmi = bmi;
    this.bmiCategory = bmiCategory;
    this.level = level;
    this.currentXp = currentXp;
    this.xpToNextLevel = xpToNextLevel;
    this.stats = stats || {
      STR: 10, // Strength
      END: 10, // Endurance  
      AGI: 10, // Agility
      VIT: 10, // Vitality
      FOC: 10, // Focus
    };
    this.availableStatPoints = availableStatPoints;
    this.currentStreak = currentStreak;
    this.longestStreak = longestStreak;
    this.lastWorkoutDate = lastWorkoutDate;
    this.penaltyWorkouts = penaltyWorkouts;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
  }

  // Calculate BMI
  static calculateBmi(weight, height) {
    return weight / ((height / 100) * (height / 100));
  }

  // Get BMI Category
  static getBmiCategory(bmi) {
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  // Calculate XP needed for next level
  static calculateXpForLevel(level) {
    return Math.round(100 * Math.pow(level * 1.15, 1));
  }

  // Calculate total XP earned
  get totalXpEarned() {
    let total = this.currentXp;
    for (let i = 1; i < this.level; i++) {
      total += UserModel.calculateXpForLevel(i);
    }
    return total;
  }

  // Get total stat points
  get totalStatPoints() {
    return Object.values(this.stats).reduce((a, b) => a + b, 0);
  }

  // Check if user has penalty workouts
  get hasPenaltyWorkouts() {
    return this.penaltyWorkouts.length > 0;
  }

  // Create from Firestore document
  static fromFirestore(doc) {
    const data = doc.data();
    
    return new UserModel({
      uid: doc.id,
      name: data.name || '',
      age: data.age || 0,
      gender: data.gender || '',
      height: data.height || 0,
      weight: data.weight || 0,
      fitnessGoal: data.fitnessGoal || '',
      activityLevel: data.activityLevel || '',
      bmi: data.bmi || 0,
      bmiCategory: data.bmiCategory || '',
      level: data.level || 1,
      currentXp: data.currentXp || 0,
      xpToNextLevel: data.xpToNextLevel || 100,
      stats: data.stats || {},
      availableStatPoints: data.availableStatPoints || 0,
      currentStreak: data.currentStreak || 0,
      longestStreak: data.longestStreak || 0,
      lastWorkoutDate: data.lastWorkoutDate?.toDate() || null,
      penaltyWorkouts: data.penaltyWorkouts || [],
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    });
  }

  // Convert to Firestore document
  toFirestore() {
    return {
      name: this.name,
      age: this.age,
      gender: this.gender,
      height: this.height,
      weight: this.weight,
      fitnessGoal: this.fitnessGoal,
      activityLevel: this.activityLevel,
      bmi: this.bmi,
      bmiCategory: this.bmiCategory,
      level: this.level,
      currentXp: this.currentXp,
      xpToNextLevel: this.xpToNextLevel,
      stats: this.stats,
      availableStatPoints: this.availableStatPoints,
      currentStreak: this.currentStreak,
      longestStreak: this.longestStreak,
      lastWorkoutDate: this.lastWorkoutDate,
      penaltyWorkouts: this.penaltyWorkouts,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}