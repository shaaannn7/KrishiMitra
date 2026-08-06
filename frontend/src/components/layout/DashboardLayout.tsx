'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import { Leaf } from 'lucide-react';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { isGlobalLoading, setGlobalLoading } = useAppStore();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (useAuthStore.persist?.hasHydrated()) {
      setHasHydrated(true);
    } else {
      const unsub = useAuthStore.persist?.onFinishHydration(() => { setHasHydrated(true); });
      return () => { if (unsub) unsub(); };
    }
  }, []);

  useEffect(() => {
    if (isMounted && hasHydrated) {
      if (!isAuthenticated) {
        setGlobalLoading(true);
        router.push('/login');
      } else {
        setGlobalLoading(false);
      }
    }
  }, [isMounted, hasHydrated, isAuthenticated, router, setGlobalLoading]);

  if (!isMounted || !hasHydrated || (!isAuthenticated && isMounted)) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center relative overflow-hidden bg-[#0A0F0D]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative flex flex-col items-center gap-5 p-8 rounded-3xl bg-[#0F1510]/80 backdrop-blur-xl border border-white/9 shadow-2xl">
          <div className="relative flex items-center justify-center h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
            <Leaf className="h-8 w-8 text-emerald-500 animate-pulse" />
          </div>
          <p className="text-sm font-bold tracking-[0.2em] text-emerald-500 uppercase">
            Loading KrishiMitra
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0F0D] text-[#F0EDE8] overflow-hidden relative">
      {/* Background Ambient Orbs */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-emerald-950/30 rounded-full blur-[140px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-teal-950/20 rounded-full blur-[120px] pointer-events-none animate-float-reverse" />

      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        isOpenMobile={isMobileSidebarOpen} 
        onCloseMobile={() => setIsMobileSidebarOpen(false)} 
      />
      
      <div className={cn('flex-1 flex flex-col min-h-screen transition-all duration-300 relative z-10', isSidebarCollapsed ? 'md:pl-16' : 'md:pl-64')}>
        <Navbar onToggleSidebar={() => setIsMobileSidebarOpen(true)} />
        
        {isGlobalLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0F0D]/60 backdrop-blur-md">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500/30 border-t-emerald-500" />
          </div>
        )}
        
        <main className="flex-1 overflow-y-auto">
          <div className="px-4 py-6 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-24 md:pb-6">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

export default DashboardLayout;
