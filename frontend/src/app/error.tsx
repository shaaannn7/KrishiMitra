'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error internally or to reporting services
    console.error('Unhandled app-level error:', error);
  }, [error]);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0A0F0D] text-[#F0EDE8] p-6">
      <div className="max-w-md w-full bg-[#0F1510] border border-white/[0.09] rounded-2xl p-8 text-center shadow-2xl">
        <div className="size-12 rounded-full bg-red-500/[0.10] border border-red-500/20 flex items-center justify-center text-red-400 mx-auto mb-5">
          <AlertTriangle className="size-6" />
        </div>

        <h1 className="text-xl font-bold text-[#F0EDE8] text-balance mb-2">
          Something went wrong
        </h1>
        <p className="text-sm text-[#9BA89D] text-pretty mb-6 leading-relaxed">
          An unexpected error occurred. Our team has been notified. Please try reloading the page.
        </p>

        <button
          onClick={() => reset()}
          className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
        >
          <RefreshCw className="size-4 animate-spin-slow" />
          Try Again
        </button>
      </div>
    </div>
  );
}
