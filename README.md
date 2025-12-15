# SYSTEM FITNESS - Solo Leveling Inspired Mobile App

A mobile fitness application that gamifies workouts using Solo Leveling's progression system mechanics.

## Core Features
- **SYSTEM-based leveling** (Level 1-100)
- **Dynamic workout generation** based on user stats
- **AI Coach** powered by Gemini API
- **Penalty system** for missed workouts
- **Real-time stat progression** (STR, END, AGI, VIT, FOC)
- **XP-based advancement** with streak multipliers

## Tech Stack
- **Frontend**: Flutter
- **Backend**: Firebase (Auth, Firestore, Cloud Functions)
- **AI**: Gemini API
- **Notifications**: Firebase Cloud Messaging

## Project Structure
```
lib/
├── core/           # Core utilities, constants, themes
├── models/         # Data models
├── services/       # Firebase, API services
├── controllers/    # State management
├── screens/        # UI screens
├── widgets/        # Reusable components
└── main.dart       # App entry point
```

## Getting Started
1. Clone repository
2. Run `flutter pub get`
3. Configure Firebase project
4. Add Gemini API key to environment
5. Run `flutter run`