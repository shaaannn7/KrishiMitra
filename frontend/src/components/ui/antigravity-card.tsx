'use client';

import React, { ReactNode, memo } from 'react';
import { motion } from 'framer-motion';

export interface AntigravityCardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export const AntigravityCard = memo(({ 
  children, 
  className = '', 
  style = {},
  onClick,
  hoverEffect = true 
}: AntigravityCardProps) => (
  <motion.div
    style={style}
    onClick={onClick}
    className={`rounded-2xl bg-[#0E2418] border border-emerald-500/15 shadow-sm transition-colors duration-200 ${className}`}
    whileHover={hoverEffect ? {
      y: -2,
      borderColor: 'rgba(16, 185, 129, 0.35)',
      transition: { duration: 0.2, ease: 'easeOut' }
    } : undefined}
    whileTap={onClick ? {
      scale: 0.985,
      transition: { duration: 0.1 }
    } : undefined}
  >
    {children}
  </motion.div>
));

AntigravityCard.displayName = 'AntigravityCard';

export default AntigravityCard;
