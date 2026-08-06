'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/i18n/translations';
import { LayoutDashboard, CloudSun, TrendingUp, BookOpen, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MobileNav = React.memo(() => {
  const pathname = usePathname();
  const { t } = useTranslation();
  const navItems = [
    { name: t('dashboard', 'nav'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('weather', 'nav'), path: '/weather', icon: CloudSun },
    { name: t('aiChat', 'nav'), path: '/ai-assistant', icon: Sparkles, isCenter: true },
    { name: t('mandi', 'nav'), path: '/mandi', icon: TrendingUp },
    { name: t('diary', 'nav'), path: '/farm-diary', icon: BookOpen },
  ];
  
  return (
    <nav 
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 right-0 left-0 z-30 flex h-16 items-center justify-around px-2 pb-safe shadow-lg md:hidden bg-[#08160E]/95 backdrop-blur-md border-t border-emerald-500/20"
    >
      {navItems.map((item) => {
        const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);
        const Icon = item.icon;
        
        if (item.isCenter) {
          return (
            <Link 
              key={item.path} 
              href={item.path}
              aria-label={item.name}
              aria-current={isActive ? 'page' : undefined}
              className="relative -top-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <Icon className="h-6 w-6 text-white" aria-hidden="true" />
            </Link>
          );
        }
        
        return (
          <Link 
            key={item.path} 
            href={item.path}
            aria-label={item.name}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center justify-center gap-1 w-14 py-1 text-[11px] font-semibold transition-colors rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400',
              isActive ? 'text-emerald-400 font-bold' : 'text-emerald-100/60 hover:text-white'
            )}
          >
            <Icon className={cn('h-5 w-5 transition-transform', isActive && 'scale-110')} aria-hidden="true" />
            <span className="truncate max-w-full">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
});

MobileNav.displayName = 'MobileNav';
export default MobileNav;
