/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI client only if the key is present
const hasApiKey = !!process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (hasApiKey) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Global In-Memory Store to support high-fidelity, real-time backend state, user synchronization & profiles
const store = {
  profile: {
    name: "Aria",
    age: 26,
    height: 168,
    weight: 62.5,
    fitnessGoal: "toning",
    fitnessLevel: "intermediate",
    dietPreference: "balanced",
    cycleStartDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days ago
    cycleLength: 28
  },
  waterIntake: 1250, // ml
  waterTarget: 2500, // ml
  habits: {
    workoutCompleted: false,
    mealsLogged: true,
    sleepCompleted: true,
    hydrationCompleted: false,
  },
  meals: [
    { name: "Avocado & Spinach Toast", calories: 340, carbs: 35, protein: 12, fat: 18, description: "Two slices of whole-gain toast topped with seasoned smashed avocado, raw spinach, and two poached eggs.", isCompleted: true },
    { name: "Sautéed Lemon Herb Salmon", calories: 510, carbs: 20, protein: 42, fat: 22, description: "Grilled wild-caught salmon served alongside custom garlic-parmesan quinoa and roasted string beans.", isCompleted: true },
    { name: "Creamy Vegan Peanut Butter Tofu Bowl", calories: 430, carbs: 45, protein: 24, fat: 16, description: "Pan-fried tofu cubes dipped in spicy peanut-lime sauce over mixed field greens and cauliflower rice.", isCompleted: false },
    { name: "Greek Yogurt Berry Parfait", calories: 230, carbs: 25, protein: 18, fat: 5, description: "Low-fat Greek yogurt layered with raw fresh blueberries, crushed almonds, and organic chia seeds.", isCompleted: true },
  ],
  sleepHistory: [
    { date: "2026-05-20", sleepTime: "22:30", wakeTime: "06:30", duration: 8.0, qualityScore: 88, recoveryFeedback: "Excellent sleep. Rem sleep was optimal, boosting emotional wellness. Ideal for strength workouts." },
    { date: "2026-05-21", sleepTime: "23:00", wakeTime: "06:00", duration: 7.0, qualityScore: 78, recoveryFeedback: "Moderately rested. Deep sleep slightly interrupted. High energy levels remain; remember to hydrate." }
  ],
  weightTracker: [
    { date: "May 1", weight: 64.0 },
    { date: "May 5", weight: 63.6 },
    { date: "May 10", weight: 63.2 },
    { date: "May 15", weight: 62.8 },
    { date: "May 20", weight: 62.5 }
  ],
  chatHistory: [
    { id: "init-1", sender: 'ai', text: "Welcome Aria. I am Athly, your dedicated wellness companion. Based on your current calendar tracker, you are on Day 6 of your cycle (Follicular Phase) - meaning your strength and stamina are climbing. Perfect time for toning workouts. How are you feeling today?", timestamp: "6:00 PM" }
  ],
  reminders: [
    { id: "rem-1", title: "Morning Rehydration Boost", time: "08:30", category: "hydration", enabled: true, dynamic: true, message: "Start with 300ml mineralized water to kickstart metabolic systems.", completedToday: false },
    { id: "rem-2", title: "Cycle Energy Check-in", time: "11:00", category: "cycle", enabled: true, dynamic: true, message: "You are in Follicular phase. Try peak intensity squats & progressive overload focus today!", completedToday: false },
    { id: "rem-3", title: "Autonomous Posture Alignment", time: "15:00", category: "workout", enabled: true, dynamic: false, message: "Brief posture check with coach tracker. Open Workouts to alignment check.", completedToday: false },
    { id: "rem-4", title: "Circadian Rhythm Wind Down", time: "21:30", category: "sleep", enabled: true, dynamic: true, message: "Switch off high-luminance screens. Plan bedtime for 22:30 to align with target sleep goal.", completedToday: false }
  ]
};

// Calculate cycle status details biomechanically
function getCycleStatusCalculations(startDateStr: string, totalCycleLength: number) {
  const startDate = new Date(startDateStr);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const currentDayOfCycle = (diffDays % totalCycleLength) + 1;
  const daysUntilNext = totalCycleLength - currentDayOfCycle;

  let phase: 'Menstrual' | 'Follicular' | 'Ovulatory' | 'Luteal' = 'Follicular';
  let energyLevel: 'Low' | 'High' | 'Peak' | 'Moderate' = 'High';
  let recommendedWorkoutType = 'Strength Training & HIIT';
  let phaseDescription = 'Estrogen is steadily rising, boosting your recovery rate, concentration, and performance threshold. Maximize training gains now.';
  let dietSuggestion = 'Incorporate lean iron-rich proteins, whole complex grains, and cruciferous vegetables like broccoli to help metabolize estrogen.';

  if (currentDayOfCycle >= 1 && currentDayOfCycle <= 5) {
    phase = 'Menstrual';
    energyLevel = 'Low';
    recommendedWorkoutType = 'Yoga, Stretching & Walking';
    phaseDescription = 'Progesterone and estrogen levels are at their lowest. Focus on passive stretching, hydration, rest, and low-impact movement.';
    dietSuggestion = 'Warm, comforting soups, warming herbs, cacao, and hydration with plenty of magnesium-rich pumpkins seeds/dark leafy greens.';
  } else if (currentDayOfCycle >= 6 && currentDayOfCycle <= 11) {
    phase = 'Follicular';
    energyLevel = 'High';
    recommendedWorkoutType = 'Cardio, HIIT & Progressive Overload';
    phaseDescription = 'Stamina starts to peak as hormone levels surge. Excellent period to push intensity, attempt personal records, and build power.';
    dietSuggestion = 'Fermented foods (sauerkraut, yogurt) to support biome metabolism and dynamic foods like celery, cucumbers, and seeds.';
  } else if (currentDayOfCycle >= 12 && currentDayOfCycle <= 16) {
    phase = 'Ovulatory';
    energyLevel = 'Peak';
    recommendedWorkoutType = 'High-Intensity Strength & Conditioning';
    phaseDescription = 'Luteinizing Hormone (LH) and Estrogen peak, triggering ovulation. High athletic focus, endurance, and confidence.';
    dietSuggestion = 'Hydrated raw veggies, light fibers, almonds, and lean proteins like salmon or grilled tofu with citrus oils.';
  } else {
    phase = 'Luteal';
    energyLevel = 'Moderate';
    recommendedWorkoutType = 'Pilates, Steady-State Cardio & Mobility';
    phaseDescription = 'Progesterone increases as the body prepares for cycle reboot. Metabolism is slightly higher but fatigue can accumulate.';
    dietSuggestion = 'Complex carbohydrates (sweet potato, squash, quinoa) to sustain serotonin levels and minimize PMS cravings.';
  }

  return {
    phase,
    dayOfCycle: currentDayOfCycle,
    daysUntilNext,
    energyLevel,
    recommendedWorkoutType,
    phaseDescription,
    dietSuggestion
  };
}

// ----------------------------------------------------
// REST API ENDPOINTS
// ----------------------------------------------------

// Get current state
app.get('/api/state', (req, res) => {
  const calculations = getCycleStatusCalculations(store.profile.cycleStartDate, store.profile.cycleLength);
  res.json({
    profile: store.profile,
    cycleStatus: calculations,
    waterIntake: store.waterIntake,
    waterTarget: store.waterTarget,
    habits: store.habits,
    meals: store.meals,
    sleepHistory: store.sleepHistory,
    weightTracker: store.weightTracker,
    chatHistory: store.chatHistory,
    reminders: store.reminders
  });
});

// Update Profile
app.post('/api/profile', (req, res) => {
  const { name, age, height, weight, fitnessGoal, fitnessLevel, dietPreference, cycleStartDate, cycleLength } = req.body;
  
  if (name) store.profile.name = name;
  if (age) store.profile.age = Number(age);
  if (height) store.profile.height = Number(height);
  if (weight) store.profile.weight = Number(weight);
  if (fitnessGoal) store.profile.fitnessGoal = fitnessGoal;
  if (fitnessLevel) store.profile.fitnessLevel = fitnessLevel;
  if (dietPreference) store.profile.dietPreference = dietPreference;
  if (cycleStartDate) store.profile.cycleStartDate = cycleStartDate;
  if (cycleLength) store.profile.cycleLength = Number(cycleLength);

  // Sync weight tracker logic if new weight registered
  if (weight) {
    const todayStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const exists = store.weightTracker.find(w => w.date === todayStr);
    if (!exists) {
      store.weightTracker.push({ date: todayStr, weight: Number(weight) });
    } else {
      exists.weight = Number(weight);
    }
  }

  const calculations = getCycleStatusCalculations(store.profile.cycleStartDate, store.profile.cycleLength);
  res.json({ profile: store.profile, cycleStatus: calculations });
});

// Edit Habits / Hydration
app.post('/api/habits', (req, res) => {
  const { waterIntake, habits } = req.body;
  if (waterIntake !== undefined) store.waterIntake = Math.max(0, Number(waterIntake));
  if (habits !== undefined) {
    store.habits = { ...store.habits, ...habits };
  }
  res.json({ waterIntake: store.waterIntake, habits: store.habits });
});

// Add new reminder
app.post('/api/reminders/add', (req, res) => {
  const { title, time, category, message } = req.body;
  if (!title || !time || !category) {
    return res.status(400).json({ error: "Missing required reminder fields" });
  }

  const newReminder = {
    id: `rem-${Date.now()}`,
    title,
    time,
    category,
    enabled: true,
    dynamic: false,
    message: message || "",
    completedToday: false
  };

  store.reminders.push(newReminder);
  res.json({ success: true, reminders: store.reminders });
});

// Toggle reminder active state
app.post('/api/reminders/toggle', (req, res) => {
  const { id } = req.body;
  const reminder = store.reminders.find(r => r.id === id);
  if (!reminder) {
    return res.status(404).json({ error: "Reminder not found" });
  }
  reminder.enabled = !reminder.enabled;
  res.json({ success: true, reminders: store.reminders });
});

// Toggle reminder completed state
app.post('/api/reminders/complete', (req, res) => {
  const { id } = req.body;
  const reminder = store.reminders.find(r => r.id === id);
  if (!reminder) {
    return res.status(404).json({ error: "Reminder not found" });
  }
  reminder.completedToday = !reminder.completedToday;
  res.json({ success: true, reminders: store.reminders });
});

// Delete reminder
app.post('/api/reminders/delete', (req, res) => {
  const { id } = req.body;
  store.reminders = store.reminders.filter(r => r.id !== id);
  res.json({ success: true, reminders: store.reminders });
});

// Sleep Logs Adding
app.post('/api/sleep/log', (req, res) => {
  const { sleepTime, wakeTime } = req.body;
  if (!sleepTime || !wakeTime) {
    return res.status(400).json({ error: "Missing sleepTime or wakeTime" });
  }

  // Calculate sleeping difference duration
  const [sHour, sMin] = sleepTime.split(':').map(Number);
  const [wHour, wMin] = wakeTime.split(':').map(Number);
  
  let diffMin = (wHour * 60 + wMin) - (sHour * 60 + sMin);
  if (diffMin < 0) diffMin += 24 * 60; // wrapped past midnight

  const durationHours = Math.round((diffMin / 60) * 10) / 10;
  
  // Custom sleep quality scoring calculation
  let qualityScore = 50; 
  if (durationHours >= 7 && durationHours <= 9) {
    qualityScore += 35; // optimal timing
  } else if (durationHours > 9) {
    qualityScore += 20; // over-sleeping
  } else {
    qualityScore += Math.floor(durationHours * 4); // under-sleeping
  }

  // Quality multipliers
  const dateToday = new Date().toISOString().split('T')[0];
  let recoveryFeedback = "Ensure a cooler bedroom environment and switch off digital blue-ray exposure 60 mins before sleep to aid natural melatonin excretion.";

  if (durationHours > 7.5) {
    recoveryFeedback = "Deep sleep state optimal for muscle cell reconstruction and brain cleansing. Ready to perform high intensity routines today!";
  } else if (durationHours >= 6.5) {
    recoveryFeedback = "Adequate recovery, although light sleep predominated. Try magnesium drinks or organic herbal teas to deepen stage 3 non-REM.";
  } else {
    qualityScore = Math.max(qualityScore - 20, 30);
    recoveryFeedback = "Elevated cortisol risk. High hormonal stress detected. We strongly advise adjusting workout intensity to slow pilates, flexibility or yoga.";
  }

  const log = {
    date: dateToday,
    sleepTime,
    wakeTime,
    duration: durationHours,
    qualityScore,
    recoveryFeedback
  };

  store.sleepHistory.push(log);
  store.habits.sleepCompleted = true;
  res.json({ logs: store.sleepHistory, latest: log });
});

// Log custom meal
app.post('/api/meals/log', (req, res) => {
  const { name, calories, carbs, protein, fat, description } = req.body;
  if (!name || !calories) {
    return res.status(400).json({ error: "Name and calories are required parameters." });
  }
  const customMeal = {
    name,
    calories: Number(calories),
    carbs: Number(carbs || 15),
    protein: Number(protein || 10),
    fat: Number(fat || 8),
    description: description || "Freshly logged wellness snack/meal.",
    isCompleted: true
  };
  store.meals.push(customMeal);
  store.habits.mealsLogged = true;
  res.json({ meals: store.meals, added: customMeal });
});

// Toggle meal state
app.post('/api/meals/toggle', (req, res) => {
  const { mealName } = req.body;
  const match = store.meals.find(m => m.name === mealName);
  if (match) {
    match.isCompleted = !match.isCompleted;
  }
  res.json({ meals: store.meals });
});

const workoutNotesCache = new Map<string, string>();

function getDefaultSuggestion(phase: string, goal: string): string {
  const goalClean = goal === 'toning' ? 'toning & pelvic strength' : (goal === 'fat_loss' ? 'fat loss & metabolic acceleration' : 'strength & endurance loads');
  switch (phase) {
    case 'Menstrual':
      return `During your Menstrual Phase, hormone levels are low, and your body naturally seeks rest and restoration. Focus on gentle movement like child's pose or butterfly stretches to ease pelvic congestion. Prioritize hydration and recovery to align with your ${goalClean} goals.`;
    case 'Follicular':
      return `Estrogen is rising during your Follicular Phase, steadily boosting your stamina, muscle recovery rate, and pain tolerance. This is the optimal window to push your physical limits, focus on progressive muscle overload, and advance towards your ${goalClean} targets.`;
    case 'Ovulatory':
      return `With estrogen peaking at Ovulation, your athletic focus, voluntary muscle activation, and self-confidence are at their maximum. Capitalize on this metabolic sweet spot by training at high intensity and emphasizing core engagement for your ${goalClean} journey.`;
    case 'Luteal':
    default:
      return `Progesterone is dominant during your Luteal Phase, raising your body temperature and heart rate. Focus on steady-state active recovery, Pilates, and mobility holds to prevent fatigue accumulation while continuing to support your ${goalClean} progress.`;
  }
}

// GET Daily Workout Plan
app.post('/api/workouts/build', async (req, res) => {
  const cycleStatus = getCycleStatusCalculations(store.profile.cycleStartDate, store.profile.cycleLength);
  const { fitnessGoal, fitnessLevel } = store.profile;

  // Let's create high-fidelity personalized dynamic plans according to the parameters 
  // Custom biomechanically optimized templates based on goals
  let exerciseLibrary: any[] = [];
  let noteText = "";

  if (cycleStatus.phase === "Menstrual") {
    noteText = "Your low hormonal levels suggest restorative practices. Keep strain to a minimum to allow endometrial support.";
    exerciseLibrary = [
      { id: "e1", name: "Deep Diaphragmatic Child's Pose", category: "Yoga/Stretching", sets: 1, reps: "3 minutes focus", rest: "None", instruction: "Kneel, fold forward, let belly descend organically. Focus wholly on rhythmic belly expansion and pelvic relaxation." },
      { id: "e2", name: "Gentle Butterfly Stretch", category: "Yoga/Stretching", sets: 2, reps: "60s hold", rest: "20s", instruction: "Sit, soles of feet fully touch, capture toes, gently ripple thighs down to stretch pelvic floors." },
      { id: "e3", name: "Low-Intensity Air Squats", category: "Squats", sets: 3, reps: "10 slow reps", rest: "60s", instruction: "Maintain perfect flat back. Place feet shoulder-width, engage core slightly, bend knees slowly while keeping knees over feet, and push back up." },
      { id: "e4", name: "Supported Floor Plank Touch", category: "Plank", sets: 2, reps: "25s hold", rest: "45s", instruction: "Stabilize forearm bridges from knees or toes. Focus on perfect cervical-lumbar flat alignment." }
    ];
  } else if (cycleStatus.phase === "Follicular" || cycleStatus.phase === "Ovulatory") {
    noteText = "Stamina and strength peaks! Excellent resistance output. Aim to hit muscular exhaustion safely.";
    exerciseLibrary = [
      { id: "ex-s1", name: "Dynamic Bodyweight Deep Squats", category: "Squats", sets: 4, reps: "15 reps", rest: "45s", instruction: "Stand wide, descend deep below parallel line (hips lower than knees). Avoid forward toe-shifting. Squeeze glutes upwards." },
      { id: "ex-s2", name: "Solid Elbow-Forearm Plank", category: "Plank", sets: 3, reps: "45s hold", rest: "30s", instruction: "Squeeze abdominal wall, keep shoulders stacked perfectly over elbows, neutralize head and avoid lumbar sagging." },
      { id: "ex-s3", name: "DB Dumbbell Overhead Press", category: "Overhead Press", sets: 3, reps: "12 reps", rest: "60s", instruction: "Press weight dumbbells straight overhead from collarbones without lumbar hyperextension. Keep neck neutral." },
      { id: "ex-s4", name: "Athletic Alternate Lunges", category: "Lunges", sets: 3, reps: "10 reps per leg", rest: "45s", instruction: "Step forward wide, drop back knee to hover 1 inch off the physical floor, alignment check: front knee remains behind front toe." }
    ];
  } else {
    // Luteal Phase
    noteText = "Aerobic and core stability are optimal. Fluid, endurance-focused movements with clean postural holds.";
    exerciseLibrary = [
      { id: "ex-l1", name: "Steady Tempos Air Squats", category: "Squats", sets: 3, reps: "12 reps", rest: "40s", instruction: "Down for 3s, hold for 1s, explode upward. Develop high lactic lactic capacity with correct spinal posture." },
      { id: "ex-l2", name: "Plank Knee-to-Elbow Cruisers", category: "Plank", sets: 3, reps: "30s hold", rest: "45s", instruction: "Perform high solid pushup plank. Alternately drive right knee to right elbow slowly with tight abdominal squeezing." },
      { id: "ex-l3", name: "Strict Pushups", category: "Push-ups", sets: 3, reps: "8-10 reps", rest: "60s", instruction: "Set hands under chest, lower in one flat board, elbows flare backward 45 degrees, push fully to lock out." },
      { id: "ex-l4", name: "Standing Overhead Arm Press", category: "Overhead Press", sets: 3, reps: "12 light reps", rest: "45s", instruction: "Isolate shoulders completely. Raise straight arms vertically, keeping lower body stationary and ribcage pinned." }
    ];
  }

  // If AI Gemini API is initialized and active, let's decorate the notes and structure with authentic tailored trainer suggestions!
  const cacheKey = `${fitnessGoal}_${fitnessLevel}_${cycleStatus.phase}_${cycleStatus.dayOfCycle}`;
  if (workoutNotesCache.has(cacheKey)) {
    noteText = workoutNotesCache.get(cacheKey)!;
  } else if (ai) {
    try {
      const gResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate a short, empowering 2-3 sentence AI Fitness Trainer suggestion for Aria:
                   Details: Goal matches '${fitnessGoal}', fitness level is '${fitnessLevel}', current cycle is '${cycleStatus.phase} Phase' (Day ${cycleStatus.dayOfCycle}).
                   Ensure it sounds supportive, science-validated, and addresses female biological timing for performance tuning.`,
      });
      if (gResponse.text) {
        noteText = gResponse.text.trim();
        workoutNotesCache.set(cacheKey, noteText);
      } else {
        noteText = getDefaultSuggestion(cycleStatus.phase, fitnessGoal);
      }
    } catch (e: any) {
      console.warn("Gemini workout text prompt decoration warning:", e.message);
      noteText = getDefaultSuggestion(cycleStatus.phase, fitnessGoal);
    }
  } else {
    noteText = getDefaultSuggestion(cycleStatus.phase, fitnessGoal);
  }

  res.json({
    dayName: `${cycleStatus.phase} Routine (Day ${cycleStatus.dayOfCycle})`,
    intensityScore: cycleStatus.energyLevel === "Peak" || cycleStatus.energyLevel === "High" ? "High" : (cycleStatus.energyLevel === "Moderate" ? "Medium" : "Low"),
    exercises: exerciseLibrary,
    notes: noteText
  });
});

// Chat AI Endpoint - fully customized with user parameters and actual history
app.post('/api/coach/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Missing message query" });
  }

  const cycleStatus = getCycleStatusCalculations(store.profile.cycleStartDate, store.profile.cycleLength);
  const contextPrompt = `You are "Athly", an elite female athletic coach, pelvic-health advocate, and smart clinical nutritionist.
You are coaching Aria. Her details are:
- Age: ${store.profile.age} years old
- Goal: ${store.profile.fitnessGoal} (e.g., fat loss / toning)
- Level: ${store.profile.fitnessLevel}
- Dietary state: ${store.profile.dietPreference}
- Menstrual standing: Day ${cycleStatus.dayOfCycle} (${cycleStatus.phase} Phase, Hormone levels match: energy level is ${cycleStatus.energyLevel}).

Guidelines:
1. Speak with elite credentials: write concisely (1-4 short structural paragraphs), compassionate, motivational, yet grounded in physiological performance sciences.
2. Incorporate female-specific cycle chemistry naturally when appropriate (e.g. low estrogen vs progesterone support).
3. Do not assume fake tech larping data or telemetry logs.
4. Keep the output beautifully structured in Markdown format.

Active user message: "${message}"`;

  // Update backend history with user query
  const timestamp = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  store.chatHistory.push({ id: Math.random().toString(36), sender: 'user', text: message, timestamp });

  if (ai) {
    try {
      const gResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contextPrompt,
        config: {
          systemInstruction: "You are active as Athly, the premium female AI coach. Guide athletes confidently."
        }
      });

      const responseText = gResponse.text ? gResponse.text.trim() : "I am processing your training metrics. Squeeze high value out of your follicular state with a recovery shake!";
      const aiMsg = { id: Math.random().toString(36), sender: 'ai' as const, text: responseText, timestamp };
      store.chatHistory.push(aiMsg);
      return res.json({ response: responseText, chatHistory: store.chatHistory });
    } catch (err: any) {
      console.error("Gemini chat error:", err);
      // Fallback response
      const fallbackResponse = `Hi Aria! Beautiful inquiry! Since your current cycle is in the ${cycleStatus.phase} phase (Day ${cycleStatus.dayOfCycle}), your progesterone levels are adjusting. Focus on adequate electrolytes, whole food carbs, and steady state workouts. Let me know what specific questions you have about modifying your sets!`;
      const aiMsg = { id: Math.random().toString(36), sender: 'ai' as const, text: fallbackResponse, timestamp };
      store.chatHistory.push(aiMsg);
      return res.json({ response: fallbackResponse, chatHistory: store.chatHistory });
    }
  } else {
    // Elegant system fallback if API keys are missing completely
    let fallbackText = `I am analyzing your query! As you are currently in the **${cycleStatus.phase} Phase (Day ${cycleStatus.dayOfCycle})**, your body is primed for **${cycleStatus.recommendedWorkoutType}**. 

For optimal nutrition, prioritize **${cycleStatus.dietSuggestion}** to maintain blood sugar consistency and optimize glycogen loads. Try minimizing high inflammatory snacks to avoid sluggish cycles. Would you like me to map out a precise cycle-adapted meals schedule for today?`;
    
    if (message.toLowerCase().includes("fat loss") || message.toLowerCase().includes("plan")) {
      fallbackText = `### Your 7-Day Cycle-Adapted Fat Loss & Toning Plan
Given your current standing in the **The Follicular/Ovulatory Window (Day 6-12)**, your metabolic machinery is highly responsive:

- **Days 1-3 (Peak Strength & Toning)**: Focus on deep functional resistance (Squats, Dumbbell Presses). Aim for progressive loads.
- **Days 4-5 (Aerobic Focus & Cardio)**: HIIT circuits (30s peak, 30s light recovery for 15 minutes).
- **Days 6-7 (Mindfulness, Recovery & Hormonal Regulation)**: Dynamic pelvic stretching, steady abdominal bracing, rest.

#### Cycle Nutritional Tip:
Emphasize zinc-dense proteins, healthy avocados, and hydration targets exceeding 2.5L. `;
    }

    const aiMsg = { id: Math.random().toString(36), sender: 'ai' as const, text: fallbackText, timestamp };
    store.chatHistory.push(aiMsg);
    return res.json({ response: fallbackText, chatHistory: store.chatHistory });
  }
});


// ----------------------------------------------------
// VITE AND SERVING INFRASTRUCTURE
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Elegant fallback: if __dirname ends with 'dist', use it; otherwise, use process.cwd()/dist mirroring the build tree
    const distPath = __dirname.endsWith('dist') ? __dirname : path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Athly Full-Stack Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
