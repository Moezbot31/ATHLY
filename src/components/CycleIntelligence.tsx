/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Calendar, HelpCircle, Activity, Heart, Shield } from 'lucide-react';
import { CycleStatus, UserProfile } from '../types';

interface CycleIntelligenceProps {
  profile: UserProfile;
  cycleStatus: CycleStatus;
}

export default function CycleIntelligence({ profile, cycleStatus }: CycleIntelligenceProps) {
  
  // Phase description details or helpers
  const getEstrogenLevel = (phase: string) => {
    if (phase === 'Menstrual') return 'Low';
    if (phase === 'Follicular') return 'Rising (Estrogen dominant)';
    if (phase === 'Ovulatory') return 'Peak (Max surge)';
    return 'Dropping (Progesterone dominant)';
  };

  const getProgesteroneLevel = (phase: string) => {
    if (phase === 'Luteal') return 'High (Progesterone dominant)';
    return 'Low / Restorative';
  };

  return (
    <div className="px-6 py-4 flex flex-col gap-5 animate-fade-in text-neutral-200">
      
      {/* Page Title */}
      <div>
        <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase mb-1 block">Female Wellness Intelligence</span>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Cycle Sync Engine</span>
          <Heart className="w-5 h-5 text-[#F472B6] fill-[#F472B6]/20 animate-pulse" />
        </h2>
        <p className="text-xs text-neutral-400 leading-relaxed mt-1">
          Automatically maps workouts, training load and nutrition constraints directly to matches in your cycle phase.
        </p>
      </div>

      {/* Interactive Phase Indicator timeline */}
      <div className="bg-[#16161A] rounded-3xl p-5 border border-white/5 flex flex-col gap-4">
        
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <div className="flex items-center gap-1.5 text-neutral-400 text-xs font-semibold">
            <Calendar className="w-4 h-4 text-[#F472B6]" />
            <span>Cycle Length: {profile.cycleLength} Days</span>
          </div>
          <span className="text-xs text-[#F472B6] font-extrabold tracking-wider font-mono bg-[#F472B6]/10 px-2.5 py-1 rounded-full">
            DAY {cycleStatus.dayOfCycle} OF CYCLE
          </span>
        </div>

        {/* Dynamic Graphic representation of 4 cycles */}
        <div className="relative pt-1">
          <div className="flex justify-between items-center relative z-10 w-full mb-1">
            {(['Menstrual', 'Follicular', 'Ovulatory', 'Luteal'] as const).map((ph) => {
              const active = cycleStatus.phase === ph;
              return (
                <div key={ph} className="flex flex-col items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-extrabold transition-all duration-300 ${
                    active 
                      ? 'bg-gradient-to-tr from-[#F472B6] to-[#6366F1] text-white shadow-lg shadow-[#F472B6]/35 border-2 border-white' 
                      : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    {ph[0]}
                  </div>
                  <span className={`text-[9px] uppercase tracking-tighter mt-1 font-extrabold ${
                    active ? 'text-[#F472B6]' : 'text-neutral-500'
                  }`}>
                    {ph}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Connection progress timeline line */}
          <div className="absolute top-5 left-4 right-4 h-1 bg-zinc-800 rounded-full z-0">
            <div 
              className="bg-[#F472B6] h-full rounded-full transition-all duration-500"
              style={{
                width: cycleStatus.phase === 'Menstrual' ? '12%' 
                       : cycleStatus.phase === 'Follicular' ? '38%' 
                       : cycleStatus.phase === 'Ovulatory' ? '62%' : '88%'
              }}
            />
          </div>
        </div>

        {/* Phase advice card */}
        <div className="bg-[#0A0A0C]/40 border border-white/5 p-4 rounded-2xl space-y-2 mt-2">
          <div className="text-xs font-bold text-white flex justify-between">
            <span>Current Status:</span>
            <span className="text-[#F472B6] uppercase tracking-widest text-[10px] font-black">{cycleStatus.phase} Phase</span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            {cycleStatus.phaseDescription}
          </p>
        </div>
      </div>

      {/* Hormonal Parameter dashboard */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#16161A]/80 rounded-2xl p-4 border border-white/5">
          <span className="text-[10px] text-zinc-500 font-extrabold uppercase block tracking-wide">Estrogen Level</span>
          <span className="text-xs font-bold text-zinc-350 mt-1 block">{getEstrogenLevel(cycleStatus.phase)}</span>
        </div>
        <div className="bg-[#16161A]/80 rounded-2xl p-4 border border-white/5">
          <span className="text-[10px] text-zinc-500 font-extrabold uppercase block tracking-wide">Progesterone Level</span>
          <span className="text-xs font-bold text-zinc-350 mt-1 block">{getProgesteroneLevel(cycleStatus.phase)}</span>
        </div>
      </div>

      {/* Cycle adapted sports adaptation suggestion */}
      <div className="bg-[#16161A] rounded-2xl p-4 border border-white/5 flex gap-3">
        <div className="w-10 h-10 rounded-full bg-[#F472B6]/15 flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5 text-[#F472B6]" />
        </div>
        <div className="space-y-1">
          <span className="text-xs font-black text-[#F472B6] uppercase tracking-widest block">Workout Sync</span>
          <p className="text-xs text-neutral-400 leading-relaxed">
            During the <strong className="text-neutral-200">{cycleStatus.phase} Phase</strong>, your body reacts optimal to <strong className="text-neutral-200">{cycleStatus.recommendedWorkoutType}</strong>. Training intensity is automatically regulated to support hormonal health.
          </p>
        </div>
      </div>

      {/* Cycle adaptation dietary advice */}
      <div className="bg-[#16161A] rounded-2xl p-4 border border-white/5 flex gap-3">
        <div className="w-10 h-10 rounded-full bg-[#6366F1]/15 flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5 text-[#6366F1]" />
        </div>
        <div className="space-y-1">
          <span className="text-xs font-black text-[#6366F1] uppercase tracking-widest block">Cycle Specific Nutrition</span>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {cycleStatus.dietSuggestion} Minimizing blood sugar spikes keeps adrenal systems stress-free and promotes healthy sleep patterns.
          </p>
        </div>
      </div>

      {/* Security note */}
      <div className="p-4 bg-neutral-950/60 text-[10px] text-zinc-550 leading-relaxed border border-white/5 rounded-2xl flex gap-2.5">
        <Shield className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
        <p>
          Athly takes privacy seriously: our cycle sync and wellness suggestions are calculated on-device and kept local. We do not distribute intimate physiological metrics to secondary servers.
        </p>
      </div>

    </div>
  );
}
