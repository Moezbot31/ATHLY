/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, Battery, ToggleLeft } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
}

export default function MobileFrame({ children }: MobileFrameProps) {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-0 md:p-6 overflow-x-hidden select-none">
      {/* Outer Glow container on Desktop */}
      <div className="relative w-full max-w-md h-full md:h-[840px] bg-[#0A0A0C] md:rounded-[48px] md:shadow-[0_0_80px_rgba(244,114,182,0.15)] md:ring-12 md:ring-neutral-900/60 flex flex-col overflow-hidden transition-all duration-300">
        
        {/* Notch - Hidden on mobile screens */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-neutral-950 rounded-b-2xl z-50">
          <div className="absolute top-1.5 left-8 w-3 h-3 bg-neutral-900 rounded-full border border-neutral-800"></div>
          <div className="absolute top-2 right-10 w-12 h-1.5 bg-neutral-900 rounded-full"></div>
        </div>

        {/* Device Status Bar */}
        <div className="bg-neutral-950/80 backdrop-blur-md px-6 pt-3 pb-2 flex justify-between items-center text-xs text-neutral-400 font-medium z-40 shrink-0 select-none border-b border-white/5">
          <span>{currentTime}</span>
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-neutral-400" />
            <span className="text-[10px] tracking-widest font-mono">5G</span>
            <div className="flex items-center gap-0.5">
              <span className="text-[10px]">94%</span>
              <Battery className="w-4 h-4 text-emerald-500 fill-emerald-500/30" />
            </div>
          </div>
        </div>

        {/* Dynamic Frame Content Scroll Area */}
        <div className="flex-1 overflow-y-auto bg-[#0A0A0C] flex flex-col relative pb-20 custom-scrollbar">
          {children}
        </div>

        {/* Home Indicator Bar for Mobile Feel */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-neutral-700 md:bg-neutral-800/80 rounded-full z-50 pointer-events-none"></div>
      </div>
    </div>
  );
}
