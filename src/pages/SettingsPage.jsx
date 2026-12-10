import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  Flame,
  Heart,
  LogIn,
  LogOut,
  Mic,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  Upload,
  User,
  UserPlus,
  Volume2,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';
import XPProgress from '../components/XPProgress';
import TrophyHero from '../components/gamification/TrophyHero';
import TrophyRoomSection from '../components/gamification/TrophyRoomSection';

const AVATAR_COLORS = {
  emerald: 'bg-emerald-500 text-white',
  navy: 'bg-slate-800 text-white',
  amber: 'bg-amber-500 text-slate-950',
  sky: 'bg-sky-500 text-white',
};

const GOAL_PRESETS = [25, 50, 100, 150, 200];

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function ProgressRing({ pct, label, color = 'text-emerald-400' }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
        <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            className="text-slate-100 dark:text-slate-800"
          />
          <circle
            cx="28"
            cy="28"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className={`${color} transition-all duration-500`}
          />
        </svg>
        <span className="tabular-nums absolute text-xs font-extrabold text-slate-900 dark:text-white">
          {pct}%
        </span>
      </div>
      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
        {label}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const {
    user,
    isLoaded,
    isAuthenticated,
    clerkConfigured,
    logout,
    openUserProfile,
  } = useAuth();

  const {
    allWords,
    progress,
    settings,
    stats,
    gamification,
    journeyDays,
    updateSettings,
    resetAllProgress,
    importCustomVocabulary,
  } = useVocab();

  const { supported, voices, speak } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const { pathname } = useLocation();
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState(() =>
    pathname.startsWith('/settings') ? 'settings' : 'overview'
  );
  const [importStatus, setImportStatus] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  useEffect(() => {
    if (pathname.startsWith('/settings')) {
      setActiveTab('settings');
    }
  }, [pathname]);

  const displayName = isAuthenticated
    ? user?.name || settings.learnerName || 'Learner'
    : settings.learnerName || 'Learner';
  const displayBio = isAuthenticated
    ? user?.bio || settings.bio
    : settings.bio || 'Building daily English fluency — 100 words at a time.';
  const longestStreak = isAuthenticated
    ? Math.max(user?.longestStreak || 0, stats.streak)
    : stats.streak;

  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : null;

  const meaningPct =
    stats.totalWords > 0
      ? Math.round((stats.totalLearned / stats.totalWords) * 100)
      : 0;
  const pronPct =
    stats.totalWords > 0
      ? Math.round((stats.pronunciationTotalCompleted / stats.totalWords) * 100)
      : 0;

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = importCustomVocabulary(parsed);
      setImportStatus(result);
    } catch (err) {
      setImportStatus({
        ok: false,
        accepted: [],
        duplicates: [],
        errors: [`Failed to parse JSON: ${err.message}`],
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProfileDone = () => {
    setEditingProfile(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Premium Profile 2.0 Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B1324] p-6 text-white shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            {isAuthenticated && user?.avatar ? (
              <img
                src={user.avatar}
                alt={displayName}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-emerald-400/50"
              />
            ) : (
              <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold shadow-md ${
                  AVATAR_COLORS[settings.avatarColor] || AVATAR_COLORS.emerald
                }`}
              >
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold sm:text-2xl">{displayName}</h1>
                {!isLoaded ? (
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                    Checking session...
                  </span>
                ) : isAuthenticated ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    Signed In
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                    Guest Mode
                  </span>
                )}
              </div>

              <p className="text-xs font-semibold text-slate-400">
                {isAuthenticated ? user?.email || 'Authenticated User' : `@${settings.username || 'shabd_learner'}`}
                {memberSince ? ` • Member since ${memberSince}` : ''}
              </p>
              <p className="mt-1.5 max-w-lg text-xs text-slate-300">{displayBio}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                editingProfile ? handleSaveProfileDone() : setEditingProfile(true)
              }
              className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              <Edit3 className="h-3.5 w-3.5 text-emerald-400" />
              <span>{editingProfile ? 'Save Profile' : 'Edit Profile'}</span>
            </button>

            {isAuthenticated && clerkConfigured && (
              <button
                type="button"
                onClick={() => openUserProfile()}
                className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
              >
                <User className="h-3.5 w-3.5" />
                <span>Manage Account</span>
              </button>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Clerk Sign-In / Sign-Up CTA for Guest Users */}
        {isLoaded && !isAuthenticated && (
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-white">
                Sign in with Google or Email
              </p>
              <p className="text-[11px] text-slate-400">
                {clerkConfigured
                  ? 'Manage your ShabdSetu account securely with Clerk. Your local progress stays intact.'
                  : 'Add VITE_CLERK_PUBLISHABLE_KEY to .env.local (or GitHub Actions variables) to activate Clerk login.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/sign-in"
                className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-500"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
              <Link
                to="/sign-up"
                className="btn-tactile inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
                <span>Create Account</span>
              </Link>
            </div>
          </div>
        )}

        {editingProfile && (
          <div className="animate-pop-in mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-slate-800/80 p-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Display Name
              </label>
              <input
                type="text"
                value={settings.learnerName || ''}
                onChange={(e) => updateSettings({ learnerName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Username
              </label>
              <input
                type="text"
                value={settings.username || ''}
                onChange={(e) => updateSettings({ username: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Short Bio
              </label>
              <input
                type="text"
                value={settings.bio || ''}
                onChange={(e) => updateSettings({ bio: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
              />
            </div>
            {!isAuthenticated && (
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Avatar Color
                </label>
                <div className="mt-2 flex gap-2">
                  {Object.keys(AVATAR_COLORS).map((colorKey) => (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => updateSettings({ avatarColor: colorKey })}
                      aria-label={`Select ${colorKey} avatar color`}
                      className={`h-8 w-8 rounded-full border-2 ${
                        AVATAR_COLORS[colorKey]
                      } ${
                        settings.avatarColor === colorKey
                          ? 'border-white ring-2 ring-emerald-400'
                          : 'border-slate-500 opacity-80'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        {[
          { id: 'overview', label: 'Overview', icon: User },
          { id: 'badges', label: 'Trophies', icon: Award },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition sm:text-sm ${
              activeTab === id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="card-elevated rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <Zap className="h-4 w-4 text-amber-500" />
              <p className="tabular-nums mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {gamification.totalXP}
              </p>
              <p className="text-xs font-semibold text-slate-500">Total XP</p>
            </div>
            <div className="card-elevated rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <Trophy className="h-4 w-4 text-emerald-600" />
              <p className="tabular-nums mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                Lv. {gamification.level}
              </p>
              <p className="text-xs font-semibold text-slate-500">
                {gamification.levelTitle}
              </p>
            </div>
            <div className="card-elevated rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <Flame className="h-4 w-4 text-orange-500" />
              <p className="tabular-nums mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {stats.streak}d / {longestStreak}d
              </p>
              <p className="text-xs font-semibold text-slate-500">Current / Best</p>
            </div>
            <div className="card-elevated rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <BookOpen className="h-4 w-4 text-sky-600" />
              <p className="tabular-nums mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {stats.totalLearned}
              </p>
              <p className="text-xs font-semibold text-slate-500">Words Learned</p>
            </div>
          </section>

          {/* Meaning & Pronunciation Progress Rings */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <ProgressRing
              pct={meaningPct}
              label={`Meaning Practice (${stats.totalLearned}/${stats.totalWords})`}
              color="text-emerald-500"
            />
            <ProgressRing
              pct={pronPct}
              label={`Pronunciation (${stats.pronunciationTotalCompleted}/${stats.totalWords})`}
              color="text-teal-500"
            />
          </div>

          <XPProgress />

          {/* 5-Day Journey Snapshot */}
          <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
                Learning Journey
              </h2>
              <Link
                to="/daily"
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                Open Map →
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {journeyDays.map((d) => (
                <div
                  key={d.day}
                  className="rounded-xl bg-slate-50 p-2.5 text-center dark:bg-slate-800/70"
                >
                  <p className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                    Day {d.day}
                  </p>
                  <p className="tabular-nums mt-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {d.pct}%
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: TROPHIES */}
      {activeTab === 'badges' && (
        <section className="space-y-5">
          <TrophyHero
            unlockedCount={gamification.unlockedCount}
            totalCount={gamification.achievements.length}
            achievementXP={gamification.achievementXP}
            completionPct={gamification.completionPct}
          />
          <TrophyRoomSection achievements={gamification.achievements} />
        </section>
      )}

      {/* TAB 3: SETTINGS & DATA */}
      {activeTab === 'settings' && (
        <div className="space-y-5">
          <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Preferences &amp; Daily Goal
            </h2>

            <div className="mt-4 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Daily Word Goal
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {GOAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateSettings({ dailyTarget: preset })}
                      className={`min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-extrabold transition ${
                        Number(settings.dailyTarget) === preset
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {preset} words
                    </button>
                  ))}
                  <input
                    id="daily-target-input"
                    type="number"
                    min={10}
                    max={500}
                    step={10}
                    value={settings.dailyTarget}
                    onChange={(e) =>
                      updateSettings({
                        dailyTarget: Math.max(10, Number(e.target.value) || 100),
                      })
                    }
                    aria-label="Custom daily word target"
                    className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Theme
                  </label>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateSettings({ theme: 'light' })}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${
                        settings.theme === 'light'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Sun className="h-4 w-4" />
                      <span>Light</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSettings({ theme: 'dark' })}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${
                        settings.theme === 'dark'
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                          : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Moon className="h-4 w-4" />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                  <div className="flex items-center gap-2.5">
                    <Bell className="h-4 w-4 text-amber-500" />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Daily Reminder
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {settings.reminderTime || '08:30'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.reminderEnabled)}
                    onChange={(e) =>
                      updateSettings({ reminderEnabled: e.target.checked })
                    }
                    aria-label="Toggle daily learning reminder"
                    className="h-5 w-5 accent-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Sequential Day Unlocking
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Unlock Day 2+ after previous day
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.sequentialUnlock !== false}
                    onChange={(e) =>
                      updateSettings({ sequentialUnlock: e.target.checked })
                    }
                    aria-label="Toggle sequential day unlocking"
                    className="h-5 w-5 accent-emerald-600"
                  />
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Game Sound Effects
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Subtle chimes on XP &amp; quiz answers
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEffects !== false}
                    onChange={(e) =>
                      updateSettings({ soundEffects: e.target.checked })
                    }
                    aria-label="Toggle game sound effects"
                    className="h-5 w-5 accent-emerald-600"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Speech & Pronunciation */}
          <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              English Audio &amp; Pronunciation
            </h2>

            {!supported ? (
              <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
                Web Speech API is not supported in this browser.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="voice-select"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    English Voice (en-US preferred)
                  </label>
                  <select
                    id="voice-select"
                    value={settings.voiceURI}
                    onChange={(e) => updateSettings({ voiceURI: e.target.value })}
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">Auto (Best available en-US voice)</option>
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>Pronunciation Speed</span>
                    <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
                      {settings.speechRate}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.3"
                    step="0.05"
                    value={settings.speechRate}
                    onChange={(e) =>
                      updateSettings({ speechRate: Number(e.target.value) })
                    }
                    className="mt-2 w-full accent-emerald-600"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speak('Consistent daily practice improves your English fluency.', 'word')
                  }
                  className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0B1324] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Test Voice</span>
                </button>
              </div>
            )}
          </section>

          {/* Data Import / Export */}
          <section className="card-elevated rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Vocabulary Data &amp; Progress Backup
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => downloadJson('shabdsetu-vocabulary.json', allWords)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                <span>Export Vocabulary JSON</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadJson('shabdsetu-progress.json', {
                    exportedAt: new Date().toISOString(),
                    progress,
                    settings,
                  })
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                <span>Export Learning Progress</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl border-b-4 border-emerald-700 bg-emerald-600 px-4 py-2 text-sm font-extrabold text-white hover:bg-emerald-500"
              >
                <Upload className="h-4 w-4" />
                <span>Import Vocabulary JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importStatus && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>
                    Added {importStatus.accepted.length} new word(s) • Skipped{' '}
                    {importStatus.duplicates.length} duplicate(s)
                  </span>
                </div>
                {importStatus.errors.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-rose-600 dark:text-rose-400">
                    {importStatus.errors.slice(0, 6).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>

          {/* Danger Zone */}
          <section className="rounded-3xl border border-rose-200 bg-rose-50/50 p-6 dark:border-rose-500/30 dark:bg-rose-500/5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <div className="flex-1">
                <h2 className="text-base font-extrabold text-rose-900 dark:text-rose-200">
                  Reset Learning Progress
                </h2>
                <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                  Clears local progress from LocalStorage. Built-in vocabulary files are
                  not affected.
                </p>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Progress</span>
                  </button>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAllProgress();
                        setConfirmReset(false);
                      }}
                      className="min-h-[44px] rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      Confirm Reset Everything
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
