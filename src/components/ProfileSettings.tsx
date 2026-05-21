/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserCheck, Shield, Award, Droplet, Star, Calendar } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileSettingsProps {
  profile: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
}

export default function ProfileSettings({ profile, onUpdateProfile }: ProfileSettingsProps) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age.toString());
  const [height, setHeight] = useState(profile.height.toString());
  const [weight, setWeight] = useState(profile.weight.toString());
  const [fitnessGoal, setFitnessGoal] = useState<UserProfile['fitnessGoal']>(profile.fitnessGoal);
  const [fitnessLevel, setFitnessLevel] = useState<UserProfile['fitnessLevel']>(profile.fitnessLevel);
  const [dietPreference, setDietPreference] = useState<UserProfile['dietPreference']>(profile.dietPreference);
  const [cycleStartDate, setCycleStartDate] = useState(profile.cycleStartDate);
  const [cycleLength, setCycleLength] = useState(profile.cycleLength.toString());

  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      age: Number(age) || 26,
      height: Number(height) || 168,
      weight: Number(weight) || 62,
      fitnessGoal,
      fitnessLevel,
      dietPreference,
      cycleStartDate,
      cycleLength: Number(cycleLength) || 28
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="px-6 py-4 flex flex-col gap-5 animate-fade-in text-neutral-200">
      
      {/* Title */}
      <div>
        <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase font-mono">Biometrics Config</span>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Hormonal & Body Profile</span>
        </h2>
        <p className="text-xs text-neutral-400 leading-relaxed mt-1">
          Adjust parameters below to recalibrate target food macros and cycle-sync workouts instantaneously.
        </p>
      </div>

      {saved && (
        <div className="flex gap-2 items-center p-3.5 bg-emerald-950/20 text-emerald-300 border border-emerald-900/40 rounded-2xl text-xs animate-bounce">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span>Biometric profile aligned successfully!</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        {/* Name Input */}
        <div className="space-y-1">
          <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">User Handle/Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#16161A] border border-white/5 px-3.5 py-2.5 text-xs text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
          />
        </div>

        {/* Height, Weight, Age Row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Age (yrs)</label>
            <input
              type="number"
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full bg-[#16161A] border border-white/5 px-3 py-2.5 text-xs font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Height (cm)</label>
            <input
              type="number"
              required
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full bg-[#16161A] border border-white/5 px-3 py-2.5 text-xs font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Weight (kg)</label>
            <input
              type="number"
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full bg-[#16161A] border border-white/5 px-3 py-2.5 text-xs font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
            />
          </div>
        </div>

        {/* Menstrual Calendar Cycle Start and Duration */}
        <div className="p-4 bg-[#16161A]/60 rounded-3xl border border-white/5 flex flex-col gap-3">
          <span className="text-[10px] text-[#F472B6] font-extrabold uppercase tracking-wide block font-mono">Menstrual Calendar Syncer</span>
          
          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[9px] text-neutral-400 font-bold uppercase block">Last Cycle Date</label>
              <input
                type="date"
                required
                value={cycleStartDate}
                onChange={(e) => setCycleStartDate(e.target.value)}
                className="w-full bg-neutral-950 border border-white/5 px-3 py-1.5 text-[10px] text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] text-neutral-400 font-bold uppercase block">Avg Duration (Days)</label>
              <input
                type="number"
                required
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                className="w-full bg-neutral-950 border border-white/5 px-3 py-1.5 text-[10px] font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Fitness Goal Select */}
        <div className="space-y-1">
          <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Fitness Target Goal</label>
          <select
            value={fitnessGoal}
            onChange={(e) => setFitnessGoal(e.target.value as UserProfile['fitnessGoal'])}
            className="w-full bg-[#16161A] border border-white/5 px-3.5 py-2.5 text-xs text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none bg-zinc-950"
          >
            <option value="toning">Toning & Pelvic Strength</option>
            <option value="fat_loss">Fat Loss & Metabolic Acceleration</option>
            <option value="muscle_gain">Muscle Lean Growth</option>
            <option value="strength">General Athletic Endurance</option>
          </select>
        </div>

        {/* Fitness Experience Level Select */}
        <div className="space-y-1">
          <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Fitness Experience level</label>
          <select
            value={fitnessLevel}
            onChange={(e) => setFitnessLevel(e.target.value as UserProfile['fitnessLevel'])}
            className="w-full bg-[#16161A] border border-white/5 px-3.5 py-2.5 text-xs text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none bg-zinc-950"
          >
            <option value="beginner">Beginner (Slow mobility focus)</option>
            <option value="intermediate">Intermediate (Strength load & stability)</option>
            <option value="advanced">Advanced (High-performance progressive splits)</option>
          </select>
        </div>

        {/* Dietary Preference Select */}
        <div className="space-y-1">
          <label className="text-[10px] text-neutral-400 font-extrabold uppercase block font-mono">Nutritional Preference</label>
          <select
            value={dietPreference}
            onChange={(e) => setDietPreference(e.target.value as UserProfile['dietPreference'])}
            className="w-full bg-[#16161A] border border-white/5 px-3.5 py-2.5 text-xs text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none bg-zinc-950"
          >
            <option value="balanced">Balanced Whole Foods</option>
            <option value="veg">Vegetarian (Iron & bio-dense)</option>
            <option value="vegan">Vegan Plant-Based</option>
            <option value="keto">Keto-Fats Fueling</option>
          </select>
        </div>

        {/* Submit adjustments button */}
        <button
          id="btn_profile_save"
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-[#F472B6] to-[#6366F1] text-black text-xs font-extrabold tracking-wide uppercase rounded-xl active:scale-95 transition-all mt-3 cursor-pointer"
        >
          Save & Sync All Metrics
        </button>

      </form>

      {/* General Compliance message */}
      <div className="bg-[#16161A]/40 p-3 rounded-3xl border border-white/5 flex gap-2.5">
        <Shield className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
        <p className="text-[10px] text-neutral-500 leading-normal">
          All changes immediately align meal planning templates, recovery hours feedback and targeted workout exercise libraries dynamically.
        </p>
      </div>

    </div>
  );
}
