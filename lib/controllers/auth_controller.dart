import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../services/auth_service.dart';
import '../services/user_service.dart';
import '../models/user_model.dart';

class AuthController extends ChangeNotifier {
  final AuthService _authService = AuthService();
  final UserService _userService = UserService();

  User? _currentUser;
  UserModel? _userProfile;
  bool _isLoading = false;
  String? _errorMessage;

  // Getters
  User? get currentUser => _currentUser;
  UserModel? get userProfile => _userProfile;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  bool get isAuthenticated => _currentUser != null;
  bool get hasProfile => _userProfile != null;

  AuthController() {
    _initializeAuth();
  }

  // Initialize authentication state
  void _initializeAuth() {
    _authService.authStateChanges.listen((User? user) async {
      _currentUser = user;
      
      if (user != null) {
        await _loadUserProfile(user.uid);
      } else {
        _userProfile = null;
      }
      
      notifyListeners();
    });
  }

  // Load user profile
  Future<void> _loadUserProfile(String uid) async {
    try {
      _userProfile = await _userService.getUserProfile(uid);
    } catch (e) {
      _errorMessage = 'Failed to load user profile: $e';
    }
  }

  // Sign in with email and password
  Future<bool> signInWithEmail(String email, String password) async {
    _setLoading(true);
    _clearError();

    try {
      UserCredential? result = await _authService.signInWithEmail(email, password);
      
      if (result?.user != null) {
        await _loadUserProfile(result!.user!.uid);
        _setLoading(false);
        return true;
      }
      
      _setError('Sign in failed');
      _setLoading(false);
      return false;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Register with email and password
  Future<bool> registerWithEmail(String email, String password) async {
    _setLoading(true);
    _clearError();

    try {
      UserCredential? result = await _authService.registerWithEmail(email, password);
      
      if (result?.user != null) {
        _setLoading(false);
        return true;
      }
      
      _setError('Registration failed');
      _setLoading(false);
      return false;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Sign in with Google
  Future<bool> signInWithGoogle() async {
    _setLoading(true);
    _clearError();

    try {
      UserCredential? result = await _authService.signInWithGoogle();
      
      if (result?.user != null) {
        await _loadUserProfile(result!.user!.uid);
        _setLoading(false);
        return true;
      }
      
      _setError('Google sign in failed');
      _setLoading(false);
      return false;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Create user profile (onboarding)
  Future<bool> createUserProfile({
    required String name,
    required int age,
    required String gender,
    required double height,
    required double weight,
    required String fitnessGoal,
    required String activityLevel,
  }) async {
    if (_currentUser == null) {
      _setError('No authenticated user');
      return false;
    }

    _setLoading(true);
    _clearError();

    try {
      // Calculate BMI and category
      double bmi = UserModel.calculateBmi(weight, height);
      String bmiCategory = UserModel.getBmiCategory(bmi);

      // Create user profile
      UserModel newUser = UserModel(
        uid: _currentUser!.uid,
        name: name,
        age: age,
        gender: gender,
        height: height,
        weight: weight,
        fitnessGoal: fitnessGoal,
        activityLevel: activityLevel,
        bmi: bmi,
        bmiCategory: bmiCategory,
      );

      await _userService.createUserProfile(newUser);
      _userProfile = newUser;
      
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Update user profile
  Future<bool> updateUserProfile(UserModel updatedUser) async {
    _setLoading(true);
    _clearError();

    try {
      await _userService.updateUserProfile(updatedUser);
      _userProfile = updatedUser;
      
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Sign out
  Future<void> signOut() async {
    _setLoading(true);
    _clearError();

    try {
      await _authService.signOut();
      _currentUser = null;
      _userProfile = null;
      _setLoading(false);
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
    }
  }

  // Reset password
  Future<bool> resetPassword(String email) async {
    _setLoading(true);
    _clearError();

    try {
      await _authService.resetPassword(email);
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Delete account
  Future<bool> deleteAccount() async {
    _setLoading(true);
    _clearError();

    try {
      await _authService.deleteAccount();
      _currentUser = null;
      _userProfile = null;
      _setLoading(false);
      return true;
    } catch (e) {
      _setError(e.toString());
      _setLoading(false);
      return false;
    }
  }

  // Refresh user profile
  Future<void> refreshUserProfile() async {
    if (_currentUser != null) {
      await _loadUserProfile(_currentUser!.uid);
      notifyListeners();
    }
  }

  // Helper methods
  void _setLoading(bool loading) {
    _isLoading = loading;
    notifyListeners();
  }

  void _setError(String error) {
    _errorMessage = error;
    notifyListeners();
  }

  void _clearError() {
    _errorMessage = null;
  }

  // Clear error message
  void clearError() {
    _clearError();
    notifyListeners();
  }
}