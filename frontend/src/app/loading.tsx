'use client';

import React from 'react';
import { Sprout } from 'lucide-react';

export default function RootLoading() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0A0F0D] text-[#F0EDE8]">
      <div className="flex flex-col items-center gap-4">
        {/* Animated Sprout logo */}
        <div className="relative size-16 flex items-center justify-center bg-[#0F1510] border border-white/[0.06] rounded-2xl animate-pulse">
          <Sprout className="size-8 text-emerald-400" />
        </div>
        
        {/* Subtle, compositor-only pulsing status text */}
        <p className="text-xs font-semibold uppercase tracking-widest text-[#9BA89D] animate-pulse">
          Loading KrishiMitra...
        </p>
      </div>
    </div>
  );
}
