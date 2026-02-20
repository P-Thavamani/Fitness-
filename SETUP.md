# AwakenFit - Setup Instructions

## Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI** (installed globally or via npx)
- **Firebase Project** (already configured)
- **Gemini API Key** (already configured)
- **Mobile Device** with Expo Go app OR Android/iOS emulator

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm start
```

This will start the Expo development server. You can then:
- Scan the QR code with Expo Go app (Android/iOS)
- Press `a` to open in Android emulator
- Press `i` to open in iOS simulator
- Press `w` to open in web browser

### 3. Run on Specific Platform

```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## Firebase Configuration

### Firestore Security Rules

The app requires specific Firestore security rules to function properly. Set these in the Firebase Console:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `system-fitness-7a007`
3. Navigate to **Firestore Database** → **Rules**
4. Replace with the following rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Workouts collection - users can only access their own workouts
    match /workouts/{workoutId} {
      allow read: if request.auth != null && 
        resource.data.userId == request.auth.uid;
      allow write: if request.auth != null && 
        request.resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && 
        request.resource.data.userId == request.auth.uid;
    }
  }
}
```

5. Click **Publish**

### Firebase Authentication

Email/Password authentication is already enabled for this project. No additional configuration needed.

## Project Structure

```
src/
├── components/       # Reusable components (ErrorBoundary)
├── config/          # Firebase configuration
├── constants/       # App constants and settings
├── contexts/        # React contexts (Auth, User)
├── models/          # Data models (User, Workout)
├── navigation/      # Navigation setup
├── screens/         # App screens
└── services/        # API services (AI Coach, Workout, Notifications)
```

## Features

### ✅ Implemented

- **Authentication**: Email/Password sign-in and registration
- **User Onboarding**: Complete profile setup with BMI calculation
- **Level System**: XP-based progression (Level 1-100)
- **Dynamic Workout Generation**: Workouts adapt to user level, BMI, and goals
- **Workout Execution**: Real-time exercise tracking with timer
- **XP & Level-Up**: Automatic XP calculation and level progression
- **Stat System**: STR, END, AGI, VIT, FOC progression
- **Streak System**: Daily workout streaks with XP multipliers
- **AI Coach**: Gemini-powered fitness advisor
- **Push Notifications**: Daily reminders and missed workout warnings
- **Solo Leveling UI**: Dark theme with system-style panels

### 🎮 Core Mechanics

**XP Formula:**
```
Base XP × Completion % × (1 + Streak Bonus)
Streak Bonus = min(streak × 0.1, 5.0)  // 10% per day, max 50 days
```

**Level Scaling:**
```
XP Required = 100 × (level × 1.15)
```

**Workout Difficulty:**
- Level 1-10: Easy (foundation training)
- Level 11-30: Medium (intermediate protocol)
- Level 31-60: Hard (advanced training)
- Level 61-100: Extreme (elite hunter protocol)

**Stat Points:**
- 2 stat points awarded per level-up
- Can be allocated to: STR, END, AGI, VIT, FOC

## Customization

### Modify Workout Exercises

Edit `src/services/WorkoutService.js`:
- Add new exercises to `_selectExercisesForGoal()`
- Modify XP values in `src/constants/AppConstants.js`
- Adjust difficulty scaling in `_scaleRepsForLevel()`

### Modify Level System

Edit `src/constants/AppConstants.js`:
- `MAX_LEVEL`: Maximum level (default: 100)
- `BASE_XP_PER_LEVEL`: Base XP required (default: 100)
- `XP_MULTIPLIER`: Exponential scaling (default: 1.15)
- `STAT_POINTS_PER_LEVEL`: Points per level (default: 2)

### Modify Streak System

Edit `src/constants/AppConstants.js`:
- `STREAK_MULTIPLIER`: Bonus per day (default: 0.1 = 10%)
- `MAX_STREAK_BONUS`: Maximum streak days (default: 50)

### Modify AI Coach

Edit `src/services/AICoachService.js`:
- Customize prompt templates
- Modify system personality
- Add new AI features

### Modify Notifications

Edit `src/services/NotificationService.js`:
- Change notification times
- Customize notification messages
- Add new notification types

## Troubleshooting

### Common Issues

**1. Firebase initialization error**
- Ensure `google-services.json` is in the project root
- Check Firebase configuration in `src/config/firebase.js`
- Verify Firebase project is active in console

**2. "Firestore permission denied"**
- Set up Firestore security rules (see above)
- Ensure user is authenticated before accessing Firestore
- Check that userId matches auth.uid

**3. Notifications not working**
- Notifications require physical device or emulator with Google Play Services
- Check notification permissions in device settings
- Ensure `expo-notifications` is properly installed

**4. App crashes on startup**
- Run `npm install` to ensure all dependencies are installed
- Clear cache: `npx expo start -c`
- Check console for error messages

**5. Workout not generating**
- Check Firestore security rules
- Verify user profile exists in Firestore
- Check console for error messages

### Debug Commands

```bash
# Clear Expo cache and restart
npx expo start -c

# Check for dependency issues
npm install

# View detailed logs
npx expo start --dev-client

# Reset Metro bundler
npx expo start --clear
```

## Testing

### Manual Testing Checklist

- [ ] Register new account
- [ ] Complete onboarding
- [ ] View home screen with stats
- [ ] Generate daily workout
- [ ] Complete workout and earn XP
- [ ] Check for level-up
- [ ] View stats screen
- [ ] Ask AI Coach a question
- [ ] Update profile
- [ ] Logout and login again

### Test Different Scenarios

1. **New User Flow**: Register → Onboarding → Home
2. **Workout Flow**: Generate → Execute → Complete → XP Award
3. **Level-Up**: Complete workouts until level-up triggers
4. **Streak**: Complete workouts on consecutive days
5. **AI Coach**: Ask questions, generate diet plan

## Production Deployment

### Security Checklist

- [ ] Move API keys to environment variables
- [ ] Enable Firebase App Check
- [ ] Review Firestore security rules
- [ ] Enable rate limiting for AI Coach
- [ ] Add input validation
- [ ] Enable crash reporting (Sentry, etc.)

### Build for Production

```bash
# Android APK
eas build --platform android

# iOS IPA
eas build --platform ios

# Note: Requires Expo Application Services (EAS) account
```

## API Keys & Environment Variables

**Current Configuration:**
- Firebase: Configured in `src/config/firebase.js`
- Gemini AI: Hardcoded in `src/constants/AppConstants.js`

**For Production:**
Move sensitive keys to `.env` file and use `expo-constants`:

```env
FIREBASE_API_KEY=your_key_here
GEMINI_API_KEY=your_key_here
```

## Support

For issues:
1. Check this documentation
2. Review error messages in console
3. Check Firebase Console for backend errors
4. Verify Firestore security rules are set correctly

## Tech Stack

- **Frontend**: React Native 0.81.5
- **Framework**: Expo SDK 54
- **Backend**: Firebase (Auth + Firestore)
- **AI**: Google Gemini API
- **Navigation**: React Navigation 6
- **Notifications**: expo-notifications

---

**AwakenFit** - Solo Leveling Inspired Fitness Application  
Built with React Native, Expo, Firebase, and Gemini AI