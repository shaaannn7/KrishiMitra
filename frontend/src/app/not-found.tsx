'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, HelpCircle } from 'lucide-react';

export default function RootNotFound() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0A0F0D] text-[#F0EDE8] p-6">
      <div className="max-w-md w-full bg-[#0F1510] border border-white/[0.09] rounded-2xl p-8 text-center shadow-2xl">
        <div className="size-12 rounded-full bg-[#141B15] border border-white/[0.06] flex items-center justify-center text-emerald-400 mx-auto mb-5">
          <HelpCircle className="size-6" />
        </div>

        <h1 className="text-xl font-bold text-[#F0EDE8] text-balance mb-2">
          Page Not Found
        </h1>
        <p className="text-sm text-[#9BA89D] text-pretty mb-6 leading-relaxed">
          The page you are looking for doesn't exist or has been moved to another location.
        </p>

        <Link
          href="/dashboard"
          className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
