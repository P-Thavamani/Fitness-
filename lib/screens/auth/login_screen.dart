import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_button.dart';
import '../../widgets/system_text_field.dart';
import '../onboarding/onboarding_screen.dart';
import '../home/home_screen.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _signInWithEmail() async {
    if (!_formKey.currentState!.validate()) return;

    final authController = Provider.of<AuthController>(context, listen: false);
    
    bool success = await authController.signInWithEmail(
      _emailController.text.trim(),
      _passwordController.text,
    );

    if (success && mounted) {
      _navigateToNextScreen(authController);
    }
  }

  Future<void> _signInWithGoogle() async {
    final authController = Provider.of<AuthController>(context, listen: false);
    
    bool success = await authController.signInWithGoogle();

    if (success && mounted) {
      _navigateToNextScreen(authController);
    }
  }

  void _navigateToNextScreen(AuthController authController) {
    Widget nextScreen = authController.hasProfile 
        ? const HomeScreen() 
        : const OnboardingScreen();
    
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (context) => nextScreen),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.darkBackground,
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
                      
                      // System Header
                      Column(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(20),
                            decoration: AppTheme.systemPanelDecoration,
                            child: Icon(
                              Icons.login,
                              size: 60,
                              color: AppTheme.primaryBlue,
                            ),
                          )
                              .animate()
                              .scale(duration: 800.ms, curve: Curves.elasticOut)
                              .then()
                              .shimmer(duration: 2000.ms),
                          
                          const SizedBox(height: 24),
                          
                          Text(
                            'SYSTEM ACCESS',
                            style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                              letterSpacing: 4,
                            ),
                          ).animate().fadeIn(delay: 300.ms).slideY(begin: 0.3),
                          
                          const SizedBox(height: 8),
                          
                          Text(
                            'AUTHENTICATION REQUIRED',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: AppTheme.mutedText,
                              letterSpacing: 2,
                            ),
                          ).animate().fadeIn(delay: 500.ms),
                        ],
                      ),
                      
                      const SizedBox(height: 48),
                      
                      // Login Form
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
                              return null;
                            },
                          ).animate().fadeIn(delay: 800.ms).slideX(begin: -0.3),
                          
                          const SizedBox(height: 24),
                          
                          SystemButton(
                            text: 'AUTHENTICATE',
                            onPressed: authController.isLoading ? null : _signInWithEmail,
                            isLoading: authController.isLoading,
                          ).animate().fadeIn(delay: 900.ms).scale(begin: const Offset(0.8, 0.8)),
                          
                          const SizedBox(height: 16),
                          
                          Row(
                            children: [
                              Expanded(child: Divider(color: AppTheme.borderGlow)),
                              Padding(
                                padding: const EdgeInsets.symmetric(horizontal: 16),
                                child: Text(
                                  'OR',
                                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    color: AppTheme.mutedText,
                                  ),
                                ),
                              ),
                              Expanded(child: Divider(color: AppTheme.borderGlow)),
                            ],
                          ).animate().fadeIn(delay: 1000.ms),
                          
                          const SizedBox(height: 16),
                          
                          SystemButton(
                            text: 'GOOGLE AUTHENTICATION',
                            onPressed: authController.isLoading ? null : _signInWithGoogle,
                            isSecondary: true,
                            icon: Icons.g_mobiledata,
                          ).animate().fadeIn(delay: 1100.ms).scale(begin: const Offset(0.8, 0.8)),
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
                      
                      // Register Link
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            'NEW USER? ',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: AppTheme.mutedText,
                            ),
                          ),
                          GestureDetector(
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute(builder: (context) => const RegisterScreen()),
                              );
                            },
                            child: Text(
                              'CREATE ACCOUNT',
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                color: AppTheme.primaryBlue,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ).animate().fadeIn(delay: 1200.ms),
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