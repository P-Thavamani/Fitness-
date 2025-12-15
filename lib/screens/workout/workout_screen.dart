import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../controllers/workout_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_panel.dart';
import '../../widgets/system_button.dart';
import 'workout_execution_screen.dart';

class WorkoutScreen extends StatefulWidget {
  const WorkoutScreen({super.key});

  @override
  State<WorkoutScreen> createState() => _WorkoutScreenState();
}

class _WorkoutScreenState extends State<WorkoutScreen> {
  @override
  void initState() {
    super.initState();
    _loadWorkoutData();
  }

  Future<void> _loadWorkoutData() async {
    final authController = Provider.of<AuthController>(context, listen: false);
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    
    if (authController.userProfile != null) {
      await workoutController.loadTodaysWorkout(authController.userProfile!.uid);
      await workoutController.loadWorkoutHistory(authController.userProfile!.uid);
    }
  }

  Future<void> _generateNewWorkout() async {
    final authController = Provider.of<AuthController>(context, listen: false);
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    
    if (authController.userProfile != null) {
      await workoutController.generateWorkout(authController.userProfile!);
    }
  }

  Future<void> _generatePenaltyWorkout() async {
    final authController = Provider.of<AuthController>(context, listen: false);
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    
    if (authController.userProfile != null) {
      await workoutController.generateWorkout(
        authController.userProfile!,
        isPenalty: true,
      );
    }
  }

  void _startWorkout() {
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    
    if (workoutController.currentWorkout != null) {
      Navigator.of(context).push(
        MaterialPageRoute(
          builder: (context) => const WorkoutExecutionScreen(),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Consumer2<AuthController, WorkoutController>(
        builder: (context, authController, workoutController, child) {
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
                // Header
                Text(
                  'DAILY QUEST',
                  style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                    letterSpacing: 4,
                  ),
                ).animate().fadeIn().slideY(begin: -0.3),
                
                const SizedBox(height: 8),
                
                Text(
                  'COMPLETE YOUR TRAINING PROTOCOL',
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppTheme.mutedText,
                    letterSpacing: 2,
                  ),
                ).animate().fadeIn(delay: 200.ms),
                
                const SizedBox(height: 30),
                
                // Current Workout
                if (workoutController.currentWorkout != null) ...[
                  SystemPanel(
                    title: 'ACTIVE QUEST',
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                workoutController.currentWorkout!.title,
                                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                  color: AppTheme.primaryBlue,
                                ),
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                              decoration: BoxDecoration(
                                color: _getDifficultyColor(workoutController.currentWorkout!.difficulty).withOpacity(0.2),
                                border: Border.all(color: _getDifficultyColor(workoutController.currentWorkout!.difficulty)),
                                borderRadius: BorderRadius.circular(16),
                              ),
                              child: Text(
                                workoutController.currentWorkout!.difficulty.toUpperCase(),
                                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                  color: _getDifficultyColor(workoutController.currentWorkout!.difficulty),
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                          ],
                        ),
                        
                        const SizedBox(height: 12),
                        
                        Text(
                          workoutController.currentWorkout!.description,
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: AppTheme.secondaryText,
                          ),
                        ),
                        
                        const SizedBox(height: 20),
                        
                        // Quest Info
                        Row(
                          children: [
                            _buildQuestInfo(
                              Icons.timer,
                              '${workoutController.currentWorkout!.estimatedDuration} MIN',
                              AppTheme.mutedText,
                            ),
                            const SizedBox(width: 20),
                            _buildQuestInfo(
                              Icons.star,
                              '${workoutController.currentWorkout!.totalXpReward} XP',
                              AppTheme.accentCyan,
                            ),
                            const SizedBox(width: 20),
                            _buildQuestInfo(
                              Icons.fitness_center,
                              '${workoutController.currentWorkout!.exercises.length} EXERCISES',
                              AppTheme.primaryBlue,
                            ),
                          ],
                        ),
                        
                        const SizedBox(height: 20),
                        
                        // Exercises List
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: AppTheme.darkBackground,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppTheme.borderGlow),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'QUEST OBJECTIVES:',
                                style: Theme.of(context).textTheme.labelLarge?.copyWith(
                                  color: AppTheme.primaryBlue,
                                ),
                              ),
                              const SizedBox(height: 12),
                              ...workoutController.currentWorkout!.exercises.map((exercise) {
                                return Padding(
                                  padding: const EdgeInsets.only(bottom: 8),
                                  child: Row(
                                    children: [
                                      Icon(
                                        Icons.check_box_outline_blank,
                                        color: AppTheme.mutedText,
                                        size: 16,
                                      ),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: Text(
                                          '${exercise.name.toUpperCase()}: ${exercise.targetValue} ${exercise.type}',
                                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                            color: AppTheme.secondaryText,
                                          ),
                                        ),
                                      ),
                                      Text(
                                        '+${exercise.xpReward} XP',
                                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                          color: AppTheme.accentCyan,
                                        ),
                                      ),
                                    ],
                                  ),
                                );
                              }).toList(),
                            ],
                          ),
                        ),
                        
                        const SizedBox(height: 20),
                        
                        // Action Buttons
                        if (workoutController.currentWorkout!.isCompleted) ...[
                          Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: AppTheme.successGreen.withOpacity(0.1),
                              border: Border.all(color: AppTheme.successGreen),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                Icon(Icons.check_circle, color: AppTheme.successGreen),
                                const SizedBox(width: 12),
                                Text(
                                  'QUEST COMPLETED',
                                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                    color: AppTheme.successGreen,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ] else ...[
                          SystemButton(
                            text: 'START QUEST',
                            onPressed: workoutController.isLoading ? null : _startWorkout,
                            isLoading: workoutController.isLoading,
                          ),
                        ],
                      ],
                    ),
                  ).animate().fadeIn(delay: 400.ms).slideY(begin: 0.3),
                ] else ...[
                  // No Workout Available
                  SystemPanel(
                    title: 'NO ACTIVE QUEST',
                    child: Column(
                      children: [
                        Icon(
                          Icons.info_outline,
                          size: 60,
                          color: AppTheme.mutedText,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'NO QUEST AVAILABLE FOR TODAY',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: AppTheme.mutedText,
                          ),
                        ),
                        const SizedBox(height: 20),
                        SystemButton(
                          text: 'GENERATE QUEST',
                          onPressed: workoutController.isLoading ? null : _generateNewWorkout,
                          isLoading: workoutController.isLoading,
                        ),
                      ],
                    ),
                  ).animate().fadeIn(delay: 400.ms).slideY(begin: 0.3),
                ],
                
                const SizedBox(height: 20),
                
                // Penalty Workouts
                if (user.hasPenaltyWorkouts) ...[
                  SystemPanel(
                    title: 'PENALTY QUEST',
                    child: Column(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: AppTheme.dangerRed.withOpacity(0.1),
                            border: Border.all(color: AppTheme.dangerRed),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Column(
                            children: [
                              Row(
                                children: [
                                  Icon(Icons.warning, color: AppTheme.dangerRed),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Text(
                                      'SYSTEM VIOLATION DETECTED',
                                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                        color: AppTheme.dangerRed,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Text(
                                'Complete penalty exercises to clear your missed workout violation.',
                                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: AppTheme.dangerRed,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                        SystemButton(
                          text: 'START PENALTY QUEST',
                          onPressed: workoutController.isLoading ? null : _generatePenaltyWorkout,
                          isLoading: workoutController.isLoading,
                        ),
                      ],
                    ),
                  ).animate().shake().fadeIn(delay: 600.ms),
                  
                  const SizedBox(height: 20),
                ],
                
                // Workout History
                if (workoutController.workoutHistory.isNotEmpty) ...[
                  SystemPanel(
                    title: 'QUEST HISTORY',
                    child: Column(
                      children: workoutController.workoutHistory.take(5).map((workout) {
                        return Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppTheme.darkBackground,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppTheme.borderGlow),
                          ),
                          child: Row(
                            children: [
                              Icon(
                                workout.isCompleted ? Icons.check_circle : Icons.cancel,
                                color: workout.isCompleted ? AppTheme.successGreen : AppTheme.dangerRed,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      workout.title,
                                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                        color: AppTheme.secondaryText,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    Text(
                                      '${workout.scheduledFor.day}/${workout.scheduledFor.month}/${workout.scheduledFor.year}',
                                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                        color: AppTheme.mutedText,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              if (workout.isCompleted)
                                Text(
                                  '+${workout.actualXpEarned ?? 0} XP',
                                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                    color: AppTheme.accentCyan,
                                  ),
                                ),
                            ],
                          ),
                        );
                      }).toList(),
                    ),
                  ).animate().fadeIn(delay: 800.ms).slideX(begin: 0.3),
                ],
                
                const SizedBox(height: 100), // Bottom padding
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildQuestInfo(IconData icon, String text, Color color) {
    return Row(
      children: [
        Icon(icon, color: color, size: 16),
        const SizedBox(width: 4),
        Text(
          text,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
            color: color,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }

  Color _getDifficultyColor(String difficulty) {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return AppTheme.successGreen;
      case 'medium':
        return AppTheme.warningOrange;
      case 'hard':
        return AppTheme.dangerRed;
      case 'extreme':
        return AppTheme.accentCyan;
      default:
        return AppTheme.mutedText;
    }
  }
}