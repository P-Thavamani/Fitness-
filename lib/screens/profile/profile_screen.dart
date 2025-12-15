import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_panel.dart';
import '../../widgets/system_button.dart';
import '../../widgets/stat_display.dart';
import '../auth/login_screen.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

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
        title: Text(
          'HUNTER PROFILE',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            letterSpacing: 2,
          ),
        ),
        centerTitle: true,
        actions: [
          IconButton(
            icon: Icon(Icons.logout, color: AppTheme.dangerRed),
            onPressed: () => _showSignOutDialog(context),
          ),
        ],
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
        child: Consumer<AuthController>(
          builder: (context, authController, child) {
            final user = authController.userProfile;
            
            if (user == null) {
              return const Center(
                child: CircularProgressIndicator(
                  valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primaryBlue),
                ),
              );
            }

            return SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Profile Header
                  SystemPanel(
                    child: Column(
                      children: [
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(color: AppTheme.primaryBlue, width: 3),
                            boxShadow: [
                              BoxShadow(
                                color: AppTheme.primaryBlue.withOpacity(0.3),
                                blurRadius: 10,
                                spreadRadius: 2,
                              ),
                            ],
                          ),
                          child: Icon(
                            Icons.person,
                            size: 40,
                            color: AppTheme.primaryBlue,
                          ),
                        ).animate().scale(duration: 800.ms, curve: Curves.elasticOut),
                        
                        const SizedBox(height: 16),
                        
                        Text(
                          user.name.toUpperCase(),
                          style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                            color: AppTheme.primaryBlue,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 2,
                          ),
                        ).animate().fadeIn(delay: 300.ms),
                        
                        const SizedBox(height: 8),
                        
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              'LEVEL ${user.level}',
                              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                color: AppTheme.accentCyan,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Text(
                              'RANK: E',
                              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                color: AppTheme.mutedText,
                              ),
                            ),
                          ],
                        ).animate().fadeIn(delay: 500.ms),
                      ],
                    ),
                  ).animate().fadeIn(delay: 200.ms).slideY(begin: -0.3),
                  
                  const SizedBox(height: 20),
                  
                  // Stats Panel
                  SystemPanel(
                    title: 'HUNTER STATISTICS',
                    child: Column(
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: StatDisplay(
                                label: 'STR',
                                value: user.stats['STR'] ?? 10,
                                icon: Icons.fitness_center,
                              ),
                            ),
                            Expanded(
                              child: StatDisplay(
                                label: 'END',
                                value: user.stats['END'] ?? 10,
                                icon: Icons.favorite,
                              ),
                            ),
                            Expanded(
                              child: StatDisplay(
                                label: 'AGI',
                                value: user.stats['AGI'] ?? 10,
                                icon: Icons.speed,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),
                        Row(
                          children: [
                            Expanded(
                              child: StatDisplay(
                                label: 'VIT',
                                value: user.stats['VIT'] ?? 10,
                                icon: Icons.shield,
                              ),
                            ),
                            Expanded(
                              child: StatDisplay(
                                label: 'FOC',
                                value: user.stats['FOC'] ?? 10,
                                icon: Icons.psychology,
                              ),
                            ),
                            Expanded(child: Container()), // Empty space
                          ],
                        ),
                      ],
                    ),
                  ).animate().fadeIn(delay: 400.ms).slideX(begin: -0.3),
                  
                  const SizedBox(height: 20),
                  
                  // Physical Stats
                  SystemPanel(
                    title: 'PHYSICAL DATA',
                    child: Column(
                      children: [
                        _buildInfoRow('AGE', '${user.age} years'),
                        _buildInfoRow('GENDER', user.gender),
                        _buildInfoRow('HEIGHT', '${user.height.toInt()} cm'),
                        _buildInfoRow('WEIGHT', '${user.weight.toInt()} kg'),
                        _buildInfoRow('BMI', '${user.bmi.toStringAsFixed(1)} (${user.bmiCategory.toUpperCase()})'),
                      ],
                    ),
                  ).animate().fadeIn(delay: 600.ms).slideX(begin: 0.3),
                  
                  const SizedBox(height: 20),
                  
                  // Training Data
                  SystemPanel(
                    title: 'TRAINING PROTOCOL',
                    child: Column(
                      children: [
                        _buildInfoRow('OBJECTIVE', user.fitnessGoal),
                        _buildInfoRow('LEVEL', user.activityLevel),
                        _buildInfoRow('CURRENT STREAK', '${user.currentStreak} days'),
                        _buildInfoRow('LONGEST STREAK', '${user.longestStreak} days'),
                        _buildInfoRow('TOTAL XP', '${user.totalXpEarned}'),
                      ],
                    ),
                  ).animate().fadeIn(delay: 800.ms).slideY(begin: 0.3),
                  
                  const SizedBox(height: 20),
                  
                  // Available Stat Points
                  if (user.availableStatPoints > 0) ...[
                    SystemPanel(
                      title: 'STAT ALLOCATION',
                      child: Column(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: AppTheme.successGreen.withOpacity(0.1),
                              border: Border.all(color: AppTheme.successGreen),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                Icon(Icons.add_circle, color: AppTheme.successGreen),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: Text(
                                    '${user.availableStatPoints} STAT POINTS AVAILABLE',
                                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                      color: AppTheme.successGreen,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 16),
                          SystemButton(
                            text: 'ALLOCATE POINTS',
                            onPressed: () {
                              // TODO: Navigate to stat allocation screen
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text('Stat allocation feature coming soon!'),
                                  backgroundColor: AppTheme.primaryBlue,
                                ),
                              );
                            },
                          ),
                        ],
                      ),
                    ).animate().fadeIn(delay: 1000.ms).scale(begin: const Offset(0.8, 0.8)),
                    
                    const SizedBox(height: 20),
                  ],
                  
                  // Penalty Status
                  if (user.hasPenaltyWorkouts) ...[
                    SystemPanel(
                      title: 'SYSTEM WARNING',
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppTheme.dangerRed.withOpacity(0.1),
                          border: Border.all(color: AppTheme.dangerRed),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Icon(Icons.warning, color: AppTheme.dangerRed),
                                const SizedBox(width: 12),
                                Text(
                                  'PENALTY STATUS ACTIVE',
                                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                    color: AppTheme.dangerRed,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'Penalty workouts: ${user.penaltyWorkouts.length}',
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                color: AppTheme.dangerRed,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ).animate().shake().fadeIn(delay: 1200.ms),
                    
                    const SizedBox(height: 20),
                  ],
                  
                  // Sign Out Button
                  SystemButton(
                    text: 'SIGN OUT',
                    onPressed: () => _showSignOutDialog(context),
                    isSecondary: true,
                  ).animate().fadeIn(delay: 1400.ms),
                  
                  const SizedBox(height: 100), // Bottom padding
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              color: AppTheme.mutedText,
              fontWeight: FontWeight.bold,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              color: AppTheme.secondaryText,
            ),
          ),
        ],
      ),
    );
  }

  void _showSignOutDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.panelBackground,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: AppTheme.borderGlow),
        ),
        title: Text(
          'SIGN OUT',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            color: AppTheme.dangerRed,
          ),
        ),
        content: Text(
          'Are you sure you want to sign out of the system?',
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
            color: AppTheme.secondaryText,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: Text(
              'CANCEL',
              style: TextStyle(color: AppTheme.mutedText),
            ),
          ),
          TextButton(
            onPressed: () async {
              final authController = Provider.of<AuthController>(context, listen: false);
              await authController.signOut();
              
              if (context.mounted) {
                Navigator.of(context).pushAndRemoveUntil(
                  MaterialPageRoute(builder: (context) => const LoginScreen()),
                  (route) => false,
                );
              }
            },
            child: Text(
              'SIGN OUT',
              style: TextStyle(color: AppTheme.dangerRed),
            ),
          ),
        ],
      ),
    );
  }
}