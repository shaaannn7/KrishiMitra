import { Variants } from 'framer-motion';

export const springConfig = {
  snappy: { type: 'spring', stiffness: 400, damping: 28 },
  gentle: { type: 'spring', stiffness: 260, damping: 26 },
  bouncy: { type: 'spring', stiffness: 300, damping: 18 }
} as const;

// Container for staggered card listings
export const containerStagger: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05
    }
  }
};

// Fade up variants for cards
export const fadeUpCard: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      ease: [0.16, 1, 0.3, 1], // easeOutExpo
      duration: 0.4
    }
  }
};

// Modals and Bottom Sheets
export const bottomSheetVariants: Variants = {
  hidden: { y: '100%', opacity: 0.5 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: 'spring', damping: 30, stiffness: 350 }
  },
  exit: { 
    y: '100%', 
    opacity: 0.5,
    transition: { ease: 'easeInOut', duration: 0.25 }
  }
};

// Tooltip / Toast Notification
export const toastNotificationVariants: Variants = {
  hidden: { y: -40, opacity: 0, scale: 0.95 },
  visible: { 
    y: 0, 
    opacity: 1, 
    scale: 1,
    transition: { type: 'spring', stiffness: 380, damping: 26 }
  },
  exit: { 
    y: -20, 
    opacity: 0, 
    scale: 0.95,
    transition: { duration: 0.2, ease: 'easeIn' }
  }
};
