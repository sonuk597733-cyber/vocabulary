import { NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Compass, Home, Sparkles, User } from 'lucide-react';

const MOBILE_TABS = [
  {
    to: '/',
    label: 'Home',
    icon: Home,
    match: (p) => p === '/',
  },
  {
    to: '/daily',
    label: 'Learn',
    icon: Compass,
    match: (p) => p.startsWith('/daily') || p.startsWith('/learn'),
  },
  {
    to: '/fluency',
    label: 'Fluency',
    icon: Sparkles,
    match: (p) =>
      p.startsWith('/fluency') ||
      p.startsWith('/tongue-twisters') ||
      p.startsWith('/pronunciation') ||
      p.startsWith('/speaking') ||
      p.startsWith('/conversation') ||
      p.startsWith('/listening') ||
      p.startsWith('/reading') ||
      p.startsWith('/grammar'),
  },
  {
    to: '/words',
    label: 'Words',
    icon: BookOpen,
    match: (p) =>
      p.startsWith('/words') ||
      p.startsWith('/favorites') ||
      p.startsWith('/revision') ||
      p.startsWith('/quiz'),
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: User,
    match: (p) =>
      p.startsWith('/profile') ||
      p.startsWith('/settings') ||
      p.startsWith('/achievements') ||
      p.startsWith('/statistics'),
  },
];

export default function MobileBottomNavigation() {
  const { pathname } = useLocation();
  const activeIndex = MOBILE_TABS.findIndex((tab) => tab.match(pathname));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="nav-capsule-enter pointer-events-auto mx-auto max-w-[400px] rounded-[28px] border border-white/12 bg-gradient-to-b from-[#111C33]/96 to-[#091020]/98 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_38px_-8px_rgba(7,11,20,0.65)] backdrop-blur-md"
      >
        <div className="relative grid grid-cols-5 items-center">
          {/* Spring-gliding emerald active pill */}
          <div
            aria-hidden="true"
            className="nav-spring-glide pointer-events-none absolute inset-y-0 left-0 w-1/5 p-0.5"
            style={{
              transform: `translateX(${Math.max(0, activeIndex) * 100}%)`,
              opacity: activeIndex >= 0 ? 1 : 0,
            }}
          >
            <div className="relative flex h-full w-full justify-center rounded-[22px] bg-gradient-to-b from-emerald-500/25 to-emerald-600/15 ring-1 ring-emerald-400/40 shadow-[0_0_16px_-2px_rgba(16,185,129,0.45)]">
              <span className="mt-1 h-0.5 w-4 rounded-full bg-emerald-400" />
            </div>
          </div>

          {MOBILE_TABS.map(({ to, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                className={`relative z-10 flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[22px] px-1 pt-1 text-[10px] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-90 ${
                  active
                    ? 'text-emerald-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon
                  strokeWidth={active ? 2.35 : 1.85}
                  className={`h-[19px] w-[19px] transition-transform duration-200 ${
                    active ? '-translate-y-0.5 scale-105' : ''
                  }`}
                />
                <span
                  className={`truncate leading-tight tracking-tight transition-all duration-200 ${
                    active
                      ? 'font-extrabold text-emerald-200'
                      : 'font-medium text-slate-400/90'
                  }`}
                >
                  {label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
