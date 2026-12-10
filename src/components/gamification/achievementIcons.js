import {
  AudioLines,
  BookOpen,
  Brain,
  CalendarCheck,
  Compass,
  Crown,
  Flame,
  Footprints,
  Heart,
  Mic,
  Shield,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';

export const ICON_MAP = {
  Footprints,
  BookOpen,
  Brain,
  Crown,
  Flame,
  Shield,
  CalendarCheck,
  Mic,
  AudioLines,
  Sparkles,
  Compass,
  Trophy,
  Target,
  Heart,
};

export const RARITY_STYLES = {
  Common: {
    pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    medallion:
      'from-emerald-400 to-teal-600 border-emerald-300 shadow-emerald-500/25',
    ring: 'text-emerald-500',
    glow: 'shadow-md shadow-emerald-500/20',
  },
  Rare: {
    pill: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
    medallion:
      'from-sky-400 to-indigo-600 border-sky-300 shadow-sky-500/30',
    ring: 'text-sky-500',
    glow: 'shadow-lg shadow-sky-500/25',
  },
  Epic: {
    pill: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300',
    medallion:
      'from-purple-500 to-fuchsia-600 border-purple-300 shadow-purple-500/35',
    ring: 'text-purple-500',
    glow: 'shadow-lg shadow-purple-500/30',
  },
  Legendary: {
    pill: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-300',
    medallion:
      'from-amber-300 via-amber-500 to-orange-600 border-amber-200 shadow-amber-500/40',
    ring: 'text-amber-400',
    glow: 'animate-legendary',
  },
};
