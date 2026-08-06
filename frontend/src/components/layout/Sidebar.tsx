'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/i18n/translations';
import { useAuthStore } from '@/store/authStore';
import {
  LayoutDashboard,
  CloudSun,
  TrendingUp,
  BookOpen,
  Award,
  ShoppingBag,
  MessageSquare,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Sprout,
  Camera,
  Bot,
  Calendar,
  Droplets,
  Calculator,
  FileText,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar = React.memo(({
  isCollapsed,
  onToggleCollapse,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { t } = useTranslation();

  const mainItems = [
    { name: t('dashboard', 'nav'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('weather', 'nav'), path: '/weather', icon: CloudSun },
    { name: t('mandi', 'nav'), path: '/mandi', icon: TrendingUp },
    { name: t('cropCalendar', 'nav'), path: '/crop-calendar', icon: Calendar },
    { name: t('diary', 'nav'), path: '/farm-diary', icon: BookOpen },
  ];

  const toolItems = [
    { name: t('aiChat', 'nav'), path: '/ai-assistant', icon: Bot },
    { name: t('diseaseDetection', 'nav'), path: '/disease-detection', icon: Camera },
    { name: t('recommendations', 'nav'), path: '/crop-recommendation', icon: Sprout },
    { name: t('irrigation', 'nav'), path: '/irrigation', icon: Droplets },
    { name: t('schemes', 'nav'), path: '/schemes', icon: Award },
    { name: t('profitCalc', 'nav'), path: '/profit-calculator', icon: Calculator },
    { name: t('documents', 'nav'), path: '/documents', icon: FileText },
    { name: t('profile', 'nav'), path: '/profile', icon: User },
  ];

  const communityItems = [
    { name: t('marketplace', 'nav') || 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: t('community', 'nav') || 'Community', path: '/community', icon: MessageSquare },
  ];

  const renderNavItems = (items: typeof mainItems) => (
    items.map((item) => {
      const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);
      const Icon = item.icon;

      return (
        <Link
          key={item.path}
          href={item.path}
          onClick={isOpenMobile ? onCloseMobile : undefined}
          title={isCollapsed && !isOpenMobile ? item.name : undefined}
          className={cn(
            'group relative flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200',
            isActive
              ? 'bg-[#141B15] text-[#F0EDE8]'
              : 'bg-transparent text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8]',
            isCollapsed && !isOpenMobile && 'justify-center px-0'
          )}
        >
          {isActive && (
            <div className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 bg-[#10B981] rounded-r-full" />
          )}
          
          <Icon
            size={18}
            strokeWidth={isActive ? 2 : 1.75}
            className={cn(
              'shrink-0 transition-all duration-200',
              isActive ? 'text-[#F0EDE8]' : 'text-[#9BA89D]'
            )}
          />
          {(!isCollapsed || isOpenMobile) && (
            <span className="truncate">{item.name}</span>
          )}
        </Link>
      );
    })
  );

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0A0F0D] border-r border-[rgba(255,255,255,0.06)]">
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center text-[#10B981]">
            <Sprout size={24} className="fill-current" />
          </div>
          {(!isCollapsed || isOpenMobile) && (
            <span className="font-semibold text-base tracking-tight bg-gradient-to-r from-[#10B981] to-[#34D399] bg-clip-text text-transparent">
              KrishiMitra
            </span>
          )}
        </Link>

        {isOpenMobile && (
          <button
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8]"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
        <div className="flex flex-col gap-6 px-3">
          <div>
            {(!isCollapsed || isOpenMobile) && (
              <h3 className="px-3 mb-2 text-[10px] font-medium uppercase tracking-widest text-[#5C6B5F]">
                Main
              </h3>
            )}
            <nav className="flex flex-col gap-1">
              {renderNavItems(mainItems)}
            </nav>
          </div>

          <div>
            {(!isCollapsed || isOpenMobile) && (
              <h3 className="px-3 mb-2 text-[10px] font-medium uppercase tracking-widest text-[#5C6B5F]">
                Tools
              </h3>
            )}
            <nav className="flex flex-col gap-1">
              {renderNavItems(toolItems)}
            </nav>
          </div>

          <div>
            {(!isCollapsed || isOpenMobile) && (
              <h3 className="px-3 mb-2 text-[10px] font-medium uppercase tracking-widest text-[#5C6B5F]">
                Community
              </h3>
            )}
            <nav className="flex flex-col gap-1">
              {renderNavItems(communityItems)}
            </nav>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-[rgba(255,255,255,0.06)] p-3 flex flex-col gap-2">
        <div className={cn(
          "flex items-center gap-3 rounded-full bg-transparent p-1.5 transition-colors",
          (!isCollapsed || isOpenMobile) && "hover:bg-[#0F1510]"
        )}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] text-xs font-medium text-white">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'F'}
          </div>
          {(!isCollapsed || isOpenMobile) && (
            <div className="flex flex-col overflow-hidden">
              <p className="truncate text-sm font-medium text-[#F0EDE8]">
                {user?.name || 'Farmer'}
              </p>
              <p className="truncate text-xs text-[#9BA89D]">
                {user?.role === 'FARMER' ? 'Farmer' : user?.role || 'User'}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="hidden md:flex h-8 w-full items-center justify-center rounded-full text-[#9BA89D] hover:bg-[#0F1510] hover:text-[#F0EDE8] transition-colors"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-20 hidden md:block transition-all duration-300',
          isCollapsed ? 'w-[68px]' : 'w-[240px]'
        )}
      >
        <SidebarContent />
      </aside>

      {isOpenMobile && (
        <>
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 z-40 bg-black/60 transition-opacity"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[240px] md:hidden">
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
});

Sidebar.displayName = 'Sidebar';
export default Sidebar;
