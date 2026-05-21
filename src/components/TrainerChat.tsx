/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, ShieldCheck, RefreshCw, Smartphone } from 'lucide-react';
import { ChatMessage, CycleStatus } from '../types';

interface TrainerChatProps {
  chatHistory: ChatMessage[];
  cycleStatus: CycleStatus;
  onSubmitMessage: (text: string) => Promise<void>;
}

export default function TrainerChat({ chatHistory, cycleStatus, onSubmitMessage }: TrainerChatProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to latest chats
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;
    
    const textToSubmit = inputText;
    setInputText("");
    setLoading(true);
    try {
      await onSubmitMessage(textToSubmit);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (loading) return;
    setLoading(true);
    try {
      await onSubmitMessage(prompt);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0A0A0C] overflow-hidden text-neutral-200">
      
      {/* Top Banner Coach details */}
      <div className="bg-neutral-950/85 px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F472B6] to-[#6366F1] p-0.5 flex items-center justify-center shadow-inner">
              <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center font-black text-[#F472B6] text-xs">At</div>
            </div>
            <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-neutral-950"></span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="text-xs font-black text-white tracking-wide">Athly Coach API</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            </div>
            <span className="text-[10px] text-[#F472B6] font-mono leading-none font-bold uppercase block">
              Active Sync Phase: {cycleStatus.phase}
            </span>
          </div>
        </div>

        {/* Status indicator */}
        <div className="text-right">
          <span className="text-[10px] text-neutral-500 block font-semibold leading-none font-mono">MODEL</span>
          <span className="text-[10px] text-teal-400 font-bold font-mono">Gemini 3.5</span>
        </div>
      </div>

      {/* Messages Scroll Panel */}
      <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3 custom-scrollbar">
        {chatHistory.map((msg) => {
          const isAI = msg.sender === 'ai';
          return (
            <div 
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${isAI ? 'self-start items-start' : 'self-end items-end'}`}
            >
              <div className={`p-3.5 text-xs rounded-2xl leading-relaxed text-left ${
                isAI 
                  ? 'bg-[#16161A] text-neutral-200 rounded-2xl rounded-tl-none border border-white/5 whitespace-pre-line shadow-md' 
                  : 'bg-gradient-to-tr from-[#F472B6] to-[#6366F1] text-black font-bold rounded-2xl rounded-tr-none shadow-md shadow-[#F472B6]/15'
              }`}>
                {msg.text}
              </div>
              <span className="text-[9px] text-neutral-500 font-mono mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex flex-col max-w-[80%] self-start items-start">
            <div className="p-3 bg-[#16161A] text-neutral-500 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-1.5 animate-pulse text-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F472B6]" />
              <span>Athly is planning adjustments...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Recommended Coach Pre-set Prompt Queries Selector */}
      <div className="px-6 py-2 bg-neutral-950/45 border-t border-white/5 shrink-0 select-none">
        <span className="text-[9px] text-neutral-500 font-extrabold uppercase tracking-widest block mb-1.5">Quick consultation</span>
        <div className="flex gap-2.5 overflow-x-auto pb-1 max-w-full">
          <button
            id="q_prompt_loss"
            disabled={loading}
            onClick={() => handleQuickPrompt("Make me a 7-day fat loss plan")}
            className="px-3 py-1 bg-[#16161A] border-white/5 border text-[10px] font-bold text-[#F472B6] rounded-full hover:bg-[#F472B6]/5 cursor-pointer shrink-0 transition"
          >
            🔥 7-Day Fat loss
          </button>
          <button
            id="q_prompt_fatigue"
            disabled={loading}
            onClick={() => handleQuickPrompt("I feel tired today, should I work out?")}
            className="px-3 py-1 bg-[#16161A] border border-white/5 text-[10px] font-bold text-sky-400 rounded-full hover:bg-sky-500/5 cursor-pointer shrink-0 transition"
          >
            💤 Tired workout check
          </button>
          <button
            id="q_prompt_macros"
            disabled={loading}
            onClick={() => handleQuickPrompt("What should I eat after workout during my current phase?")}
            className="px-3 py-1 bg-[#16161A] border border-white/5 text-[10px] font-bold text-amber-400 rounded-full hover:bg-amber-500/5 cursor-pointer shrink-0 transition"
          >
            🍳 Post-workout meal
          </button>
        </div>
      </div>

      {/* In-App Typing Box Form */}
      <form 
        onSubmit={handleSubmit}
        className="px-6 py-3 bg-neutral-950 border-t border-white/5 flex gap-2 items-center shrink-0"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask Athly about workout depth, hormonal diets..."
          className="flex-1 bg-[#16161A] border border-white/5 px-3.5 py-2.5 text-xs text-neutral-100 rounded-2xl focus:border-[#F472B6] outline-none"
        />
        <button
          id="btn_chat_send"
          type="submit"
          disabled={!inputText.trim() || loading}
          className="p-3 bg-[#F472B6] hover:bg-[#F472B6]/85 text-[#0A0A0C] rounded-2xl active:scale-95 transition-all outline-none disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}
