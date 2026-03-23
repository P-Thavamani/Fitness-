# AwakenFit - Solo Leveling Inspired Fitness App

A React Native fitness application inspired by the "System" mechanics from Solo Leveling, built with Expo.

## Features

- **Level System**: Progress from Level 1 to 100 with XP-based advancement
- **Authentication**: Email/password and Google Sign-In
- **User Onboarding**: BMI calculation and fitness goal setting
- **AI Coach**: Personalized fitness advice using Gemini AI
- **Streak System**: Track workout consistency with bonuses
- **Stats Tracking**: Monitor your fitness attributes (STR, END, AGI, VIT, FOC)
- **Solo Leveling Theme**: Dark UI with system-like notifications

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Firebase (Authentication, Firestore)
- **AI**: Google Gemini API
- **Navigation**: React Navigation
- **Styling**: React Native StyleSheet with Linear Gradients

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Run on Device**
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - Or use `npm run android` / `npm run ios` for simulators

## Firebase Configuration

The app is configured with Firebase project `system-fitness-7a007`:
- Authentication enabled
- Firestore database
- Package name: `com.awakenfit.app`

## Machine Learning & AI Integration

The application utilizes two distinct Artificial Intelligence architectural models:
1. **Procedural Recommendation Subsystem**: Dynamically builds daily workout plans by passing live user telemetry (Level, Body stats, Strength metrics) through an exponential heuristic scaling algorithm without relying on a black-box neural network.
2. **Retrieval-Augmented Generation (RAG)**: Integrates the Google Gemini 1.5-Flash API for personalized fitness coaching. We natively inject a mathematically-bound subset of structured exercises (`exerciseDatabase.js`) directly into the LLM context window to eradicate hallucination and rigidly scale advice to the application's supported mechanics.

*(See `ARCHITECTURE.md` and `TECHNICAL_DOCUMENTATION.md` for algorithm details).*

## Project Structure

```
src/
├── config/          # Firebase configuration
├── constants/       # App constants and settings
├── contexts/        # React contexts (Auth, User)
├── models/          # Data models (User, Workout)
├── navigation/      # Navigation setup
├── screens/         # App screens
└── services/        # API services (AI Coach)
```

## Development Notes

- Converted from Flutter to React Native for better development experience
- Maintains all original Solo Leveling system mechanics
- Uses Expo for simplified development and deployment
- Firebase integration preserved from original Flutter version