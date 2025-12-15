import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../controllers/auth_controller.dart';
import '../../core/theme/app_theme.dart';
import '../../services/ai_coach_service.dart';

class AICoachScreen extends StatefulWidget {
  const AICoachScreen({super.key});

  @override
  State<AICoachScreen> createState() => _AICoachScreenState();
}

class _AICoachScreenState extends State<AICoachScreen> {
  late AICoachService _aiCoachService;
  final TextEditingController _questionController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  
  List<ChatMessage> _messages = [];
  bool _isLoading = false;
  String _selectedTab = 'chat'; // chat, advice, diet, plan

  @override
  void initState() {
    super.initState();
    // Initialize with your Gemini API key
    _aiCoachService = AICoachService(apiKey: 'AIzaSyAnjd6jSywFuYlNwBZ4sjT8JQNGQNOo8hc');
    _addSystemMessage('SYSTEM AI COACH INITIALIZED\n\nWelcome, Hunter. I am your AI training advisor. How may I assist with your fitness protocol today?');
  }

  @override
  void dispose() {
    _questionController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _addSystemMessage(String message) {
    setState(() {
      _messages.add(ChatMessage(
        message: message,
        isUser: false,
        timestamp: DateTime.now(),
      ));
    });
    _scrollToBottom();
  }

  void _addUserMessage(String message) {
    setState(() {
      _messages.add(ChatMessage(
        message: message,
        isUser: true,
        timestamp: DateTime.now(),
      ));
    });
    _scrollToBottom();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _sendMessage() async {
    final question = _questionController.text.trim();
    if (question.isEmpty) return;

    _addUserMessage(question);
    _questionController.clear();

    setState(() {
      _isLoading = true;
    });

    try {
      final authController = Provider.of<AuthController>(context, listen: false);
      final user = authController.userProfile;
      
      if (user != null) {
        final response = await _aiCoachService.answerFitnessQuestion(question, user);
        _addSystemMessage(response);
      } else {
        _addSystemMessage('ERROR: User profile not found. Please complete your profile setup.');
      }
    } catch (e) {
      _addSystemMessage('ERROR: Failed to process request. Please try again.');
    }

    setState(() {
      _isLoading = false;
    });
  }

  Future<void> _getWorkoutAdvice() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final authController = Provider.of<AuthController>(context, listen: false);
      final user = authController.userProfile;
      
      if (user != null) {
        final response = await _aiCoachService.getWorkoutAdvice(user);
        _addSystemMessage('WORKOUT ANALYSIS COMPLETE:\n\n$response');
      }
    } catch (e) {
      _addSystemMessage('ERROR: Failed to generate workout advice.');
    }

    setState(() {
      _isLoading = false;
    });
  }

  Future<void> _getDietPlan() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final authController = Provider.of<AuthController>(context, listen: false);
      final user = authController.userProfile;
      
      if (user != null) {
        final response = await _aiCoachService.getDietPlan(user);
        _addSystemMessage('NUTRITIONAL PROTOCOL GENERATED:\n\n$response');
      }
    } catch (e) {
      _addSystemMessage('ERROR: Failed to generate diet plan.');
    }

    setState(() {
      _isLoading = false;
    });
  }

  Future<void> _getWeeklyPlan() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final authController = Provider.of<AuthController>(context, listen: false);
      final user = authController.userProfile;
      
      if (user != null) {
        final response = await _aiCoachService.getWeeklyPlan(user);
        _addSystemMessage('WEEKLY TRAINING PROTOCOL:\n\n$response');
      }
    } catch (e) {
      _addSystemMessage('ERROR: Failed to generate weekly plan.');
    }

    setState(() {
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Consumer<AuthController>(
        builder: (context, authController, child) {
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
                    Text(
                      'AI COACH',
                      style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                        letterSpacing: 4,
                      ),
                    ).animate().fadeIn().slideY(begin: -0.3),
                    
                    const SizedBox(height: 8),
                    
                    Text(
                      'SYSTEM TRAINING ADVISOR',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: AppTheme.mutedText,
                        letterSpacing: 2,
                      ),
                    ).animate().fadeIn(delay: 200.ms),
                  ],
                ),
              ),

              // Quick Actions
              Container(
                height: 80,
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: [
                    _buildQuickAction(
                      'ADVICE',
                      Icons.lightbulb_outline,
                      _getWorkoutAdvice,
                    ),
                    const SizedBox(width: 12),
                    _buildQuickAction(
                      'DIET',
                      Icons.restaurant,
                      _getDietPlan,
                    ),
                    const SizedBox(width: 12),
                    _buildQuickAction(
                      'PLAN',
                      Icons.calendar_today,
                      _getWeeklyPlan,
                    ),
                  ],
                ),
              ).animate().fadeIn(delay: 400.ms).slideY(begin: 0.3),

              // Chat Messages
              Expanded(
                child: Container(
                  margin: const EdgeInsets.symmetric(horizontal: 20),
                  decoration: AppTheme.systemPanelDecoration,
                  child: Column(
                    children: [
                      // Messages List
                      Expanded(
                        child: ListView.builder(
                          controller: _scrollController,
                          padding: const EdgeInsets.all(16),
                          itemCount: _messages.length,
                          itemBuilder: (context, index) {
                            final message = _messages[index];
                            return _buildMessageBubble(message);
                          },
                        ),
                      ),

                      // Loading Indicator
                      if (_isLoading)
                        Container(
                          padding: const EdgeInsets.all(16),
                          child: Row(
                            children: [
                              SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primaryBlue),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Text(
                                'PROCESSING REQUEST...',
                                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: AppTheme.mutedText,
                                ),
                              ),
                            ],
                          ),
                        ).animate().fadeIn().shimmer(duration: 1000.ms),

                      // Input Area
                      Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          border: Border(
                            top: BorderSide(color: AppTheme.borderGlow),
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: TextField(
                                controller: _questionController,
                                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: AppTheme.primaryText,
                                ),
                                decoration: InputDecoration(
                                  hintText: 'Ask your AI coach...',
                                  hintStyle: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    color: AppTheme.mutedText,
                                  ),
                                  border: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    borderSide: BorderSide(color: AppTheme.borderGlow),
                                  ),
                                  focusedBorder: OutlineInputBorder(
                                    borderRadius: BorderRadius.circular(8),
                                    borderSide: BorderSide(color: AppTheme.primaryBlue, width: 2),
                                  ),
                                  contentPadding: const EdgeInsets.symmetric(
                                    horizontal: 16,
                                    vertical: 12,
                                  ),
                                ),
                                onSubmitted: (_) => _sendMessage(),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Container(
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [AppTheme.primaryBlue, AppTheme.secondaryBlue],
                                ),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: IconButton(
                                onPressed: _isLoading ? null : _sendMessage,
                                icon: Icon(
                                  Icons.send,
                                  color: AppTheme.darkBackground,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ).animate().fadeIn(delay: 600.ms).slideY(begin: 0.3),

              const SizedBox(height: 20),
            ],
          );
        },
      ),
    );
  }

  Widget _buildQuickAction(String label, IconData icon, VoidCallback onTap) {
    return Expanded(
      child: GestureDetector(
        onTap: _isLoading ? null : onTap,
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppTheme.panelBackground,
            border: Border.all(color: AppTheme.borderGlow),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                color: AppTheme.primaryBlue,
                size: 20,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: AppTheme.primaryBlue,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMessageBubble(ChatMessage message) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (!message.isUser) ...[
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: AppTheme.primaryBlue,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                Icons.psychology,
                color: AppTheme.darkBackground,
                size: 16,
              ),
            ),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: message.isUser 
                    ? AppTheme.primaryBlue.withOpacity(0.1)
                    : AppTheme.darkBackground,
                border: Border.all(
                  color: message.isUser 
                      ? AppTheme.primaryBlue
                      : AppTheme.borderGlow,
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    message.message,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: message.isUser 
                          ? AppTheme.primaryBlue
                          : AppTheme.secondaryText,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '${message.timestamp.hour.toString().padLeft(2, '0')}:${message.timestamp.minute.toString().padLeft(2, '0')}',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: AppTheme.mutedText,
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (message.isUser) ...[
            const SizedBox(width: 12),
            Container(
              width: 32,
              height: 32,
              decoration: BoxDecoration(
                color: AppTheme.secondaryBlue,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(
                Icons.person,
                color: AppTheme.darkBackground,
                size: 16,
              ),
            ),
          ],
        ],
      ),
    ).animate().fadeIn().slideX(
      begin: message.isUser ? 0.3 : -0.3,
      duration: 300.ms,
    );
  }
}

class ChatMessage {
  final String message;
  final bool isUser;
  final DateTime timestamp;

  ChatMessage({
    required this.message,
    required this.isUser,
    required this.timestamp,
  });
}