import { useMemo, useState } from 'react';
import {
  BookOpen,
  Crown,
  Flame,
  Mic,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENT_CATEGORIES } from '../../utils/gamificationUtils';
import TrophyBadge from './TrophyBadge';
import AchievementDetailModal from './AchievementDetailModal';

const CATEGORY_ICONS = {
  All: Trophy,
  Learning: BookOpen,
  Consistency: Flame,
  Speaking: Mic,
  Mastery: Crown,
  Special: Sparkles,
};

export default function TrophyRoomSection({ achievements = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedBadge, setSelectedBadge] = useState(null);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return achievements;
    return achievements.filter((a) => a.category === activeCategory);
  }, [achievements, activeCategory]);

  return (
    <div className="space-y-5">
      {/* Compact Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {ACHIEVEMENT_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat] || Trophy;
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`btn-tactile inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
                active
                  ? 'bg-[#0B1324] text-emerald-300 shadow-xs dark:bg-emerald-600 dark:text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive Trophy Grid */}
      <div
        key={activeCategory}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
      >
        {filtered.map((ach, idx) => (
          <TrophyBadge
            key={ach.id}
            achievement={ach}
            index={idx}
            onSelect={setSelectedBadge}
          />
        ))}
      </div>

      <AchievementDetailModal
        achievement={selectedBadge}
        onClose={() => setSelectedBadge(null)}
      />
    </div>
  );
}
