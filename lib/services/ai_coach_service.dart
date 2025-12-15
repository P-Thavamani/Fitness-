import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/user_model.dart';
import '../models/workout_model.dart';

class AICoachService {
  final String _apiKey;
  final String _baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  AICoachService({required String apiKey}) : _apiKey = apiKey;

  // Generate personalized workout advice
  Future<String> getWorkoutAdvice(UserModel user, {WorkoutModel? currentWorkout}) async {
    try {
      String prompt = _buildWorkoutAdvicePrompt(user, currentWorkout);
      return await _generateResponse(prompt);
    } catch (e) {
      throw Exception('Failed to get workout advice: $e');
    }
  }

  // Generate diet plan
  Future<String> getDietPlan(UserModel user, {bool isVegetarian = false}) async {
    try {
      String prompt = _buildDietPlanPrompt(user, isVegetarian);
      return await _generateResponse(prompt);
    } catch (e) {
      throw Exception('Failed to get diet plan: $e');
    }
  }

  // Answer fitness questions
  Future<String> answerFitnessQuestion(String question, UserModel user) async {
    try {
      String prompt = _buildQuestionPrompt(question, user);
      return await _generateResponse(prompt);
    } catch (e) {
      throw Exception('Failed to answer question: $e');
    }
  }

  // Generate motivational message
  Future<String> getMotivationalMessage(UserModel user, {bool isLevelUp = false, bool isMissedWorkout = false}) async {
    try {
      String prompt = _buildMotivationPrompt(user, isLevelUp, isMissedWorkout);
      return await _generateResponse(prompt);
    } catch (e) {
      throw Exception('Failed to get motivational message: $e');
    }
  }

  // Generate weekly workout plan
  Future<String> getWeeklyPlan(UserModel user) async {
    try {
      String prompt = _buildWeeklyPlanPrompt(user);
      return await _generateResponse(prompt);
    } catch (e) {
      throw Exception('Failed to get weekly plan: $e');
    }
  }

  // Core API call to Gemini
  Future<String> _generateResponse(String prompt) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl?key=$_apiKey'),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'contents': [{
            'parts': [{
              'text': prompt
            }]
          }],
          'generationConfig': {
            'temperature': 0.7,
            'topK': 40,
            'topP': 0.95,
            'maxOutputTokens': 1024,
          },
          'safetySettings': [
            {
              'category': 'HARM_CATEGORY_HARASSMENT',
              'threshold': 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              'category': 'HARM_CATEGORY_HATE_SPEECH',
              'threshold': 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              'category': 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              'threshold': 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              'category': 'HARM_CATEGORY_DANGEROUS_CONTENT',
              'threshold': 'BLOCK_MEDIUM_AND_ABOVE'
            }
          ]
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['candidates'] != null && data['candidates'].isNotEmpty) {
          return data['candidates'][0]['content']['parts'][0]['text'];
        } else {
          throw Exception('No response generated');
        }
      } else {
        throw Exception('API request failed: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Network error: $e');
    }
  }

  // Build workout advice prompt
  String _buildWorkoutAdvicePrompt(UserModel user, WorkoutModel? workout) {
    return '''
You are the SYSTEM AI Coach from Solo Leveling. Respond in a mechanical, system-like tone without being cringe.

USER PROFILE:
- Name: ${user.name}
- Level: ${user.level}
- BMI: ${user.bmi.toStringAsFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}
- Current Streak: ${user.currentStreak} days
- Stats: STR:${user.stats['STR']} END:${user.stats['END']} AGI:${user.stats['AGI']} VIT:${user.stats['VIT']} FOC:${user.stats['FOC']}

${workout != null ? '''
CURRENT WORKOUT:
- Title: ${workout.title}
- Difficulty: ${workout.difficulty}
- Exercises: ${workout.exercises.map((e) => '${e.name} (${e.targetValue} ${e.type})').join(', ')}
- XP Reward: ${workout.totalXpReward}
''' : ''}

Provide personalized workout advice in 2-3 sentences. Focus on:
1. Form optimization for their level
2. Progression strategy
3. Recovery recommendations

Use system-like language: "ANALYSIS COMPLETE", "RECOMMENDATION", "EFFICIENCY PARAMETERS"
''';
  }

  // Build diet plan prompt
  String _buildDietPlanPrompt(UserModel user, bool isVegetarian) {
    return '''
You are the SYSTEM AI Coach. Generate a personalized diet plan.

USER DATA:
- Level: ${user.level}
- BMI: ${user.bmi.toStringAsFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Weight: ${user.weight}kg
- Height: ${user.height}cm
- Age: ${user.age}
- Gender: ${user.gender}
- Diet Type: ${isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}

Calculate daily calorie needs and provide:
1. Daily calorie target
2. Macronutrient breakdown (protein/carbs/fats)
3. 3 meal suggestions with portions
4. Pre/post workout nutrition

Keep it concise and system-like. Use terms like "NUTRITIONAL PROTOCOL", "CALORIC PARAMETERS", "MACRO DISTRIBUTION"
''';
  }

  // Build question prompt
  String _buildQuestionPrompt(String question, UserModel user) {
    return '''
You are the SYSTEM AI Coach. Answer this fitness question with user context.

USER CONTEXT:
- Level: ${user.level}
- BMI: ${user.bmi.toStringAsFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}

QUESTION: $question

Provide a personalized answer based on their profile. Keep it:
- Factual and evidence-based
- Relevant to their fitness level and goal
- System-like tone without medical claims
- 2-3 sentences maximum

Use system language: "DATA ANALYSIS", "RECOMMENDATION BASED ON PARAMETERS", "SYSTEM ASSESSMENT"
''';
  }

  // Build motivation prompt
  String _buildMotivationPrompt(UserModel user, bool isLevelUp, bool isMissedWorkout) {
    String context = '';
    if (isLevelUp) {
      context = 'USER JUST LEVELED UP TO LEVEL ${user.level}';
    } else if (isMissedWorkout) {
      context = 'USER MISSED YESTERDAY\'S WORKOUT';
    } else {
      context = 'GENERAL MOTIVATION REQUEST';
    }

    return '''
You are the SYSTEM AI Coach. Generate a motivational message.

CONTEXT: $context

USER STATUS:
- Level: ${user.level}
- Current Streak: ${user.currentStreak} days
- Goal: ${user.fitnessGoal}
- Stats: STR:${user.stats['STR']} END:${user.stats['END']} AGI:${user.stats['AGI']} VIT:${user.stats['VIT']} FOC:${user.stats['FOC']}

Generate a 1-2 sentence motivational message that:
- Acknowledges their current status
- Uses Solo Leveling system terminology
- Maintains serious, mechanical tone
- Encourages progression

Examples of system language: "HUNTER STATUS", "POWER LEVEL INCREASED", "QUEST PARAMETERS", "SYSTEM NOTIFICATION"
''';
  }

  // Build weekly plan prompt
  String _buildWeeklyPlanPrompt(UserModel user) {
    return '''
You are the SYSTEM AI Coach. Generate a weekly workout schedule.

USER PARAMETERS:
- Level: ${user.level}
- BMI Category: ${user.bmiCategory}
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}
- Current Stats: STR:${user.stats['STR']} END:${user.stats['END']} AGI:${user.stats['AGI']} VIT:${user.stats['VIT']} FOC:${user.stats['FOC']}

Generate a 7-day workout schedule with:
1. Daily workout focus (Strength/Cardio/Rest)
2. Recommended rest days based on level
3. Progressive difficulty throughout week
4. Recovery protocols

Format as system output:
"WEEKLY PROTOCOL GENERATED"
"DAY 1: [workout type]"
"DAY 2: [workout type]"
etc.

Keep it concise and mechanical.
''';
  }
}