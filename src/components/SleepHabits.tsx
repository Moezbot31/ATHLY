/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Moon, Eye, ShieldCheck, Heart, AlertCircle, RefreshCw } from 'lucide-react';
import { SleepLog } from '../types';

interface SleepHabitsProps {
  sleepHistory: SleepLog[];
  onAddSleep: (sleepTime: string, wakeTime: string) => void;
}

export default function SleepHabits({ sleepHistory, onAddSleep }: SleepHabitsProps) {
  const [sleepTime, setSleepTime] = useState("22:30");
  const [wakeTime, setWakeTime] = useState("06:30");
  const [adding, setAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    // Mimic quick timeout for UX
    setTimeout(() => {
      onAddSleep(sleepTime, wakeTime);
      setAdding(false);
    }, 600);
  };

  // Get current average quality score
  const avgQuality = sleepHistory.length > 0 
    ? Math.round(sleepHistory.reduce((sum, s) => sum + s.qualityScore, 0) / sleepHistory.length)
    : 0;

  // Get current average duration
  const avgHrs = sleepHistory.length > 0
    ? Math.round((sleepHistory.reduce((sum, s) => sum + s.duration, 0) / sleepHistory.length) * 10) / 10
    : 0;

  const getQualityColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="px-6 py-4 flex flex-col gap-5 animate-fade-in text-neutral-200">
      
      {/* Title */}
      <div>
        <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase">Recovery & Biometrics</span>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Sleep & Rest Tracker</span>
          <Moon className="w-5.5 h-5.5 text-[#F472B6]" />
        </h2>
        <p className="text-xs text-neutral-400 leading-relaxed mt-1">
          Hormone balance hinges on sleep hygiene. Monitor sleep latency, duration, and AI-powered muscular recovery suggestions.
        </p>
      </div>

      {/* Sleep Analytics Cards */}
      <div className="grid grid-cols-2 gap-4">
        
        {/* Average Quality card */}
        <div className="bg-[#16161A] rounded-3xl p-4 border border-white/5 flex flex-col gap-1">
          <span className="text-[10px] text-neutral-500 font-extrabold uppercase">Avg Sleep Quality</span>
          <div className="flex items-baseline gap-1 pt-1">
            <span className={`text-2xl font-black ${getQualityColor(avgQuality)}`}>{avgQuality}%</span>
            <span className="text-[10px] text-[#F472B6] font-mono">Score</span>
          </div>
          <p className="text-[9px] text-zinc-500 leading-normal pt-1 border-t border-white/5">Target: More than 82% quality</p>
        </div>

        {/* Average Duration card */}
        <div className="bg-[#16161A] rounded-3xl p-4 border border-white/5 flex flex-col gap-1">
          <span className="text-[10px] text-neutral-500 font-extrabold uppercase font-sans">Avg Rest Period</span>
          <div className="flex items-baseline gap-1 pt-1">
            <span className="text-2xl font-black text-sky-400">{avgHrs} h</span>
            <span className="text-[10px] text-neutral-450">/ day</span>
          </div>
          <p className="text-[9px] text-zinc-500 leading-normal pt-1 border-t border-white/5">Target: 7.5 - 8.5 restful hours</p>
        </div>

      </div>

      {/* Manual Sleep Time Logger form */}
      <form 
        onSubmit={handleSubmit}
        className="bg-[#16161A] p-5 rounded-3xl border border-white/10 flex flex-col gap-4"
      >
        <div className="text-xs font-black uppercase text-[#F472B6] border-b border-white/5 pb-1.5 flex justify-between items-center">
          <span>Log Last Night's Sleep</span>
          <Moon className="w-3.5 h-3.5 text-[#F472B6]" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Sleep Time *</label>
            <input
              type="time"
              required
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full bg-[#16161A] border border-white/5 px-3 py-2 text-xs font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Wake-Up Time *</label>
            <input
              type="time"
              required
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full bg-[#16161A] border border-white/5 px-3 py-2 text-xs font-mono font-bold text-neutral-100 rounded-xl focus:border-[#F472B6] outline-none"
            />
          </div>
        </div>

        <button
          id="btn_sleep_submit"
          type="submit"
          disabled={adding}
          className="w-full py-2.5 bg-gradient-to-r from-[#F472B6] to-[#6366F1] hover:opacity-90 text-black text-xs font-bold rounded-xl active:scale-95 transition-all mt-1 cursor-pointer flex items-center justify-center gap-2"
        >
          {adding ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <span>Analyze Recovery Score</span>
          )}
        </button>
      </form>

      {/* Logged Sleep History List */}
      <div className="space-y-3">
        <span className="text-xs font-extrabold uppercase tracking-wide text-zinc-400 block pb-1 border-b border-white/5">
          Sleep & Recovery Logs
        </span>

        <div className="flex flex-col gap-3.5">
          {sleepHistory.slice().reverse().map((log, index) => (
            <div 
              key={index}
              className="bg-[#16161A] border border-white/5 p-4 rounded-3xl flex flex-col gap-2.5 text-left"
            >
              <div className="flex justify-between items-start border-b border-white/5 pb-2">
                <div>
                  <span className="text-xs font-semibold text-neutral-300 font-mono">{log.date}</span>
                  <div className="text-[10px] text-neutral-500 pt-0.5 font-mono">
                    Bedtime: {log.sleepTime} • Wake-Up: {log.wakeTime}
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="text-xs font-extrabold text-sky-400 block font-mono">{log.duration} hrs</span>
                  <span className={`text-[10px] font-bold ${getQualityColor(log.qualityScore)}`}>
                    Score: {log.qualityScore}%
                  </span>
                </div>
              </div>

              {/* Coach text suggestions */}
              <div className="flex items-start gap-1.5 p-2 bg-neutral-950/40 rounded-2xl border border-white/5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-neutral-400 leading-normal font-sans">
                  {log.recoveryFeedback}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
