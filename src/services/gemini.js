import { GoogleGenerativeAI } from "@google/generative-ai";

// Retrieve the Gemini API key from environment variables or LocalStorage fallback
export const getApiKey = () => {
  return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem("breakfree_gemini_key") || "";
};

export const saveApiKey = (key) => {
  if (key) {
    localStorage.setItem("breakfree_gemini_key", key);
  } else {
    localStorage.removeItem("breakfree_gemini_key");
  }
};

// Initialize the API client helper
const getGenerativeModel = (responseJson = true) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API_KEY_MISSING: Google Gemini API key is missing. Please configure VITE_GEMINI_API_KEY in a .env file or provide it in the application settings.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    ...(responseJson ? { generationConfig: { responseMimeType: "application/json" } } : {})
  });
};

/**
 * Rate limiter (simple delay queue to protect API client-side)
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
let lastRequestTime = 0;
const rateLimit = async (minDelayMs = 1000) => {
  const now = Date.now();
  const timeSinceLast = now - lastRequestTime;
  if (timeSinceLast < minDelayMs) {
    await delay(minDelayMs - timeSinceLast);
  }
  lastRequestTime = Date.now();
};

/**
 * Helper to call Gemini and handle errors
 */
async function callGemini(prompt, systemInstruction = '', responseJson = true) {
  try {
    await rateLimit(1500); // 1.5s client side rate-limit buffer

    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error("API_KEY_MISSING");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      systemInstruction: systemInstruction,
      ...(responseJson ? { generationConfig: { responseMimeType: "application/json" } } : {})
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new Error("EMPTY_RESPONSE: Gemini returned an empty response.");
    }

    if (responseJson) {
      try {
        return JSON.parse(text.trim());
      } catch (err) {
        console.error("JSON parsing error of Gemini output:", text, err);
        throw new Error(`PARSING_ERROR: The response returned was not valid JSON. Detail: ${err.message}`);
      }
    }

    return text;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    // Propagate developer-friendly or user-friendly errors
    if (error.message && error.message.includes("API_KEY_MISSING")) {
      throw new Error("API Key Missing: Please provide a valid VITE_GEMINI_API_KEY.");
    }
    if (error.message && error.message.includes("API key not valid")) {
      throw new Error("Invalid API Key: The provided Google Gemini API key is incorrect or active billing has failed.");
    }
    throw new Error(error.message || "Failed to contact Gemini AI. Please check your internet connection.");
  }
}

/**
 * STEP 2: Generate Recovery Plan
 */
export async function generateRecoveryPlan({ name, age, habit, severity, durationMonths, trigger, reward }) {
  const systemInstruction =
    "You are an expert cognitive behavioral therapist, neuroscientist, and addiction counselor. " +
    "You analyze a user's harmful habit and generate a highly personalized, scientifically-backed recovery plan. " +
    "You must return output in the requested JSON format exactly. Be encouraging, empathetic, yet scientifically rigorous.";

  const prompt = `
  Create a personalized recovery plan for:
  - User Name: ${name}
  - Age: ${age}
  - Habit to overcome: ${habit}
  - Severity level: ${severity} (on a scale of 1-10)
  - Duration of habit: ${durationMonths} months
  - Primary trigger: ${trigger}
  - Desired recovery reward/goal: ${reward}

  Generate a JSON response conforming strictly to this format:
  {
    "profileSummary": "A concise paragraph summarizing the habit profile in the light of neuro-behavioral science.",
    "riskFactors": ["At least 3 science-backed risk factors linked specifically to their triggers, age, or severity"],
    "habitLoop": {
      "trigger": "Neurological trigger explaining what prompts this habit",
      "routine": "The automatic behavior sequence",
      "reward": "The neurochemical reward/dopamine hit obtained, and why it is short-lived"
    },
    "psychologicalInsights": ["At least 3 psychological or cognitive insights regarding cognitive distortions behind this habit"],
    "roadmap": [
      { "phase": "Weeks 1-2: Detox & Awareness", "duration": "2 weeks", "focus": "Key behavioral tasks" },
      { "phase": "Weeks 3-6: Neuroplasticity & Habit Rewiring", "duration": "4 weeks", "focus": "Key habit substitutions" },
      { "phase": "Weeks 7-12: Relapse Prevention & Identity Shift", "duration": "6 weeks", "focus": "Lifestyle integration" }
    ],
    "strategies": [
      "Personalized Strategy 1 (Immediate cognitive reframing or environmental control)",
      "Personalized Strategy 2 (Healthy alternative habit loop mapping)",
      "Personalized Strategy 3 (Triggers warning system or friction building)"
    ],
    "motivationMessage": "An empathetic, highly motivational behavioral coaching sentence targeted at their chosen reward: ${reward}.",
    "affirmations": ["Affirmation 1", "Affirmation 2"]
  }
  `;

  return callGemini(prompt, systemInstruction);
}

/**
 * STEP 3 & 4 & 5: Daily Check-in & Relapse Predictor & Micro-Missions
 */
export async function analyzeDailyCheckIn({ mood, stress, sleep, energy, urgeLevel, timeSpent, status, notes }, profile) {
  const systemInstruction =
    "You are a clinical tracking coach. You analyze daily biometric data and habit check-ins to make a " +
    "behavioral relapse prediction, explain cognitive risks, and supply exactly 3 tiny actionable micro-missions " +
    "(each taking less than 5 minutes) designed to re-anchor the user. Return JSON conforming strictly to the requested format.";

  const prompt = `
  User Profile:
  - Habit: ${profile.habit}
  - Severity: ${profile.severity}/10
  - Triggers: ${profile.trigger}
  - Success Reward: ${profile.reward}

  Today's Data:
  - Mood: ${mood} (scale 1-5 where 5 is excellent)
  - Stress Level: ${stress} (scale 1-5 where 5 is high distress)
  - Sleep Quality: ${sleep} (scale 1-5 where 5 is excellent)
  - Energy Level: ${energy} (scale 1-5 where 5 is high energy)
  - Strong Urge/Cravings Level: ${urgeLevel} (scale 1-10 where 10 is immediate threat)
  - Time Spent in Habit Activity (if any): ${timeSpent} minutes
  - Result: ${status} (either 'success' or 'relapse')
  - Notes / Context / Incidents: "${notes || "None described"}"

  Calculate a risk percentage based on the habit cues, trigger frequency, mood state, lack of sleep, and urge levels. Generate exactly three micro-missions. Keep missions active and simple: e.g. "Do 10 jumping jacks", "Stretch and drink 1 glass of cold water", "Box-breathe for 2 minutes". Do not use general goals like "Don't use phone".

  Return a JSON response conforming strictly to this format:
  {
    "relapseChance": 0 to 100 integer reflecting the probability of a slip-up in the next 24 hours,
    "confidence": 0 to 100 percentage reflecting Gemini's confidence,
    "reason": "Brief paragraph explaining the risk calculation, connecting sleep, mood, notes or cravings",
    "highRiskPeriod": "Specific hours of the day or conditions (e.g. 'Late evening when alone', 'Under work stress' etc) where risk is hyper-elevated",
    "suggestedIntervention": "Detailed immediate action to take if the urge rises (e.g. 'implement a 20-minute delayed gratification window')",
    "missions": [
      {
        "id": "m1",
        "title": "A short active verb title",
        "description": "Clear instruction what to do in 2-5 minutes",
        "category": "Mindfulness or Physical or Social or Environment"
      },
      {
        "id": "m2",
        "title": "A short active verb title",
        "description": "Clear instruction what to do in 2-5 minutes",
        "category": "Mindfulness or Physical or Social or Environment"
      },
      {
        "id": "m3",
        "title": "A short active verb title",
        "description": "Clear instruction what to do in 2-5 minutes",
        "category": "Mindfulness or Physical or Social or Environment"
      }
    ]
  }
  `;

  return callGemini(prompt, systemInstruction);
}

/**
 * STEP 6: Emergency Mode Intervener
 */
export async function getEmergencyIntervention(profile, lastUrgeNote = "") {
  const systemInstruction =
    "You are a crisis responder for behavioral slips. When a user clicked the EMERGENCY button 'I feel like giving in', " +
    "you immediate step in with calming grounding exercises, reframing, and alternative options. " +
    "Return JSON format matching the schema requested. Remain intensely supportive, warm, firm, and grounding.";

  const prompt = `
  User is experiencing a significant urge to relapse:
  - Habit: ${profile.habit}
  - Severity: ${profile.severity}/10
  - Goal/Reward holding them: ${profile.reward}
  - User notes in the moment: "${lastUrgeNote || "Highly intense craving, feel close to breaking"}"

  Generate a neuro-behavioral emergency rescue plan. Include:
  1. A soothing coach response that takes 2-3 sentences.
  2. A physical grounding exercise (e.g. 5-4-3-2-1 sensory technique, muscle relaxation, or square breathing).
  3. A quick action alternative (that builds high physical friction or distracts attention immediately).
  4. A countdown challenge (a specific mental or physical activity taking 90 seconds to riding-out-the-wave: e.g. holding an ice cube, listening to a fast song).

  Return a JSON response conforming strictly to this format:
  {
    "response": "Calming, empowering message focusing on riding out the wave of dynamic neurological cravings.",
    "groundingExercise": "Step-by-step physical grounding exercise details.",
    "alternativeAction": "Immediate distraction task or high-friction behavioral detour.",
    "countdownSeconds": 90,
    "countdownTitle": "The Urge Ride-Out: Perform box breathing matching the pacer below"
  }
  `;

  return callGemini(prompt, systemInstruction);
}

/**
 * STEP 8: Reflection Journal Analysis
 */
export async function analyzeJournalReflection(notes, dailyHistory) {
  const systemInstruction =
    "You are a psychological growth mentor. You parse entries, evaluate mood metrics, summarize emotional states, " +
    "spot subconscious cognitive distortions and synthesize tomorrow's focus. Return JSON matching the schema.";

  const prompt = `
  Here is the user journal entry for today:
  "${notes}"

  Recent check-ins context:
  ${JSON.stringify(dailyHistory.slice(-3).map(h => ({ date: h.date, status: h.status, mood: h.mood, urge: h.urgeLevel })))}

  Conduct an emotional and cognitive review of today's behavior.
  Identify emotional patterns (e.g. self-sabotage, projection, fatigue, anxious stress).
  Suggest behavioral improvements.
  Summarize tomorrow's primary plan or mindset focus.

  Return a JSON response conforming strictly to this format:
  {
    "summary": "Concise paragraph summarizing the user's emotional and physical state today.",
    "emotionalPatterns": ["Pattern 1", "Pattern 2"],
    "improvements": ["Specific behavioral tweak 1", "Specific behavioral tweak 2"],
    "tomorrowPlan": "Mindset focus or action steps for tomorrow."
  }
  `;

  return callGemini(prompt, systemInstruction);
}
