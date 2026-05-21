/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Dumbbell, ShieldCheck, Camera, Sparkles, Award } from 'lucide-react';
import { WorkoutPlan, UserProfile } from '../types';
import PostureCorrection from './PostureCorrection';

interface WorkoutsPosturesProps {
  workoutPlan: WorkoutPlan;
  profile: UserProfile;
}

export default function WorkoutsPostures({ workoutPlan, profile }: WorkoutsPosturesProps) {
  const [activeTab, setActiveTab] = useState<'routine' | 'camera'>('routine');

  // Workout duration estimates based on intensity
  const estDuration = workoutPlan.intensityScore === 'High' ? '45 mins' : (workoutPlan.intensityScore === 'Medium' ? '35 mins' : '20 mins');

  return (
    <div className="px-6 py-4 flex flex-col gap-4 animate-fade-in text-neutral-200">
      
      {/* Title */}
      <div>
        <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase mb-1 block">Dynamic Plan</span>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>AI Workout Studio</span>
          <Dumbbell className="w-5.5 h-5.5 text-[#F472B6]" />
        </h2>
        <p className="text-xs text-neutral-400 leading-normal mt-1">
          Perform your curated cycle routine below, or fire up the **Real-Time Camera Pose Checker** to optimize your squat or plank form.
        </p>
      </div>

      {/* Routine vs Camera scan switcher */}
      <div className="flex border-b border-white/5 p-0.5 justify-start gap-4">
        <button
          id="btn_tab_workout"
          onClick={() => setActiveTab('routine')}
          className={`pb-2.5 text-xs font-bold tracking-tight border-b-2 transition-all duration-300 ${
            activeTab === 'routine' 
              ? 'border-[#F472B6] text-white' 
              : 'border-transparent text-neutral-500 hover:text-neutral-300'
          }`}
        >
          Daily Routine List
        </button>
        <button
          id="btn_tab_camera"
          onClick={() => setActiveTab('camera')}
          className={`pb-2.5 text-xs font-bold tracking-tight border-b-2 transition-all duration-300 flex items-center gap-1.5 ${
            activeTab === 'camera' 
              ? 'border-[#F472B6] text-white' 
              : 'border-transparent text-neutral-500 hover:text-neutral-300'
          }`}
        >
          <Camera className="w-3.5 h-3.5 text-[#F472B6]" />
          <span>Real-Time Pose Scan</span>
        </button>
      </div>

      {activeTab === 'routine' ? (
        <div className="space-y-4">
          
          {/* Header Routine metadata card */}
          <div className="bg-gradient-to-br from-[#16161A] to-[#121215] p-5 rounded-3xl border border-white/5 flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-[#F472B6] uppercase tracking-wider">
                {workoutPlan.dayName}
              </span>
              <div className="flex gap-2">
                <span className="text-[9px] font-black uppercase text-[#F472B6] bg-[#F472B6]/10 border border-[#F472B6]/20 px-2 py-0.5 rounded-full">
                  Level: {profile.fitnessLevel}
                </span>
                <span className="text-[9px] font-black uppercase text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-2 py-0.5 rounded-full">
                  Load: {workoutPlan.intensityScore}
                </span>
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold text-white tracking-tight flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>AI Coach Motivation & Details:</span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed mt-1.5 font-sans italic">
                "{workoutPlan.notes}"
              </p>
            </div>

            <div className="flex justify-between items-center text-[10px] text-zinc-500 pt-2.5 border-t border-white/5">
              <span>Standard session target: <strong className="text-neutral-300">{estDuration}</strong></span>
              <span>Rounds required: <strong className="text-neutral-300">Set-based splits</strong></span>
            </div>
          </div>

          {/* Exercises list */}
          <div className="space-y-3.5">
            <span className="text-xs font-extrabold uppercase tracking-wide text-neutral-450 block pb-1 border-b border-white/5">
              Core Exercises Sequence
            </span>

            <div className="flex flex-col gap-3.5">
              {workoutPlan.exercises.map((ex) => (
                <div 
                  key={ex.id}
                  className="bg-[#16161A] border border-white/5 p-4 rounded-3xl flex flex-col gap-2.5 hover:border-[#F472B6]/20 transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-white tracking-tight block">
                        {ex.name}
                      </span>
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#F472B6] block mt-0.5">
                        {ex.category}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-[#F472B6] block font-mono">{ex.sets} sets × {ex.reps}</span>
                      <span className="text-[9px] text-zinc-500 block">Rest: {ex.rest}</span>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed font-sans text-left border-t border-white/5 pt-2">
                    {ex.instruction}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-4">
          {/* Embedding our fully completed PostureCorrection component */}
          <PostureCorrection />
        </div>
      )}

    </div>
  );
}
