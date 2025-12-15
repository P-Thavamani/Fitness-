# SYSTEM FITNESS - Setup Instructions

## Prerequisites

1. **Flutter SDK** (3.10.0 or higher)
2. **Firebase Project**
3. **Gemini API Key**
4. **Android Studio** / **Xcode** for mobile development

## Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project named "system-fitness"
3. Enable Google Analytics (optional)

### 2. Enable Authentication
1. Go to Authentication > Sign-in method
2. Enable **Email/Password**
3. Enable **Google** sign-in
4. Add your app's SHA-1 fingerprint for Android

### 3. Setup Firestore Database
1. Go to Firestore Database
2. Create database in **production mode**
3. Set up security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Workouts can only be accessed by the owner
    match /workouts/{workoutId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
  }
}
```

### 4. Configure Firebase for Flutter
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Install FlutterFire CLI: `dart pub global activate flutterfire_cli`
3. Run: `flutterfire configure`
4. Select your Firebase project
5. Select platforms (Android, iOS)

## Gemini AI Setup

### 1. Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the API key

### 2. Configure API Key
1. Open `lib/screens/ai_coach/ai_coach_screen.dart`
2. Replace `YOUR_GEMINI_API_KEY_HERE` with your actual API key
3. **IMPORTANT**: For production, use environment variables or secure storage

## Project Setup

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd system_fitness
flutter pub get
```

### 2. Android Configuration
1. Open `android/app/build.gradle`
2. Ensure `minSdkVersion` is 21 or higher
3. Add Google Services plugin (should be auto-configured by FlutterFire)

### 3. iOS Configuration
1. Open `ios/Runner.xcworkspace` in Xcode
2. Ensure iOS deployment target is 11.0 or higher
3. Add GoogleService-Info.plist (should be auto-configured by FlutterFire)

### 4. Update Firebase Configuration Files
Replace placeholder values in:
- `android/app/google-services.json`
- `ios/Runner/GoogleService-Info.plist`
- `lib/firebase_options.dart`

## Running the App

### 1. Development Mode
```bash
flutter run
```

### 2. Build for Production
```bash
# Android
flutter build apk --release

# iOS
flutter build ios --release
```

## Features Overview

### ✅ Implemented Features
- **Authentication**: Email/Password + Google Sign-In
- **User Onboarding**: Complete profile setup with BMI calculation
- **Level System**: XP-based progression (Level 1-100)
- **Workout Generation**: Dynamic workouts based on user profile
- **Workout Execution**: Real-time exercise tracking
- **Stat System**: STR, END, AGI, VIT, FOC progression
- **Streak System**: Daily workout streaks with multipliers
- **Penalty System**: Missed workout penalties
- **AI Coach**: Gemini-powered fitness advisor
- **Solo Leveling UI**: Dark theme with system-style panels

### 🔄 Core Mechanics
- **XP Formula**: Base XP × Level Multiplier × Streak Bonus
- **Level Scaling**: Exponential XP requirements (100 × 1.15^level)
- **Workout Difficulty**: Scales with user level and BMI
- **Stat Points**: 2 points per level up
- **Streak Bonus**: 10% per consecutive day (max 50 days)

### 📱 Screens
1. **Splash Screen**: System initialization animation
2. **Authentication**: Login/Register with system styling
3. **Onboarding**: Mandatory profile setup
4. **Home**: Status overview with stats and current quest
5. **Workout**: Quest management and execution
6. **AI Coach**: Gemini-powered fitness advisor
7. **Profile**: User stats and system information

## Customization

### 1. Workout Exercises
Edit `lib/services/workout_service.dart`:
- Add new exercises to `_selectExercisesForGoal()`
- Modify XP values in `AppConstants.workoutXpBase`
- Adjust difficulty scaling in `_scaleRepsForLevel()`

### 2. Level System
Edit `lib/core/constants/app_constants.dart`:
- Modify `baseXpPerLevel` and `xpMultiplier`
- Adjust `statPointsPerLevel`
- Change `maxLevel` (currently 100)

### 3. UI Theme
Edit `lib/core/theme/app_theme.dart`:
- Modify color scheme
- Adjust system panel styling
- Change fonts and animations

### 4. AI Coach Prompts
Edit `lib/services/ai_coach_service.dart`:
- Customize system personality
- Modify prompt templates
- Add new AI features

## Security Notes

### 🔒 Production Checklist
- [ ] Store API keys in environment variables
- [ ] Enable Firebase App Check
- [ ] Review Firestore security rules
- [ ] Enable Firebase Authentication security features
- [ ] Use ProGuard/R8 for Android release builds
- [ ] Enable iOS code signing for App Store

### 🛡️ Data Privacy
- User data is stored securely in Firestore
- Authentication handled by Firebase Auth
- No sensitive data stored locally
- GDPR compliant with user data deletion

## Troubleshooting

### Common Issues
1. **Firebase not initialized**: Ensure `Firebase.initializeApp()` is called in `main.dart`
2. **Google Sign-In fails**: Check SHA-1 fingerprint in Firebase console
3. **Gemini API errors**: Verify API key and quota limits
4. **Build failures**: Run `flutter clean` and `flutter pub get`

### Debug Commands
```bash
# Check Flutter doctor
flutter doctor

# Clean build cache
flutter clean

# Rebuild dependencies
flutter pub get

# Check Firebase configuration
flutterfire configure
```

## Support

For issues and questions:
1. Check Flutter documentation
2. Review Firebase documentation
3. Check Gemini AI documentation
4. Create GitHub issue with detailed error logs

---

**SYSTEM FITNESS** - Solo Leveling Inspired Fitness Application
Built with Flutter, Firebase, and Gemini AI