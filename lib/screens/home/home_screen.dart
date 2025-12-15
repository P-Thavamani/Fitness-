import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../controllers/workout_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_panel.dart';
import '../../widgets/stat_display.dart';
import '../../widgets/level_progress_bar.dart';
import '../workout/workout_screen.dart';
import '../profile/profile_screen.dart';
import '../ai_coach/ai_coach_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _selectedIndex = 0;

  @override
  void initState() {
    super.initState();
    _loadTodaysWorkout();
  }

  Future<void> _loadTodaysWorkout() async {
    final authController = Provider.of<AuthController>(context, listen: false);
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    
    if (authController.userProfile != null) {
      await workoutController.loadTodaysWorkout(authController.userProfile!.uid);
      
      // Generate workout if none exists for today
      if (workoutController.currentWorkout == null) {
        await workoutController.generateWorkout(authController.userProfile!);
      }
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
            radius: 2.0,
            colors: [
              AppTheme.primaryBlue.withOpacity(0.03),
              AppTheme.darkBackground,
            ],
          ),
        ),
        child: SafeArea(
          child: Consumer2<AuthController, WorkoutController>(
            builder: (context, authController, workoutController, child) {
              final user = authController.userProfile;
              
              if (user == null) {
                return const Center(
                  child: CircularProgressIndicator(
                    valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primaryBlue),
                  ),
                );
              }

              return Column(
                children: [
                  // Header
                  Container(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: [
                        // System Status Header
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'SYSTEM STATUS',
                                  style: Theme.of(context).textTheme.labelLarge?.copyWith(
                                    color: AppTheme.mutedText,
                                    letterSpacing: 2,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  'HUNTER ${user.name.toUpperCase()}',
                                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                                    letterSpacing: 2,
                                  ),
                                ),
                              ],
                            ),
                            IconButton(
                              onPressed: () {
                                Navigator.of(context).push(
                                  MaterialPageRoute(builder: (context) => const ProfileScreen()),
                                );
                              },
                              icon: Container(
                                padding: const EdgeInsets.all(8),
                                decoration: AppTheme.systemPanelDecoration,
                                child: Icon(
                                  Icons.person,
                                  color: AppTheme.primaryBlue,
                                ),
                              ),
                            ),
                          ],
                        ).animate().fadeIn().slideY(begin: -0.3),
                        
                        const SizedBox(height: 20),
                        
                        // Level and XP
                        SystemPanel(
                          child: Column(
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    'LEVEL ${user.level}',
                                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                                      fontSize: 32,
                                      color: AppTheme.primaryBlue,
                                    ),
                                  ),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Text(
                                        'RANK: E',
                                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                          color: AppTheme.mutedText,
                                        ),
                                      ),
                                      Text(
                                        'HUNTER',
                                        style: Theme.of(context).textTheme.labelLarge?.copyWith(
                                          color: AppTheme.primaryBlue,
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                              const SizedBox(height: 16),
                              LevelProgressBar(
                                currentXp: user.currentXp,
                                xpToNext: user.xpToNextLevel,
                              ),
                            ],
                          ),
                        ).animate().fadeIn(delay: 200.ms).slideY(begin: 0.3),
                      ],
                    ),
                  ),
                  
                  // Main Content
                  Expanded(
                    child: IndexedStack(
                      index: _selectedIndex,
                      children: [
                        _buildHomeTab(user, workoutController),
                        const WorkoutScreen(),
                        const AICoachScreen(),
                      ],
                    ),
                  ),
                  
                  // Bottom Navigation
                  Container(
                    decoration: BoxDecoration(
                      color: AppTheme.panelBackground,
                      border: Border(
                        top: BorderSide(color: AppTheme.borderGlow),
                      ),
                    ),
                    child: BottomNavigationBar(
                      currentIndex: _selectedIndex,
                      onTap: (index) => setState(() => _selectedIndex = index),
                      backgroundColor: Colors.transparent,
                      elevation: 0,
                      type: BottomNavigationBarType.fixed,
                      selectedItemColor: AppTheme.primaryBlue,
                      unselectedItemColor: AppTheme.mutedText,
                      selectedLabelStyle: Theme.of(context).textTheme.labelLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                      items: const [
                        BottomNavigationBarItem(
                          icon: Icon(Icons.home),
                          label: 'STATUS',
                        ),
                        BottomNavigationBarItem(
                          icon: Icon(Icons.fitness_center),
                          label: 'QUEST',
                        ),
                        BottomNavigationBarItem(
                          icon: Icon(Icons.psychology),
                          label: 'COACH',
                        ),
                      ],
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildHomeTab(user, WorkoutController workoutController) {
    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Stats Panel
          SystemPanel(
            title: 'HUNTER STATS',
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
                    Expanded(
                      child: Container(), // Empty space for alignment
                    ),
                  ],
                ),
                if (user.availableStatPoints > 0) ...[
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppTheme.successGreen.withOpacity(0.1),
                      border: Border.all(color: AppTheme.successGreen),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Row(
                      children: [
                        Icon(Icons.add_circle, color: AppTheme.successGreen),
                        const SizedBox(width: 8),
                        Text(
                          '${user.availableStatPoints} STAT POINTS AVAILABLE',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: AppTheme.successGreen,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ).animate().fadeIn(delay: 400.ms).slideX(begin: -0.3),
          
          const SizedBox(height: 20),
          
          // Today's Quest
          SystemPanel(
            title: 'TODAY\'S QUEST',
            child: workoutController.currentWorkout != null
                ? Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            workoutController.currentWorkout!.title,
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              color: AppTheme.primaryBlue,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppTheme.warningOrange.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: Text(
                              workoutController.currentWorkout!.difficulty.toUpperCase(),
                              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                color: AppTheme.warningOrange,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        workoutController.currentWorkout!.description,
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: AppTheme.secondaryText,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Icon(Icons.timer, color: AppTheme.mutedText, size: 16),
                          const SizedBox(width: 4),
                          Text(
                            '${workoutController.currentWorkout!.estimatedDuration} min',
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: AppTheme.mutedText,
                            ),
                          ),
                          const SizedBox(width: 16),
                          Icon(Icons.star, color: AppTheme.accentCyan, size: 16),
                          const SizedBox(width: 4),
                          Text(
                            '${workoutController.currentWorkout!.totalXpReward} XP',
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: AppTheme.accentCyan,
                            ),
                          ),
                        ],
                      ),
                    ],
                  )
                : Center(
                    child: Text(
                      'NO QUEST AVAILABLE',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: AppTheme.mutedText,
                      ),
                    ),
                  ),
          ).animate().fadeIn(delay: 600.ms).slideX(begin: 0.3),
          
          const SizedBox(height: 20),
          
          // Streak Info
          SystemPanel(
            title: 'STREAK STATUS',
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                Column(
                  children: [
                    Text(
                      '${user.currentStreak}',
                      style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                        color: AppTheme.successGreen,
                      ),
                    ),
                    Text(
                      'CURRENT',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppTheme.mutedText,
                      ),
                    ),
                  ],
                ),
                Container(
                  width: 1,
                  height: 40,
                  color: AppTheme.borderGlow,
                ),
                Column(
                  children: [
                    Text(
                      '${user.longestStreak}',
                      style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                        color: AppTheme.primaryBlue,
                      ),
                    ),
                    Text(
                      'LONGEST',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppTheme.mutedText,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ).animate().fadeIn(delay: 800.ms).slideY(begin: 0.3),
          
          const SizedBox(height: 20),
          
          // Penalty Workouts (if any)
          if (user.hasPenaltyWorkouts)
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
                        const SizedBox(width: 8),
                        Text(
                          'PENALTY QUEST ACTIVE',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: AppTheme.dangerRed,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Complete penalty exercises to clear violation.',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: AppTheme.dangerRed,
                      ),
                    ),
                  ],
                ),
              ),
            ).animate().shake().fadeIn(delay: 1000.ms),
          
          const SizedBox(height: 100), // Bottom padding for navigation
        ],
      ),
    );
  }
}