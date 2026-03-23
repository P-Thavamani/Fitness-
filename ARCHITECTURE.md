# AwakenFit - Architecture & Machine Learning Overview

## 1. The Recommendation Engine (Procedural Heuristics)

The daily workout generation logic in AwakenFit avoids relying on black-box neural networks, as training an on-device recommendation model requires vast amounts of historical telemetry which cold-start applications lack. Instead, the application utilizes a highly tuned **Procedural Heuristic Recommendation Engine**.

The algorithm acts as an expert system, mathematically scaling exercise plans through live multivariable evaluation:
1. **Physical Telemetry Parsing**: The engine natively evaluates the user's BMI Classification, current scalar Level, and fitness objective (`Fat Loss`, `Endurance`, `Muscle Gain`).
2. **Dynamic Overload Scaling**: Using an exponential curve multiplier (`scaledValue = baseValue × (1 + (level - 1) × 0.05) × activityMultiplier`), the engine seamlessly guarantees progressive overload without risking muscular failure early on.
3. **Reward Optimization**: XP generation is bound analytically to the exact effort variables (time/reps) scaled by difficulty constraints.

## 2. Generative AI & Retrieval-Augmented Generation (RAG)

To provide highly specific NLP fitness coaching, the application interfaces with **Google's Gemini 3-Flash** model.

### The Hallucination Problem
A naked LLM connected to a fitness application will naturally hallucinate exercises, rep ranges, and protocols that the application's UI cannot physically track or reward.

### The RAG Pipeline Solution
To securely bind the AI to the application's mechanical constraints, AwakenFit deploys a lightweight **Retrieval-Augmented Generation (RAG)** architecture:

1. **The Vector Database**: A meticulously structured local dataset (`src/constants/exerciseDatabase.js`) contains 28 exact exercises supported by the application engine, complete with their muscular targets, intensity ranges, and descriptions.
2. **Contextual Retrieval & Injection**: When the user requests a weekly plan from the AI Coach, the `AICoachService` retrieves the raw structured JSON of the exercise database and injects it securely into the System Prompt's hidden context window.
3. **Bounded Synthesis**: Fastened by the RAG context constraint limit, the Gemini 1.5-Flash model synthesizes the user's live RPG parameters (Level, STR, AGI) specifically against the retrieved internal dataset. 

This architecture guarantees that the LLM only ever recommends valid, trackable exercises natively supported by the proprietary engine.
