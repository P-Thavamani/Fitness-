import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_button.dart';
import '../../widgets/system_text_field.dart';
import '../onboarding/onboarding_screen.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();
  bool _obscurePassword = true;
  bool _obscureConfirmPassword = true;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  Future<void> _register() async {
    if (!_formKey.currentState!.validate()) return;

    final authController = Provider.of<AuthController>(context, listen: false);
    
    bool success = await authController.registerWithEmail(
      _emailController.text.trim(),
      _passwordController.text,
    );

    if (success && mounted) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (context) => const OnboardingScreen()),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.darkBackground,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: AppTheme.primaryBlue),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: Container(
        decoration: BoxDecoration(
          gradient: RadialGradient(
            center: Alignment.topCenter,
            radius: 1.5,
            colors: [
              AppTheme.primaryBlue.withOpacity(0.05),
              AppTheme.darkBackground,
            ],
          ),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Consumer<AuthController>(
              builder: (context, authController, child) {
                return Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Spacer(),
                      
                      // Header
                      Column(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(20),
                            decoration: AppTheme.systemPanelDecoration,
                            child: Icon(
                              Icons.person_add,
                              size: 60,
                              color: AppTheme.primaryBlue,
                            ),
                          ).animate().scale(duration: 800.ms, curve: Curves.elasticOut),
                          
                          const SizedBox(height: 24),
                          
                          Text(
                            'CREATE ACCOUNT',
                            style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                              letterSpacing: 4,
                            ),
                          ).animate().fadeIn(delay: 300.ms).slideY(begin: 0.3),
                          
                          const SizedBox(height: 8),
                          
                          Text(
                            'JOIN THE SYSTEM',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: AppTheme.mutedText,
                              letterSpacing: 2,
                            ),
                          ).animate().fadeIn(delay: 500.ms),
                        ],
                      ),
                      
                      const SizedBox(height: 48),
                      
                      // Registration Form
                      Column(
                        children: [
                          SystemTextField(
                            controller: _emailController,
                            label: 'EMAIL ADDRESS',
                            keyboardType: TextInputType.emailAddress,
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return 'Email is required';
                              }
                              if (!RegExp(r'^[^@]+@[^@]+\.[^@]+').hasMatch(value)) {
                                return 'Invalid email format';
                              }
                              return null;
                            },
                          ).animate().fadeIn(delay: 700.ms).slideX(begin: -0.3),
                          
                          const SizedBox(height: 16),
                          
                          SystemTextField(
                            controller: _passwordController,
                            label: 'PASSWORD',
                            obscureText: _obscurePassword,
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePassword ? Icons.visibility : Icons.visibility_off,
                                color: AppTheme.mutedText,
                              ),
                              onPressed: () {
                                setState(() {
                                  _obscurePassword = !_obscurePassword;
                                });
                              },
                            ),
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return 'Password is required';
                              }
                              if (value.length < 6) {
                                return 'Password must be at least 6 characters';
                              }
                              return null;
                            },
                          ).animate().fadeIn(delay: 800.ms).slideX(begin: -0.3),
                          
                          const SizedBox(height: 16),
                          
                          SystemTextField(
                            controller: _confirmPasswordController,
                            label: 'CONFIRM PASSWORD',
                            obscureText: _obscureConfirmPassword,
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscureConfirmPassword ? Icons.visibility : Icons.visibility_off,
                                color: AppTheme.mutedText,
                              ),
                              onPressed: () {
                                setState(() {
                                  _obscureConfirmPassword = !_obscureConfirmPassword;
                                });
                              },
                            ),
                            validator: (value) {
                              if (value == null || value.isEmpty) {
                                return 'Please confirm your password';
                              }
                              if (value != _passwordController.text) {
                                return 'Passwords do not match';
                              }
                              return null;
                            },
                          ).animate().fadeIn(delay: 900.ms).slideX(begin: -0.3),
                          
                          const SizedBox(height: 32),
                          
                          SystemButton(
                            text: 'CREATE ACCOUNT',
                            onPressed: authController.isLoading ? null : _register,
                            isLoading: authController.isLoading,
                          ).animate().fadeIn(delay: 1000.ms).scale(begin: const Offset(0.8, 0.8)),
                        ],
                      ),
                      
                      const Spacer(),
                      
                      // Error Message
                      if (authController.errorMessage != null)
                        Container(
                          padding: const EdgeInsets.all(16),
                          margin: const EdgeInsets.only(bottom: 16),
                          decoration: BoxDecoration(
                            color: AppTheme.dangerRed.withOpacity(0.1),
                            border: Border.all(color: AppTheme.dangerRed),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.error_outline, color: AppTheme.dangerRed),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  authController.errorMessage!,
                                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    color: AppTheme.dangerRed,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ).animate().shake(),
                      
                      // Login Link
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            'ALREADY HAVE AN ACCOUNT? ',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: AppTheme.mutedText,
                            ),
                          ),
                          GestureDetector(
                            onTap: () => Navigator.of(context).pop(),
                            child: Text(
                              'SIGN IN',
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                color: AppTheme.primaryBlue,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ).animate().fadeIn(delay: 1100.ms),
                    ],
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}