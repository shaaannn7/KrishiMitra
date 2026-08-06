'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: LucideIcon;
  iconColor?: string;
  subtitle?: string;
}

export function StatCard({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  iconColor = 'text-emerald-500',
  subtitle,
  className,
  ...props
}: StatCardProps) {
  return (
    <motion.div
      data-slot="stat-card"
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        'bg-[#0F1510] border border-white/[0.09] rounded-2xl p-5 shadow-sm transition-colors duration-200 hover:border-white/[0.14] flex flex-col justify-between',
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#5C6B5F]">{title}</span>
        {Icon && (
          <div className="size-9 rounded-xl bg-[#141B15] border border-white/[0.06] flex items-center justify-center shrink-0">
            <Icon className={cn('size-4.5', iconColor)} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="text-2xl font-bold text-[#F0EDE8] tabular-nums tracking-tight">{value}</div>
        
        {(change || subtitle) && (
          <div className="flex items-center gap-2 text-xs font-medium mt-1">
            {change && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums',
                  isPositive
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                )}
              >
                {isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {change}
              </span>
            )}
            {subtitle && <span className="text-[#9BA89D]">{subtitle}</span>}
          </div>
        )}
      </div>
    </motion.div>
  );
}
