/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Home, 
  Dumbbell, 
  ChefHat, 
  Heart, 
  Moon, 
  MessageSquare, 
  User, 
  RefreshCw,
  AlertCircle,
  Sparkles
} from 'lucide-react';

import { 
  UserProfile, 
  CycleStatus, 
  WorkoutPlan, 
  Meal, 
  SleepLog, 
  ChatMessage,
  Reminder
} from './types';

// Importing beautiful modular screens
import MobileFrame from './components/MobileFrame';
import Dashboard from './components/Dashboard';
import CycleIntelligence from './components/CycleIntelligence';
import DietPlanner from './components/DietPlanner';
import SleepHabits from './components/SleepHabits';
import TrainerChat from './components/TrainerChat';
import ProfileSettings from './components/ProfileSettings';
import WorkoutsPostures from './components/WorkoutsPostures';
import FlowStateVisualizer from './components/FlowStateVisualizer';
import { SparklesCore } from './components/Sparkles';

const navItems = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'diet', label: 'Diet', icon: ChefHat },
  { id: 'cycle', label: 'Cycle', icon: Heart },
  { id: 'sleep', label: 'Sleep', icon: Moon },
  { id: 'flow', label: 'Flow State', icon: Sparkles, animate: true },
  { id: 'chat', label: 'Coach', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");

  // Orchestrated Global Application States synchronizing with Node/Express Database
  const [profile, setProfile] = useState<UserProfile>({
    name: "Aria",
    age: 26,
    height: 168,
    weight: 62.5,
    fitnessGoal: "toning",
    fitnessLevel: "intermediate",
    dietPreference: "balanced",
    cycleStartDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    cycleLength: 28
  });

  const [cycleStatus, setCycleStatus] = useState<CycleStatus>({
    phase: 'Follicular',
    dayOfCycle: 6,
    daysUntilNext: 22,
    energyLevel: 'High',
    recommendedWorkoutType: 'Strength & HIIT Workouts',
    phaseDescription: "Estrogen is starting to climb, triggering elevated confidence, recovery speed and performance capacity.",
    dietSuggestion: "Eat lean bio-available iron sources and broccoli to metabolize hormones."
  });

  const [waterIntake, setWaterIntake] = useState(1250);
  const [waterTarget, setWaterTarget] = useState(2500);
  
  const [habits, setHabits] = useState({
    workoutCompleted: false,
    mealsLogged: false,
    sleepCompleted: true,
    hydrationCompleted: false,
  });

  const [meals, setMeals] = useState<Meal[]>([]);
  const [sleepHistory, setSleepHistory] = useState<SleepLog[]>([]);
  const [weightTracker, setWeightTracker] = useState<{ date: string; weight: number }[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan>({
    dayName: "Follicular Conditioning",
    intensityScore: "Medium",
    exercises: [],
    notes: "Dynamic sets to support clean athletic output."
  });

  // Pull initial state on boot
  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error("Backend server is starting up or unreachable");
      const data = await res.json();
      
      setProfile(data.profile);
      setCycleStatus(data.cycleStatus);
      setWaterIntake(data.waterIntake);
      setWaterTarget(data.waterTarget);
      setHabits(data.habits);
      setMeals(data.meals);
      setSleepHistory(data.sleepHistory);
      setWeightTracker(data.weightTracker);
      setChatHistory(data.chatHistory);
      setReminders(data.reminders || []);
      setErrorText("");
    } catch (err: any) {
      console.error("Error fetching state:", err.message);
      setErrorText("Could not sync with the Athly backend. Retrying shortly...");
    } finally {
      setLoading(false);
    }
  };

  // Pull cycle-appropriate customized workouts plan from backend
  const fetchWorkoutPlan = async () => {
    try {
      const res = await fetch('/api/workouts/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setWorkoutPlan(data);
      }
    } catch (err) {
      console.error("Workout build failed:", err);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // Sync workouts every time the profile cycle changes
  useEffect(() => {
    if (!loading) {
      fetchWorkoutPlan();
    }
  }, [
    profile?.fitnessGoal,
    profile?.fitnessLevel,
    profile?.cycleStartDate,
    profile?.cycleLength,
    loading
  ]);

  // Handle Updates
  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setCycleStatus(data.cycleStatus);
        
        // Refetch whole state to sync trackers
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddWater = async (amount: number) => {
    const nextIntake = amount < 0 ? 0 : waterIntake + amount;
    const completed = nextIntake >= waterTarget;
    setWaterIntake(nextIntake);

    try {
      await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          waterIntake: nextIntake,
          habits: { hydrationCompleted: completed }
        })
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleHabit = async (key: string, val: boolean) => {
    try {
      await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habits: { [key]: val }
        })
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMeal = async (meal: Omit<Meal, 'isCompleted'>) => {
    try {
      const res = await fetch('/api/meals/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(meal)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleMeal = async (mealName: string) => {
    try {
      const res = await fetch('/api/meals/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealName })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSleep = async (sleepTime: string, wakeTime: string) => {
    try {
      const res = await fetch('/api/sleep/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sleepTime, wakeTime })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (text: string) => {
    try {
      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      if (res.ok) {
        const data = await res.json();
        setChatHistory(data.chatHistory);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReminder = async (title: string, time: string, category: 'hydration' | 'workout' | 'sleep' | 'cycle' | 'other', message: string) => {
    try {
      const res = await fetch('/api/reminders/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, time, category, message })
      });
      if (res.ok) {
        const data = await res.json();
        setReminders(data.reminders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleReminder = async (id: string) => {
    try {
      const res = await fetch('/api/reminders/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        setReminders(data.reminders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteReminder = async (id: string) => {
    try {
      const res = await fetch('/api/reminders/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        setReminders(data.reminders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      const res = await fetch('/api/reminders/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        setReminders(data.reminders);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Nav tab renderer selection switcher helper
  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            profile={profile}
            cycleStatus={cycleStatus}
            waterIntake={waterIntake}
            waterTarget={waterTarget}
            habits={habits}
            meals={meals}
            weightTracker={weightTracker}
            onAddWater={handleAddWater}
            onToggleHabit={handleToggleHabit}
            onNavigate={setActiveTab}
            reminders={reminders}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onCompleteReminder={handleCompleteReminder}
            onDeleteReminder={handleDeleteReminder}
          />
        );
      case 'workouts':
        return (
          <WorkoutsPostures 
            workoutPlan={workoutPlan}
            profile={profile}
          />
        );
      case 'diet':
        return (
          <DietPlanner 
            profile={profile}
            meals={meals}
            onAddMeal={handleAddMeal}
            onToggleMeal={handleToggleMeal}
          />
        );
      case 'cycle':
        return (
          <CycleIntelligence 
            profile={profile}
            cycleStatus={cycleStatus}
          />
        );
      case 'sleep':
        return (
          <SleepHabits 
            sleepHistory={sleepHistory}
            onAddSleep={handleAddSleep}
          />
        );
      case 'flow':
        return (
          <FlowStateVisualizer 
            profile={profile}
            cycleStatus={cycleStatus}
          />
        );
      case 'chat':
        return (
          <TrainerChat 
            chatHistory={chatHistory}
            cycleStatus={cycleStatus}
            onSubmitMessage={handleSendMessage}
          />
        );
      case 'profile':
        return (
          <ProfileSettings 
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
          />
        );
      default:
        return <div className="p-6 text-neutral-400">Section under sync active state.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-neutral-200 font-sans flex flex-col md:flex-row overflow-hidden relative">
      
      {/* Background Sparkles Effect */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-45">
        <SparklesCore
          id="workspace-sparkles"
          background="transparent"
          minSize={0.4}
          maxSize={1.2}
          particleDensity={35}
          particleColor="#F472B6"
          speed={0.6}
        />
      </div>

      {/* DESKTOP SIDEBAR - Hidden on mobile screens */}
      <aside className="relative z-10 hidden md:flex flex-col w-64 bg-[#111115] border-r border-white/5 shrink-0 justify-between select-none">
        {/* Top branding section */}
        <div className="p-6 pb-2">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#F472B6] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#F472B6]/20">
              <Dumbbell className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-black text-white tracking-widest font-display">ATHLY.AI</span>
          </div>
          <p className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Active Sync: Live Coach</p>
        </div>

        {/* Navigation items panel */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar_nav_${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold tracking-tight transition-all duration-200 ${
                  isSelected 
                    ? 'bg-[#F472B6]/10 text-[#F472B6] border-l-4 border-[#F472B6]' 
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                }`}
              >
                <IconComponent className={`w-4 h-4 ${item.animate && isSelected ? 'animate-pulse' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom profile and health status block */}
        <div className="p-4 border-t border-white/5 bg-[#16161A]/40 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#F472B6] to-[#6366F1] flex items-center justify-center text-xs font-black text-black">
              {profile.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 className="text-xs font-bold text-white leading-none">{profile.name}</h4>
              <span className="text-[10px] text-zinc-500 font-mono pt-1 block">{cycleStatus.phase} Phase</span>
            </div>
          </div>
          <p className="text-[10px] text-zinc-400 leading-normal bg-neutral-950/40 p-2.5 rounded-xl border border-white/5">
            Recommended: <span className="text-[#F472B6] font-bold">{cycleStatus.recommendedWorkoutType}</span>
          </p>
        </div>
      </aside>

      {/* MAIN VIEW CONTROLLER / WORKSPACE AREA */}
      <div className="flex-1 flex flex-col h-screen min-h-screen overflow-hidden relative z-10">
        
        {/* MOBILE GLASS HEADER Bar (Appears on screens < md) */}
        <header className="md:hidden bg-neutral-950/85 backdrop-blur-md px-6 py-3 border-b border-white/5 flex justify-between items-center z-40 shrink-0 select-none">
          <div className="flex items-center gap-2">
            <div className="w-5.5 h-5.5 rounded-md bg-gradient-to-br from-[#F472B6] to-[#6366F1] flex items-center justify-center shadow-md">
              <Dumbbell className="w-3 h-3 text-black" />
            </div>
            <span className="text-sm font-black text-white tracking-widest font-display">ATHLY.AI</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#F472B6]/10 border border-[#F472B6]/20 text-[10px] text-[#F472B6] font-bold rounded-full">
            <span className="w-1.5 h-1.5 bg-[#F472B6] rounded-full animate-ping"></span>
            <span>{cycleStatus.phase}</span>
          </div>
        </header>

        {/* CONTENT VIEWPORT */}
        <main className="flex-1 overflow-y-auto pb-24 md:pb-6 custom-scrollbar bg-transparent">
          
          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center z-50 p-6 text-center">
              <RefreshCw className="w-10 h-10 text-[#F472B6] animate-spin mb-4" />
              <h3 className="text-base font-bold text-white">Engaging Coach Engines</h3>
              <p className="text-xs text-neutral-400 mt-2 max-w-[240px] leading-relaxed">
                Athly is planning metabolic diets, cycle dates, and calibrating your posture correction trackers...
              </p>
            </div>
          )}

          {/* Synchronizing issues alert */}
          {errorText && (
            <div className="mx-6 mt-4 p-3 bg-red-950/40 border border-red-900/50 rounded-2xl flex gap-2 items-start text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <p>{errorText}</p>
            </div>
          )}

          {/* Core Workspace Wrapper */}
          <div className="max-w-7xl w-full mx-auto md:px-8 py-2 md:py-6">
            {renderScreen()}
          </div>
        </main>

        {/* MOBILE FOOTER NAVBAR - Hidden on desktop screens */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-neutral-950/95 backdrop-blur border-t border-white/5 px-2 py-2.5 flex justify-between items-center z-45 shrink-0 select-none pb-4">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav_${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex flex-col items-center gap-1 transition ${
                  isSelected ? 'text-[#F472B6]' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <IconComponent className="w-4.5 h-4.5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </button>
            );
          })}
        </nav>
        
      </div>
      
    </div>
  );
}
