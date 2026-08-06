'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useTranslation } from '@/i18n/translations';
import { weatherService, notificationService } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Bell,
  Globe,
  Sun,
  CloudRain,
  Cloud,
  CloudSun,
  User as UserIcon,
  LogOut,
  Settings,
  ChevronDown,
  Menu,
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import Link from 'next/link';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar = React.memo(({ onToggleSidebar }: NavbarProps) => {
  const { user, logout } = useAuthStore();
  const { language, setLanguage, notificationsCount, setNotificationsCount } = useAppStore();
  const { t } = useTranslation();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Fetch weather data based on user's location
  const locationName = user?.district || 'Pune';
  const { data: weather } = useQuery({
    queryKey: ['mini-weather', locationName],
    queryFn: () => weatherService.getWeatherByLocation(locationName),
    enabled: !!locationName,
    staleTime: 10 * 60 * 1000, // 10 minutes cache
    retry: false,
  });

  // Fetch initial notifications count
  useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: async () => {
      try {
        const res = await notificationService.getNotifications();
        const unread = (res || []).filter((n: any) => !n.read_at).length;
        setNotificationsCount(unread);
        return unread;
      } catch {
        return 0;
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });

  // Weather icon mapping
  const getWeatherIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case 'rain': case 'rainy': case 'showers':
        return <CloudRain size={16} className="text-[#0EA5E9]" />;
      case 'clear-day': case 'sunny': case 'sun':
        return <Sun size={16} className="text-[#F59E0B]" />;
      case 'partly-cloudy-day': case 'cloudy-sun': case 'cloudy':
        return <CloudSun size={16} className="text-[#0EA5E9]" />;
      default:
        return <Cloud size={16} className="text-[#0EA5E9]" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-[rgba(255,255,255,0.06)] bg-[rgba(10,15,13,0.92)] backdrop-blur-md px-4 md:px-6">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onToggleSidebar}
          className="flex items-center justify-center text-[#9BA89D] hover:text-[#F0EDE8] lg:hidden transition-colors"
        >
          <Menu size={20} />
        </button>

        {/* Farm name chip (mobile hidden, optional on desktop) */}
        <div className="hidden lg:flex items-center rounded-full bg-[#0F1510] border border-[rgba(255,255,255,0.09)] px-3 py-1 text-sm font-medium text-[#F0EDE8]">
          {user?.name ? `${user.name}'s Farm` : 'My Farm'}
        </div>
      </div>

      {/* Global search */}
      <div className="hidden sm:flex items-center flex-1 max-w-md mx-4">
        <div className="relative w-full group">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BA89D]" />
          <input
            type="text"
            placeholder="Search or ask AI..."
            className="w-full h-9 rounded-full bg-[#0F1510] border border-[rgba(255,255,255,0.09)] pl-9 pr-12 text-sm text-[#F0EDE8] placeholder:text-[#9BA89D] focus:outline-none focus:border-[#10B981] transition-colors"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center rounded border border-[rgba(255,255,255,0.09)] bg-[#141B15] px-1.5 py-0.5 text-[10px] font-medium text-[#9BA89D]">
            ⌘K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Weather Widget */}
        <div className="hidden md:flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.09)] bg-[#0F1510] px-3 py-1 text-sm transition-colors">
          {getWeatherIcon(weather?.icon || 'sunny')}
          <span className="font-medium text-[#F0EDE8]">{weather?.temp ? `${Math.round(weather.temp)}°C` : '28°C'}</span>
        </div>

        {/* Language selector pills */}
        <div className="hidden md:flex items-center rounded-full border border-[rgba(255,255,255,0.09)] bg-[#0F1510] p-0.5">
          <button
            onClick={() => setLanguage('en')}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-full transition-colors",
              language === 'en' ? "bg-[#141B15] text-[#F0EDE8]" : "text-[#9BA89D] hover:text-[#F0EDE8]"
            )}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('hi')}
            className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-full transition-colors",
              language === 'hi' ? "bg-[#141B15] text-[#F0EDE8]" : "text-[#9BA89D] hover:text-[#F0EDE8]"
            )}
          >
            हि
          </button>
        </div>

        {/* Notification indicator */}
        <Link
          href="/notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8] transition-colors"
        >
          <Bell size={18} />
          {notificationsCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#EF4444] animate-pulse" />
          )}
        </Link>

        {/* User profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            onBlur={() => setTimeout(() => setIsUserMenuOpen(false), 200)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] text-xs font-medium text-white transition-transform hover:scale-105"
          >
            {user?.name ? getInitials(user.name) : 'KM'}
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[rgba(255,255,255,0.09)] bg-[#141B15] p-1 shadow-lg z-50">
              <div className="px-2 py-2 border-b border-[rgba(255,255,255,0.06)] mb-1">
                <p className="truncate text-sm font-medium text-[#F0EDE8]">{user?.name || 'Farmer Ramesh'}</p>
                <p className="truncate text-xs text-[#9BA89D]">{user?.phone || '+91 98765 43210'}</p>
              </div>

              <div className="flex flex-col gap-0.5">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8] transition-colors"
                >
                  <UserIcon size={16} />
                  {t('profile', 'common')}
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8] transition-colors"
                >
                  <Settings size={16} />
                  {t('settings', 'common')}
                </Link>
              </div>
              
              <div className="mt-1 border-t border-[rgba(255,255,255,0.06)] pt-1">
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[#EF4444] hover:bg-[rgba(239,68,68,0.1)] transition-colors"
                >
                  <LogOut size={16} />
                  {t('logout', 'common')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

Navbar.displayName = 'Navbar';
export default Navbar;
