import { AppConstants } from '../constants/AppConstants';
import { buildAIExerciseContext } from '../constants/exerciseDatabase';

export class AICoachService {
  constructor() {
    this.apiKey = AppConstants.GEMINI_API_KEY;
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';
  }

  // Generate personalized workout advice
  async getWorkoutAdvice(user, currentWorkout = null) {
    try {
      const prompt = this._buildWorkoutAdvicePrompt(user, currentWorkout);
      return await this._generateResponse(prompt);
    } catch (error) {
      throw new Error(`Failed to get workout advice: ${error.message}`);
    }
  }

  // Generate diet plan
  async getDietPlan(user, isVegetarian = false) {
    try {
      const prompt = this._buildDietPlanPrompt(user, isVegetarian);
      return await this._generateResponse(prompt);
    } catch (error) {
      throw new Error(`Failed to get diet plan: ${error.message}`);
    }
  }

  // Answer fitness questions
  async answerFitnessQuestion(question, user) {
    try {
      const prompt = this._buildQuestionPrompt(question, user);
      return await this._generateResponse(prompt);
    } catch (error) {
      throw new Error(`Failed to answer question: ${error.message}`);
    }
  }

  // Generate motivational message
  async getMotivationalMessage(user, isLevelUp = false, isMissedWorkout = false) {
    try {
      const prompt = this._buildMotivationPrompt(user, isLevelUp, isMissedWorkout);
      return await this._generateResponse(prompt);
    } catch (error) {
      throw new Error(`Failed to get motivational message: ${error.message}`);
    }
  }

  // Generate weekly workout plan
  async getWeeklyPlan(user) {
    try {
      const prompt = this._buildWeeklyPlanPrompt(user);
      return await this._generateResponse(prompt);
    } catch (error) {
      throw new Error(`Failed to get weekly plan: ${error.message}`);
    }
  }

  // Core API call to Gemini
  async _generateResponse(prompt) {
    try {
      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
          safetySettings: [
            {
              category: 'HARM_CATEGORY_HARASSMENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_HATE_SPEECH',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            },
            {
              category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
              threshold: 'BLOCK_MEDIUM_AND_ABOVE'
            }
          ]
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.candidates && data.candidates.length > 0) {
          return data.candidates[0].content.parts[0].text;
        } else {
          throw new Error('No response generated');
        }
      } else {
        throw new Error(`API request failed: ${response.status}`);
      }
    } catch (error) {
      throw new Error(`Network error: ${error.message}`);
    }
  }

  // Build workout advice prompt
  _buildWorkoutAdvicePrompt(user, workout) {
    return `
You are the SYSTEM AI Coach from Solo Leveling. Respond in a mechanical, system-like tone without being cringe.

USER PROFILE:
- Name: ${user.name}
- Level: ${user.level}
- BMI: ${user.bmi.toFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}
- Current Streak: ${user.currentStreak} days
- Stats: STR:${user.stats.STR} END:${user.stats.END} AGI:${user.stats.AGI} VIT:${user.stats.VIT} FOC:${user.stats.FOC}

${workout ? `
CURRENT WORKOUT:
- Title: ${workout.title}
- Difficulty: ${workout.difficulty}
- Exercises: ${workout.exercises.map(e => `${e.name} (${e.targetValue} ${e.type})`).join(', ')}
- XP Reward: ${workout.totalXpReward}
` : ''}

Provide personalized workout advice in 2-3 sentences. Focus on:
1. Form optimization for their level
2. Progression strategy
3. Recovery recommendations

Use system-like language: "ANALYSIS COMPLETE", "RECOMMENDATION", "EFFICIENCY PARAMETERS"
CRITICAL: Do NOT use Markdown formatting (no asterisks **, no bold). Use pure plain text.
`;
  }

  // Build diet plan prompt
  _buildDietPlanPrompt(user, isVegetarian) {
    return `
You are the SYSTEM AI Coach. Generate a personalized diet plan.

USER DATA:
- Level: ${user.level}
- BMI: ${user.bmi.toFixed(1)} (${user.bmiCategory})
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
CRITICAL: Do NOT use Markdown formatting (no asterisks **, no bold). Use pure plain text.
`;
  }

  // Build question prompt
  _buildQuestionPrompt(question, user) {
    return `
You are the SYSTEM AI Coach. Answer this fitness question with user context.

USER CONTEXT:
- Level: ${user.level}
- BMI: ${user.bmi.toFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}

QUESTION: ${question}

Provide a personalized answer based on their profile. Keep it:
- Factual and evidence-based
- Relevant to their fitness level and goal
- System-like tone without medical claims
- 2-3 sentences maximum

Use system language: "DATA ANALYSIS", "RECOMMENDATION BASED ON PARAMETERS", "SYSTEM ASSESSMENT"
CRITICAL: Do NOT use Markdown formatting (no asterisks **, no bold). Use pure plain text.
`;
  }

  // Build motivation prompt
  _buildMotivationPrompt(user, isLevelUp, isMissedWorkout) {
    let context = '';
    if (isLevelUp) {
      context = `USER JUST LEVELED UP TO LEVEL ${user.level}`;
    } else if (isMissedWorkout) {
      context = 'USER MISSED YESTERDAY\'S WORKOUT';
    } else {
      context = 'GENERAL MOTIVATION REQUEST';
    }

    return `
You are the SYSTEM AI Coach. Generate a motivational message.

CONTEXT: ${context}

USER STATUS:
- Level: ${user.level}
- Current Streak: ${user.currentStreak} days
- Goal: ${user.fitnessGoal}
- Stats: STR:${user.stats.STR} END:${user.stats.END} AGI:${user.stats.AGI} VIT:${user.stats.VIT} FOC:${user.stats.FOC}

Generate a 1-2 sentence motivational message that:
- Acknowledges their current status
- Uses Solo Leveling system terminology
- Maintains serious, mechanical tone
- Encourages progression

Examples of system language: "HUNTER STATUS", "POWER LEVEL INCREASED", "QUEST PARAMETERS", "SYSTEM NOTIFICATION"
CRITICAL: Do NOT use Markdown formatting (no asterisks **, no bold). Use pure plain text.
`;
  }

  // Build weekly plan prompt — injects exercise DB as context (RAG)
  _buildWeeklyPlanPrompt(user) {
    const activityToLevel = {
      'Beginner': 'beginner',
      'Intermediate': 'intermediate',
      'Advanced': 'advanced',
    };
    const levelKey = activityToLevel[user.activityLevel] || 'beginner';
    const exerciseContext = buildAIExerciseContext(user.fitnessGoal, levelKey);

    return `You are ARIA, the SYSTEM AI Coach inside AwakenFit — a Solo Leveling-themed fitness app.

USER PARAMETERS:
- Name: ${user.name}, Level ${user.level}
- BMI: ${user.bmi?.toFixed(1)} (${user.bmiCategory})
- Goal: ${user.fitnessGoal}
- Activity Level: ${user.activityLevel}
- Stats: STR:${user.stats?.STR} END:${user.stats?.END} AGI:${user.stats?.AGI} VIT:${user.stats?.VIT} FOC:${user.stats?.FOC}

EXERCISE DATA FOR THIS USER'S GOAL:
${exerciseContext}

Generate a clear 7-day workout schedule. For each workout day, list:
- Day (MON/TUE/etc), workout focus
- 3-5 exercises with sets x reps and rest time (use the exercise data above)
- XP earned, and which RPG stat increases

Include 1-2 rest/recovery days based on activity level.
Format as system output. Start with "WEEKLY PROTOCOL GENERATED" header.
Tone: ARIA's futuristic, precise, motivational style.
CRITICAL: Do NOT use Markdown formatting (no asterisks **, no bold). Use pure plain text.
`;
  }
}