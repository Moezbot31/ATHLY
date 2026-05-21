/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChefHat, Flame, Apple, Sparkles, Plus, CheckCircle, Circle, AlertCircle } from 'lucide-react';
import { UserProfile, DailyDiet, Meal } from '../types';

interface DietPlannerProps {
  profile: UserProfile;
  meals: Meal[];
  onAddMeal: (meal: Omit<Meal, 'isCompleted'>) => void;
  onToggleMeal: (name: string) => void;
}

export default function DietPlanner({ profile, meals, onAddMeal, onToggleMeal }: DietPlannerProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [mealName, setMealName] = useState("");
  const [calInput, setCalInput] = useState("");
  const [carbInput, setCarbInput] = useState("");
  const [protInput, setProtInput] = useState("");
  const [fatInput, setFatInput] = useState("");
  const [mealDesc, setMealDesc] = useState("");
  const [errorText, setErrorText] = useState("");

  // Targets based on user goals
  const targetCalories = profile.fitnessGoal === 'fat_loss' ? 1600 : (profile.fitnessGoal === 'toning' ? 1800 : 2200);
  const targetProtein = profile.fitnessGoal === 'muscle_gain' ? 120 : 90; // grams
  const targetCarbs = profile.fitnessGoal === 'fat_loss' ? 140 : 200; // grams
  const targetFat = 60; // grams

  // Current calculated totals
  const totalCals = meals.filter(m => m.isCompleted).reduce((sum, item) => sum + item.calories, 0);
  const totalC_carbs = meals.filter(m => m.isCompleted).reduce((sum, item) => sum + item.carbs, 0);
  const totalC_prot = meals.filter(m => m.isCompleted).reduce((sum, item) => sum + item.protein, 0);
  const totalC_fat = meals.filter(m => m.isCompleted).reduce((sum, item) => sum + item.fat, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName || !calInput) {
      setErrorText("Name and calories are required fields");
      return;
    }
    const targetCals = Number(calInput);
    if (isNaN(targetCals) || targetCals <= 0) {
      setErrorText("Enter a valid positive number for calories");
      return;
    }

    onAddMeal({
      name: mealName,
      calories: targetCals,
      carbs: Number(carbInput) || 20,
      protein: Number(protInput) || 15,
      fat: Number(fatInput) || 8,
      description: mealDesc || "Logged manually from Athly nutritionist database."
    });

    // Reset Form
    setMealName("");
    setCalInput("");
    setCarbInput("");
    setProtInput("");
    setFatInput("");
    setMealDesc("");
    setErrorText("");
    setShowLogForm(false);
  };

  return (
    <div className="px-6 py-4 flex flex-col gap-5 animate-fade-in text-neutral-200">
      
      {/* Title */}
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase mb-1 block">Smart Diet & Fueling</span>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-1.5">
            <span>Athly Nutrition</span>
            <ChefHat className="w-5.5 h-5.5 text-[#F472B6]" />
          </h2>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Target macros tailored according to your dietary preference: <strong className="text-neutral-200 uppercase">{profile.dietPreference.replace('_', ' ')}</strong>.
          </p>
        </div>
      </div>

      {/* Target Macros Panel */}
      <div className="bg-[#16161A] rounded-3xl p-5 border border-white/5 flex flex-col gap-4">
        
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-300">
            <Flame className="w-4 h-4 text-[#F472B6]" />
            <span>Calorie Performance Tracker</span>
          </div>
          <span className="text-xs font-bold text-neutral-400 font-mono">
            {totalCals} / <strong className="text-[#F472B6] font-bold">{targetCalories} kcal</strong>
          </span>
        </div>

        {/* Total Calories Progress Line */}
        <div className="w-full bg-zinc-850 h-2.5 rounded-full overflow-hidden border border-white/5">
          <div 
            className="bg-gradient-to-r from-[#F472B6] to-[#6366F1] h-full rounded-full transition-all duration-550"
            style={{ width: `${Math.min(100, (totalCals / targetCalories) * 100)}%` }}
          />
        </div>

        {/* Nutritional Macronutrients Splits Grid */}
        <div className="space-y-3.5 pt-1.5">
          
          {/* Protein */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-neutral-300">PROTEIN ({totalC_prot}g tracked)</span>
              <span className="text-neutral-400 font-mono">Target: {targetProtein}g</span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-teal-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (totalC_prot / targetProtein) * 100)}%` }}
              />
            </div>
          </div>

          {/* Carbs */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-neutral-300">CARBOHYDRATES ({totalC_carbs}g tracked)</span>
              <span className="text-neutral-400 font-mono">Target: {targetCarbs}g</span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-sky-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (totalC_carbs / targetCarbs) * 100)}%` }}
              />
            </div>
          </div>

          {/* Fat */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-neutral-300">FAT ({totalC_fat}g tracked)</span>
              <span className="text-neutral-400 font-mono">Target: {targetFat}g</span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-amber-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (totalC_fat / targetFat) * 100)}%` }}
              />
            </div>
          </div>

        </div>

      </div>

      {/* Button to toggle log form */}
      <button
        id="btn_nutrition_add"
        onClick={() => setShowLogForm(!showLogForm)}
        className="w-full bg-[#16161A] border-white/5 hover:border-[#F472B6]/40 border py-3 text-xs font-bold font-sans text-neutral-300 rounded-3xl flex items-center justify-center gap-2 hover:text-[#F472B6] transition self-center cursor-pointer"
      >
        <Plus className="w-4 h-4 text-[#F472B6]" />
        <span>Add Customized Meal / Snack Log</span>
      </button>

      {/* Manual meal adding popup/form block */}
      {showLogForm && (
        <form 
          onSubmit={handleSubmit}
          className="bg-[#16161A] p-5 rounded-3xl border border-white/10 flex flex-col gap-3.5 animate-slide-up"
        >
          <div className="text-xs font-black uppercase text-[#F472B6] border-b border-white/5 pb-1.5">
            Log New Nutrients Item
          </div>

          {errorText && (
            <div className="flex gap-1.5 items-center text-xs text-rose-400 bg-rose-950/20 p-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Food Name *</label>
            <input
              type="text"
              required
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="e.g. Avocado Toast, Protein Shake"
              className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Calories *</label>
              <input
                type="number"
                required
                value={calInput}
                onChange={(e) => setCalInput(e.target.value)}
                placeholder="Calories"
                className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Protein (g)</label>
              <input
                type="number"
                value={protInput}
                onChange={(e) => setProtInput(e.target.value)}
                placeholder="Grams"
                className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Carbs (g)</label>
              <input
                type="number"
                value={carbInput}
                onChange={(e) => setCarbInput(e.target.value)}
                placeholder="Grams"
                className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Fat (g)</label>
              <input
                type="number"
                value={fatInput}
                onChange={(e) => setFatInput(e.target.value)}
                placeholder="Grams"
                className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Brief Description (optional)</label>
            <input
              type="text"
              value={mealDesc}
              onChange={(e) => setMealDesc(e.target.value)}
              placeholder="e.g. Low sodium seasoning with cage-free eggs"
              className="w-full bg-neutral-950 border border-neutral-800 px-3 py-2 text-xs text-neutral-100 rounded-xl focus:border-[#E68A80] outline-none"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={() => setShowLogForm(false)}
              className="px-4 py-2 text-xs text-neutral-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#F472B6] hover:bg-[#F472B6]/85 text-black text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Add to logs
            </button>
          </div>
        </form>
      )}

      {/* Meals History List Box */}
      <div className="space-y-3">
        <span className="text-xs font-extrabold uppercase tracking-wide text-neutral-400 block pb-1 border-b border-neutral-800/60">
          Dietary Intake & Checklist
        </span>

        <div className="flex flex-col gap-3.5">
          {meals.map((meal, idx) => (
            <div 
              key={idx}
              className={`p-4 rounded-3xl border transition-all duration-300 flex items-start gap-3 w-full ${
                meal.isCompleted 
                  ? 'bg-[#16161A]/40 border-white/5 text-neutral-400' 
                  : 'bg-[#16161A] border-white/10 text-neutral-200'
              }`}
            >
              <button
                id={`btn_toggle_meal_${idx}`}
                onClick={() => onToggleMeal(meal.name)}
                className="shrink-0 mt-0.5 cursor-pointer text-neutral-500 hover:text-[#F472B6] transition"
              >
                {meal.isCompleted ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />
                ) : (
                  <Circle className="w-5 h-5 text-neutral-600 hover:border-neutral-400" />
                )}
              </button>

              <div className="flex-1 space-y-1 text-left">
                <div className="flex justify-between items-start gap-1">
                  <span className={`text-xs font-bold leading-tight ${meal.isCompleted ? 'line-through text-neutral-550' : 'text-neutral-100'}`}>
                    {meal.name}
                  </span>
                  <span className="text-[10px] font-mono shrink-0 font-extrabold bg-zinc-800 text-[#F472B6] px-2 py-0.5 rounded-full">
                    {meal.calories} kcal
                  </span>
                </div>
                <p className="text-[11px] text-neutral-450 leading-relaxed font-sans">{meal.description}</p>
                <div className="flex gap-2 pt-1 font-mono text-[9px] text-neutral-500">
                  <span>Pr: <strong className="text-neutral-400">{meal.protein}g</strong></span>
                  <span>•</span>
                  <span>Cb: <strong className="text-neutral-400">{meal.carbs}g</strong></span>
                  <span>•</span>
                  <span>Ft: <strong className="text-neutral-400">{meal.fat}g</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
