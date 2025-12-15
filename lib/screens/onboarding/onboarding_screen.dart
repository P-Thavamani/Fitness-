import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../core/constants/app_constants.dart';
import '../../widgets/system_button.dart';
import '../../widgets/system_text_field.dart';
import '../home/home_screen.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _ageController = TextEditingController();
  final _heightController = TextEditingController();
  final _weightController = TextEditingController();
  
  String _selectedGender = 'Male';
  String _selectedGoal = AppConstants.fitnessGoals.first;
  String _selectedActivityLevel = AppConstants.activityLevels.first;

  @override
  void dispose() {
    _nameController.dispose();
    _ageController.dispose();
    _heightController.dispose();
    _weightController.dispose();
    super.dispose();
  }

  Future<void> _completeOnboarding() async {
    if (!_formKey.currentState!.validate()) return;

    final authController = Provider.of<AuthController>(context, listen: false);
    
    bool success = await authController.createUserProfile(
      name: _nameController.text.trim(),
      age: int.parse(_ageController.text),
      gender: _selectedGender,
      height: double.parse(_heightController.text),
      weight: double.parse(_weightController.text),
      fitnessGoal: _selectedGoal,
      activityLevel: _selectedActivityLevel,
    );

    if (success && mounted) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (context) => const HomeScreen()),
      );
    }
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
                  child: SingleChildScrollView(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const SizedBox(height: 20),
                        
                        // Header
                        Column(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(20),
                              decoration: AppTheme.systemPanelDecoration,
                              child: Icon(
                                Icons.person_outline,
                                size: 60,
                                color: AppTheme.primaryBlue,
                              ),
                            ).animate().scale(duration: 800.ms, curve: Curves.elasticOut),
                            
                            const SizedBox(height: 24),
                            
                            Text(
                              'SYSTEM INITIALIZATION',
                              style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                                fontSize: 28,
                                letterSpacing: 3,
                              ),
                            ).animate().fadeIn(delay: 300.ms).slideY(begin: 0.3),
                            
                            const SizedBox(height: 8),
                            
                            Text(
                              'CONFIGURE USER PARAMETERS',
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                color: AppTheme.mutedText,
                                letterSpacing: 2,
                              ),
                            ).animate().fadeIn(delay: 500.ms),
                          ],
                        ),
                        
                        const SizedBox(height: 40),
                        
                        // Form Fields
                        Column(
                          children: [
                            // Name
                            SystemTextField(
                              controller: _nameController,
                              label: 'HUNTER NAME',
                              validator: (value) {
                                if (value == null || value.isEmpty) {
                                  return 'Name is required';
                                }
                                return null;
                              },
                            ).animate().fadeIn(delay: 700.ms).slideX(begin: -0.3),
                            
                            const SizedBox(height: 20),
                            
                            // Age and Gender Row
                            Row(
                              children: [
                                Expanded(
                                  child: SystemTextField(
                                    controller: _ageController,
                                    label: 'AGE',
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value == null || value.isEmpty) {
                                        return 'Age is required';
                                      }
                                      int? age = int.tryParse(value);
                                      if (age == null || age < 13 || age > 100) {
                                        return 'Invalid age (13-100)';
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                                const SizedBox(width: 16),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'GENDER',
                                        style: Theme.of(context).textTheme.labelLarge?.copyWith(
                                          color: AppTheme.primaryBlue,
                                          letterSpacing: 1,
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 16),
                                        decoration: BoxDecoration(
                                          color: AppTheme.panelBackground,
                                          border: Border.all(color: AppTheme.borderGlow),
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        child: DropdownButtonHideUnderline(
                                          child: DropdownButton<String>(
                                            value: _selectedGender,
                                            isExpanded: true,
                                            dropdownColor: AppTheme.panelBackground,
                                            style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                                              color: AppTheme.primaryText,
                                            ),
                                            items: ['Male', 'Female', 'Other'].map((gender) {
                                              return DropdownMenuItem(
                                                value: gender,
                                                child: Text(gender),
                                              );
                                            }).toList(),
                                            onChanged: (value) {
                                              setState(() {
                                                _selectedGender = value!;
                                              });
                                            },
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ).animate().fadeIn(delay: 800.ms).slideX(begin: -0.3),
                            
                            const SizedBox(height: 20),
                            
                            // Height and Weight Row
                            Row(
                              children: [
                                Expanded(
                                  child: SystemTextField(
                                    controller: _heightController,
                                    label: 'HEIGHT (CM)',
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value == null || value.isEmpty) {
                                        return 'Height is required';
                                      }
                                      double? height = double.tryParse(value);
                                      if (height == null || height < 100 || height > 250) {
                                        return 'Invalid height (100-250cm)';
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                                const SizedBox(width: 16),
                                Expanded(
                                  child: SystemTextField(
                                    controller: _weightController,
                                    label: 'WEIGHT (KG)',
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value == null || value.isEmpty) {
                                        return 'Weight is required';
                                      }
                                      double? weight = double.tryParse(value);
                                      if (weight == null || weight < 30 || weight > 300) {
                                        return 'Invalid weight (30-300kg)';
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                              ],
                            ).animate().fadeIn(delay: 900.ms).slideX(begin: -0.3),
                            
                            const SizedBox(height: 20),
                            
                            // Fitness Goal
                            _buildDropdownField(
                              'FITNESS OBJECTIVE',
                              _selectedGoal,
                              AppConstants.fitnessGoals,
                              (value) => setState(() => _selectedGoal = value!),
                            ).animate().fadeIn(delay: 1000.ms).slideX(begin: -0.3),
                            
                            const SizedBox(height: 20),
                            
                            // Activity Level
                            _buildDropdownField(
                              'CURRENT LEVEL',
                              _selectedActivityLevel,
                              AppConstants.activityLevels,
                              (value) => setState(() => _selectedActivityLevel = value!),
                            ).animate().fadeIn(delay: 1100.ms).slideX(begin: -0.3),
                            
                            const SizedBox(height: 40),
                            
                            SystemButton(
                              text: 'INITIALIZE SYSTEM',
                              onPressed: authController.isLoading ? null : _completeOnboarding,
                              isLoading: authController.isLoading,
                            ).animate().fadeIn(delay: 1200.ms).scale(begin: const Offset(0.8, 0.8)),
                          ],
                        ),
                        
                        const SizedBox(height: 20),
                        
                        // Error Message
                        if (authController.errorMessage != null)
                          Container(
                            padding: const EdgeInsets.all(16),
                            margin: const EdgeInsets.only(top: 16),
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
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildDropdownField(
    String label,
    String value,
    List<String> items,
    void Function(String?) onChanged,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: Theme.of(context).textTheme.labelLarge?.copyWith(
            color: AppTheme.primaryBlue,
            letterSpacing: 1,
          ),
        ),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: AppTheme.panelBackground,
            border: Border.all(color: AppTheme.borderGlow),
            borderRadius: BorderRadius.circular(8),
            boxShadow: [
              BoxShadow(
                color: AppTheme.primaryBlue.withOpacity(0.1),
                blurRadius: 4,
                spreadRadius: 1,
              ),
            ],
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: value,
              isExpanded: true,
              dropdownColor: AppTheme.panelBackground,
              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                color: AppTheme.primaryText,
              ),
              items: items.map((item) {
                return DropdownMenuItem(
                  value: item,
                  child: Text(item),
                );
              }).toList(),
              onChanged: onChanged,
            ),
          ),
        ),
      ],
    );
  }
}