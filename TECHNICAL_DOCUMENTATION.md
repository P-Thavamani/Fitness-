# AwakenFit - Technical Documentation

> **Solo Leveling-Inspired Fitness Application**  
> A gamified fitness tracking app with RPG-style progression mechanics

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Database Schema](#database-schema)
5. [Core Algorithms](#core-algorithms)
6. [Application Flow](#application-flow)
7. [Project Structure](#project-structure)
8. [Setup Guide](#setup-guide)

---

## Overview

**AwakenFit** is a mobile fitness application built with React Native and Expo, inspired by the popular Korean web novel "Solo Leveling." The app gamifies fitness by implementing:

- **Leveling System**: Users gain XP and level up by completing workouts
- **Stat Points**: Allocate points to attributes (STR, END, AGI, VIT, FOC)
- **Streak System**: Consecutive workout days provide bonus XP
- **AI Coach**: Personalized advice using Google Gemini AI
- **Dynamic Workouts**: Automatically generated based on user profile

---

## Technology Stack

### Frontend Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **React Native** | 0.81.5 | Cross-platform mobile development |
| **Expo** | ~54.0.0 | React Native development platform |
| **React** | 19.1.0 | UI component library |

### Navigation
| Package | Version | Purpose |
|---------|---------|---------|
| @react-navigation/native | ^6.1.9 | Navigation container |
| @react-navigation/stack | ^6.3.20 | Stack-based navigation |
| @react-navigation/bottom-tabs | ^6.5.11 | Tab navigation |

### Backend & Database
| Service | Purpose |
|---------|---------|
| **Firebase Authentication** | User login/registration (Email/Password) |
| **Cloud Firestore** | NoSQL database for user data and workouts |
| **Google Gemini AI** | AI-powered fitness coaching |

### UI Components
| Package | Purpose |
|---------|---------|
| expo-linear-gradient | Gradient backgrounds |
| @expo/vector-icons | Icon library (Ionicons) |
| @react-native-picker/picker | Dropdown pickers |
| react-native-safe-area-context | Safe area handling |

### Storage & Notifications
| Package | Purpose |
|---------|---------|
| @react-native-async-storage/async-storage | Local storage |
| expo-notifications | Push notifications |

---

## Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        MOBILE APP (Expo/React Native)           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Screens   │  │  Contexts   │  │  Services   │              │
│  │  ─────────  │  │  ─────────  │  │  ─────────  │              │
│  │ • Auth      │  │ • AuthCtx   │  │ • Workout   │              │
│  │ • Home      │  │ • UserCtx   │  │ • AICoach   │              │
│  │ • Workout   │  │             │  │ • Notif.    │              │
│  │ • Stats     │  │             │  │             │              │
│  │ • AICoach   │  │             │  │             │              │
│  │ • Profile   │  │             │  │             │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         FIREBASE BACKEND                        │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐              ┌─────────────────┐           │
│  │  Authentication │              │ Cloud Firestore │           │
│  │  ─────────────  │              │  ─────────────  │           │
│  │ • Email/Pass    │              │ • users         │           │
│  │ • Session Mgmt  │              │ • workouts      │           │
│  └─────────────────┘              └─────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     GOOGLE GEMINI AI API                        │
│  • Personalized workout advice                                  │
│  • Diet plans                                                   │
│  • Motivational messages                                        │
│  • Fitness Q&A                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Component Architecture

```
App.js
├── AuthProvider (Authentication Context)
│   └── UserProvider (User Data Context)
│       └── NavigationContainer
│           └── Stack.Navigator
│               ├── AuthScreen (if not logged in)
│               ├── OnboardingScreen (if no profile)
│               └── MainTabNavigator (if authenticated)
│                   ├── HomeScreen
│                   ├── WorkoutScreen
│                   ├── StatsScreen
│                   ├── AICoachScreen
│                   └── ProfileScreen
```

---

## Database Schema

### Firestore Collections

#### `users` Collection
```javascript
{
  // User Identity
  uid: "string",           // Firebase Auth UID
  name: "string",          // Display name
  age: number,             // Age in years
  gender: "string",        // "male" | "female" | "other"
  
  // Physical Data
  height: number,          // Height in cm
  weight: number,          // Weight in kg
  bmi: number,             // Calculated BMI
  bmiCategory: "string",   // "underweight" | "normal" | "overweight" | "obese"
  
  // Fitness Preferences
  fitnessGoal: "string",   // "Fat Loss" | "Muscle Gain" | "Endurance" | "General Fitness"
  activityLevel: "string", // "Beginner" | "Intermediate" | "Advanced"
  
  // Progression System
  level: number,           // Current level (1-100)
  currentXp: number,       // XP in current level
  xpToNextLevel: number,   // XP needed to level up
  availableStatPoints: number,  // Unassigned stat points
  
  // Stats
  stats: {
    STR: number,           // Strength
    END: number,           // Endurance
    AGI: number,           // Agility
    VIT: number,           // Vitality
    FOC: number            // Focus
  },
  
  // Streak System
  currentStreak: number,   // Current consecutive days
  longestStreak: number,   // Best streak achieved
  lastWorkoutDate: Timestamp,
  
  // Penalties
  penaltyWorkouts: [],     // Pending penalty workouts
  
  // Timestamps
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

#### `workouts` Collection
```javascript
{
  id: "string",            // Document ID
  userId: "string",        // Reference to user
  title: "string",         // Workout title
  description: "string",   // Workout description
  
  // Exercises Array
  exercises: [{
    name: "string",        // "pushups", "squats", etc.
    type: "string",        // "reps" | "time"
    targetValue: number,   // Target reps or seconds
    completedValue: number,// Actual completed
    xpReward: number,      // XP for this exercise
    difficulty: "string",  // "easy" | "medium" | "hard"
    description: "string"
  }],
  
  // Workout Info
  totalXpReward: number,   // Total XP possible
  estimatedDuration: number, // Minutes
  difficulty: "string",    // Overall difficulty
  category: "string",      // "strength" | "cardio" | "penalty"
  
  // Status
  status: "string",        // "pending" | "in_progress" | "completed"
  scheduledFor: Timestamp,
  completedAt: Timestamp,
  completionPercentage: number
}
```

---

## Core Algorithms & Architecture

### 1. Machine Learning & Recommendation Engine (Dynamic Heuristics)
While deep-learning neural networks require mass datasets for training, AwakenFit utilizes a **Procedural Heuristic Recommendation Algorithm** for daily workout generation. The engine maps live user telemetry (Level, BMI, Activity Level, and objective markers) and routes it through an exponential scaling matrix to dynamically generate tailored exercise constraints in real-time.

### 2. Retrieval-Augmented Generation (RAG) Pipeline
The application features a specialized AI Coach powered by **Google Gemini 1.5-Flash**. To prevent LLM hallucination, a lightweight **RAG architecture** maps structured retrieval data (`exerciseDatabase.js`) directly into the contextual prompt window, forcing the Generative AI to strictly synthesize workout plans using only the 28 natively supported application nodes.

### 3. Level & XP System

```javascript
// XP required for next level (exponential scaling)
xpForLevel(level) = round(100 × level × 1.15)

// Example progression:
// Level 1 → 2: 115 XP
// Level 10 → 11: 1,150 XP
// Level 50 → 51: 5,750 XP
```

**Level Up Algorithm:**
```
1. Add XP to current XP pool
2. WHILE currentXP >= xpToNextLevel AND level < 100:
   a. currentXP = currentXP - xpToNextLevel
   b. level = level + 1
   c. availableStatPoints += 2
   d. Recalculate xpToNextLevel
3. Update user profile in Firestore
```

### 2. Workout Generation Algorithm

```
generateDailyWorkout(userProfile):
  1. SELECT exercises based on fitnessGoal:
     - Fat Loss: burpees, jumping_jacks, mountain_climbers, running
     - Muscle Gain: pullups, pushups, lunges, situps
     - Endurance: running, jumping_jacks, burpees, mountain_climbers
     - General: mixed exercises
  
  2. DETERMINE exercise count based on level:
     - Level 1-19: 4 exercises
     - Level 20-49: 5 exercises
     - Level 50+: 6 exercises
  
  3. SCALE each exercise:
     scaledValue = baseValue × levelMultiplier × activityMultiplier
     
     WHERE:
     - levelMultiplier = 1 + (level - 1) × 0.05
     - activityMultiplier = 0.7 (Beginner) | 1.0 (Intermediate) | 1.3 (Advanced)
  
  4. CALCULATE XP for each exercise:
     xp = baseXP × (scaledValue / 10) + (level × 0.5)
  
  5. CREATE workout with total XP and duration
  6. SAVE to Firestore
```

### 3. Streak & XP Bonus System

```
calculateXpReward(workout, completionPercentage, currentStreak):
  baseXP = workout.totalXpReward
  
  // Completion multiplier (0.0 - 1.0)
  completionMultiplier = completionPercentage
  
  // Streak bonus: 10% per day, max 500% (50 days)
  streakBonus = min(currentStreak × 0.10, 5.0)
  
  totalXP = round(baseXP × completionMultiplier × (1 + streakBonus))
  
  RETURN totalXP
```

### 4. BMI Calculation

```
BMI = weight(kg) / height(m)²

Categories:
- Underweight: BMI < 18.5
- Normal: 18.5 ≤ BMI < 25
- Overweight: 25 ≤ BMI < 30
- Obese: BMI ≥ 30
```

---

## Application Flow

### User Journey Flowchart

```
                    ┌──────────────┐
                    │   App Start  │
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ Firebase Init│
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
              ┌─────┤ User Logged  ├─────┐
              │     │     In?      │     │
              │ No  └──────────────┘ Yes │
              ▼                          ▼
       ┌──────────────┐          ┌──────────────┐
       │  AuthScreen  │          │   Profile    │
       │  ──────────  │          │   Exists?    │
       │ • Sign In    │          └──────┬───────┘
       │ • Register   │                 │
       └──────┬───────┘          ┌──────┴──────┐
              │                  │ No          │ Yes
              │                  ▼             ▼
              │         ┌──────────────┐ ┌──────────────┐
              │         │  Onboarding  │ │   Main App   │
              │         │  ──────────  │ │  ──────────  │
              │         │ • Name       │ │ • Home       │
              │         │ • Age        │ │ • Workout    │
              │         │ • Height     │ │ • Stats      │
              │         │ • Weight     │ │ • AI Coach   │
              │         │ • Goals      │ │ • Profile    │
              │         └──────────────┘ └──────────────┘
              │                 │                │
              └─────────────────┴────────────────┘
```

### Workout Execution Flow

```
┌─────────────────┐
│ Start Workout   │
└────────┬────────┘
         ▼
┌─────────────────┐
│ Display First   │
│    Exercise     │◄──────────────────────┐
└────────┬────────┘                       │
         ▼                                │
   ┌───────────┐                          │
   │ Rep-based │                          │
   │ or Time?  │                          │
   └─────┬─────┘                          │
    ┌────┴────┐                           │
    │         │                           │
    ▼         ▼                           │
┌───────┐ ┌───────┐                       │
│ Reps  │ │ Timer │                       │
│Counter│ │Display│                       │
└───┬───┘ └───┬───┘                       │
    │         │                           │
    └────┬────┘                           │
         ▼                                │
┌─────────────────┐                       │
│ Mark Complete   │                       │
│ Calculate XP    │                       │
└────────┬────────┘                       │
         ▼                                │
   ┌───────────┐     Yes                  │
   │   More    ├──────────────────────────┘
   │Exercises? │
   └─────┬─────┘
         │ No
         ▼
┌─────────────────┐
│ Complete Screen │
│ • Total XP      │
│ • Level Up?     │
│ • Streak Update │
└─────────────────┘
```

---

## Project Structure

```
Fitness Application/
├── App.js                    # Main entry point
├── app.json                  # Expo configuration
├── babel.config.js           # Babel configuration
├── package.json              # Dependencies
├── index.js                  # App registry
│
├── assets/                   # Images, fonts, icons
│   ├── icon.png
│   ├── splash.png
│   └── adaptive-icon.png
│
└── src/
    ├── config/
    │   └── firebase.js       # Firebase initialization
    │
    ├── constants/
    │   └── AppConstants.js   # App-wide constants
    │
    ├── contexts/
    │   ├── AuthContext.js    # Authentication state
    │   └── UserContext.js    # User profile state
    │
    ├── models/
    │   ├── UserModel.js      # User data model
    │   └── WorkoutModel.js   # Workout data model
    │
    ├── navigation/
    │   └── MainTabNavigator.js  # Tab navigation
    │
    ├── screens/
    │   ├── AICoachScreen.js  # AI chat interface
    │   ├── AuthScreen.js     # Login/Register
    │   ├── HomeScreen.js     # Dashboard
    │   ├── LoadingScreen.js  # Loading state
    │   ├── OnboardingScreen.js # New user setup
    │   ├── ProfileScreen.js  # User profile
    │   ├── StatsScreen.js    # Statistics
    │   └── WorkoutScreen.js  # Workout execution
    │
    ├── services/
    │   ├── AICoachService.js     # Gemini AI integration
    │   ├── NotificationService.js # Push notifications
    │   └── WorkoutService.js     # Workout generation
    │
    └── components/
        └── ErrorBoundary.js  # Error handling
```

---

## Setup Guide

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on mobile device
- Firebase project

### Installation Steps

```bash
# 1. Clone the repository
git clone <repository-url>
cd "Fitness Application"

# 2. Install dependencies
npm install

# 3. Start development server
npx expo start -c

# 4. Scan QR code with Expo Go app
```

### Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password
3. Enable **Cloud Firestore**
4. Create required Firestore indexes (links provided in error messages)
5. Update `src/config/firebase.js` with your config

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /workouts/{workoutId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
  }
}
```

### Environment Variables

For production, move sensitive keys to environment variables:
- `GEMINI_API_KEY` - Google Gemini API key
- Firebase config should use `expo-constants` for secure storage

---

## Key Features Summary

| Feature | Description |
|---------|-------------|
| **Email Auth** | Secure authentication via Firebase |
| **Profile System** | BMI calculation, fitness goals, activity level |
| **Leveling** | XP-based progression with stat points |
| **Dynamic Workouts** | AI-scaled exercises based on user profile |
| **Streak Tracking** | Consecutive day bonuses for XP |
| **AI Coach** | Personalized advice via Gemini AI |
| **Penalty System** | Extra workouts for missed days |
| **Stats Tracking** | RPG-style attribute system |

---

## Version Info

- **App Version**: 1.0.0
- **Expo SDK**: 54.0.0
- **React Native**: 0.81.5
- **Last Updated**: January 2026

---

*This documentation is for educational and development purposes.*
