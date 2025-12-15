import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../controllers/workout_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/system_button.dart';
import '../../models/workout_model.dart';

class WorkoutExecutionScreen extends StatefulWidget {
  const WorkoutExecutionScreen({super.key});

  @override
  State<WorkoutExecutionScreen> createState() => _WorkoutExecutionScreenState();
}

class _WorkoutExecutionScreenState extends State<WorkoutExecutionScreen> {
  int _currentExerciseIndex = 0;
  final Map<String, TextEditingController> _repControllers = {};
  bool _isCompleting = false;

  @override
  void initState() {
    super.initState();
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    workoutController.startWorkout();
    
    // Initialize controllers for each exercise
    if (workoutController.currentWorkout != null) {
      for (Exercise exercise in workoutController.currentWorkout!.exercises) {
        _repControllers[exercise.name] = TextEditingController(text: '0');
      }
    }
  }

  @override
  void dispose() {
    for (var controller in _repControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  void _updateProgress(String exerciseName, int reps) {
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    workoutController.updateExerciseProgress(exerciseName, reps);
  }

  void _nextExercise() {
    final workoutController = Provider.of<WorkoutController>(context, listen: false);
    if (workoutController.currentWorkout != null && 
        _currentExerciseIndex < workoutController.currentWorkout!.exercises.length - 1) {
      setState(() {
        _currentExerciseIndex++;
      });
    }
  }

  void _previousExercise() {
    if (_currentExerciseIndex > 0) {
      setState(() {
        _currentExerciseIndex--;
      });
    }
  }

  Future<void> _completeWorkout() async {
    setState(() {
      _isCompleting = true;
    });

    final authController = Provider.of<AuthController>(context, listen: false);
    final workoutController = Provider.of<WorkoutController>(context, listen: false);

    // Update all progress from controllers
    for (var entry in _repControllers.entries) {
      int reps = int.tryParse(entry.value.text) ?? 0;
      workoutController.updateExerciseProgress(entry.key, reps);
    }

    if (authController.userProfile != null) {
      int xpGained = await workoutController.completeWorkout(authController.userProfile!);
      
      if (mounted) {
        // Show completion dialog
        _showCompletionDialog(xpGained);
      }
    }

    setState(() {
      _isCompleting = false;
    });
  }

  void _showCompletionDialog(int xpGained) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => Dialog(
        backgroundColor: AppTheme.panelBackground,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: AppTheme.primaryBlue),
        ),
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: AppTheme.successGreen.withOpacity(0.2),
                  border: Border.all(color: AppTheme.successGreen, width: 2),
                ),
                child: Icon(
                  Icons.check,
                  size: 40,
                  color: AppTheme.successGreen,
                ),
              ).animate().scale(duration: 500.ms, curve: Curves.elasticOut),
              
              const SizedBox(height: 20),
              
              Text(
                'QUEST COMPLETED',
                style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                  color: AppTheme.successGreen,
                  fontWeight: FontWeight.bold,
                ),
              ).animate().fadeIn(delay: 300.ms),
              
              const SizedBox(height: 12),
              
              Text(
                'SYSTEM NOTIFICATION',
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppTheme.mutedText,
                ),
              ).animate().fadeIn(delay: 500.ms),
              
              const SizedBox(height: 20),
              
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppTheme.darkBackground,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppTheme.borderGlow),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.star, color: AppTheme.accentCyan),
                    const SizedBox(width: 8),
                    Text(
                      '+$xpGained XP EARNED',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        color: AppTheme.accentCyan,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ).animate().fadeIn(delay: 700.ms).scale(begin: const Offset(0.8, 0.8)),
              
              const SizedBox(height: 24),
              
              SystemButton(
                text: 'CONTINUE',
                onPressed: () {
                  Navigator.of(context).pop(); // Close dialog
                  Navigator.of(context).pop(); // Return to workout screen
                },
              ).animate().fadeIn(delay: 900.ms),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.darkBackground,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.close, color: AppTheme.dangerRed),
          onPressed: () {
            showDialog(
              context: context,
              builder: (context) => AlertDialog(
                backgroundColor: AppTheme.panelBackground,
                title: Text(
                  'ABORT QUEST?',
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    color: AppTheme.dangerRed,
                  ),
                ),
                content: Text(
                  'Are you sure you want to abort the current quest? Progress will be lost.',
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
                    onPressed: () {
                      Navigator.of(context).pop(); // Close dialog
                      Navigator.of(context).pop(); // Return to workout screen
                    },
                    child: Text(
                      'ABORT',
                      style: TextStyle(color: AppTheme.dangerRed),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
        title: Text(
          'QUEST EXECUTION',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(
            letterSpacing: 2,
          ),
        ),
        centerTitle: true,
      ),
      body: Consumer<WorkoutController>(
        builder: (context, workoutController, child) {
          if (workoutController.currentWorkout == null) {
            return const Center(
              child: Text('NO ACTIVE QUEST'),
            );
          }

          final workout = workoutController.currentWorkout!;
          final currentExercise = workout.exercises[_currentExerciseIndex];
          final progress = workoutController.getExerciseProgress(currentExercise.name);

          return Column(
            children: [
              // Progress Header
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppTheme.panelBackground,
                  border: Border(
                    bottom: BorderSide(color: AppTheme.borderGlow),
                  ),
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'EXERCISE ${_currentExerciseIndex + 1}/${workout.exercises.length}',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: AppTheme.mutedText,
                          ),
                        ),
                        Text(
                          '${(workoutController.workoutCompletionPercentage * 100).toInt()}% COMPLETE',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: AppTheme.primaryBlue,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    LinearProgressIndicator(
                      value: workoutController.workoutCompletionPercentage,
                      backgroundColor: AppTheme.borderGlow,
                      valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primaryBlue),
                    ),
                  ],
                ),
              ),

              // Exercise Content
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      // Exercise Info
                      Container(
                        padding: const EdgeInsets.all(24),
                        decoration: BoxDecoration(
                          color: AppTheme.panelBackground,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppTheme.primaryBlue),
                          boxShadow: [
                            BoxShadow(
                              color: AppTheme.primaryBlue.withOpacity(0.2),
                              blurRadius: 10,
                              spreadRadius: 2,
                            ),
                          ],
                        ),
                        child: Column(
                          children: [
                            Icon(
                              Icons.fitness_center,
                              size: 60,
                              color: AppTheme.primaryBlue,
                            ).animate().scale(duration: 800.ms, curve: Curves.elasticOut),
                            
                            const SizedBox(height: 16),
                            
                            Text(
                              currentExercise.name.toUpperCase(),
                              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                                color: AppTheme.primaryBlue,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 2,
                              ),
                              textAlign: TextAlign.center,
                            ).animate().fadeIn(delay: 300.ms),
                            
                            const SizedBox(height: 8),
                            
                            Text(
                              'TARGET: ${currentExercise.targetValue} ${currentExercise.type.toUpperCase()}',
                              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                color: AppTheme.secondaryText,
                              ),
                            ).animate().fadeIn(delay: 500.ms),
                            
                            const SizedBox(height: 16),
                            
                            if (currentExercise.description != null)
                              Text(
                                currentExercise.description!,
                                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: AppTheme.mutedText,
                                ),
                                textAlign: TextAlign.center,
                              ).animate().fadeIn(delay: 700.ms),
                          ],
                        ),
                      ),

                      const SizedBox(height: 30),

                      // Progress Input
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppTheme.panelBackground,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppTheme.borderGlow),
                        ),
                        child: Column(
                          children: [
                            Text(
                              'COMPLETED ${currentExercise.type.toUpperCase()}',
                              style: Theme.of(context).textTheme.labelLarge?.copyWith(
                                color: AppTheme.primaryBlue,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                IconButton(
                                  onPressed: () {
                                    int current = int.tryParse(_repControllers[currentExercise.name]!.text) ?? 0;
                                    if (current > 0) {
                                      current--;
                                      _repControllers[currentExercise.name]!.text = current.toString();
                                      _updateProgress(currentExercise.name, current);
                                    }
                                  },
                                  icon: Icon(Icons.remove_circle, color: AppTheme.dangerRed),
                                ),
                                Expanded(
                                  child: TextFormField(
                                    controller: _repControllers[currentExercise.name],
                                    keyboardType: TextInputType.number,
                                    textAlign: TextAlign.center,
                                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                                      color: AppTheme.primaryBlue,
                                    ),
                                    decoration: InputDecoration(
                                      border: OutlineInputBorder(
                                        borderRadius: BorderRadius.circular(8),
                                        borderSide: BorderSide(color: AppTheme.primaryBlue),
                                      ),
                                      focusedBorder: OutlineInputBorder(
                                        borderRadius: BorderRadius.circular(8),
                                        borderSide: BorderSide(color: AppTheme.primaryBlue, width: 2),
                                      ),
                                    ),
                                    onChanged: (value) {
                                      int reps = int.tryParse(value) ?? 0;
                                      _updateProgress(currentExercise.name, reps);
                                    },
                                  ),
                                ),
                                IconButton(
                                  onPressed: () {
                                    int current = int.tryParse(_repControllers[currentExercise.name]!.text) ?? 0;
                                    current++;
                                    _repControllers[currentExercise.name]!.text = current.toString();
                                    _updateProgress(currentExercise.name, current);
                                  },
                                  icon: Icon(Icons.add_circle, color: AppTheme.successGreen),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            LinearProgressIndicator(
                              value: progress,
                              backgroundColor: AppTheme.borderGlow,
                              valueColor: AlwaysStoppedAnimation<Color>(
                                progress >= 1.0 ? AppTheme.successGreen : AppTheme.primaryBlue,
                              ),
                            ),
                          ],
                        ),
                      ).animate().fadeIn(delay: 900.ms).slideY(begin: 0.3),

                      const Spacer(),

                      // Navigation Buttons
                      Row(
                        children: [
                          if (_currentExerciseIndex > 0)
                            Expanded(
                              child: SystemButton(
                                text: 'PREVIOUS',
                                onPressed: _previousExercise,
                                isSecondary: true,
                              ),
                            ),
                          
                          if (_currentExerciseIndex > 0 && _currentExerciseIndex < workout.exercises.length - 1)
                            const SizedBox(width: 16),
                          
                          if (_currentExerciseIndex < workout.exercises.length - 1)
                            Expanded(
                              child: SystemButton(
                                text: 'NEXT',
                                onPressed: _nextExercise,
                              ),
                            ),
                          
                          if (_currentExerciseIndex == workout.exercises.length - 1)
                            Expanded(
                              child: SystemButton(
                                text: 'COMPLETE QUEST',
                                onPressed: _isCompleting ? null : _completeWorkout,
                                isLoading: _isCompleting,
                              ),
                            ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}