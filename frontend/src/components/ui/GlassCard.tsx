'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glow' | 'strong' | 'subtle';
  hoverEffect?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', hoverEffect = true, children, style = {}, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'liquid-glass-card relative overflow-hidden transition-all duration-500 ease-out',
          hoverEffect && 'hover:-translate-y-1.5 hover:shadow-[0_16px_48px_rgba(0,0,0,0.5)] hover:border-emerald-500/30',
          variant === 'glow' && 'shadow-[0_0_30px_rgba(16,185,129,0.25)] border-emerald-500/30',
          variant === 'strong' && 'bg-white/10 backdrop-blur-3xl border-white/20',
          variant === 'subtle' && 'bg-white/[0.03] backdrop-blur-lg border-white/10',
          className
        )}
        style={{
          textShadow: '0 2px 4px rgba(0,0,0,0.5)',
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
export default GlassCard;
