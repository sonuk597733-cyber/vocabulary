import { Outlet, useLocation } from 'react-router-dom';
import DesktopSidebar from './DesktopSidebar';
import LearningHeader from './LearningHeader';
import MobileBottomNavigation from './MobileBottomNavigation';
import XPToast from './XPToast';
import AchievementUnlockModal from './AchievementUnlockModal';
import ScrollToTopButton from './ScrollToTopButton';

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
      <DesktopSidebar />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <LearningHeader />

        <main
          key={pathname}
          className="animate-page-enter main-content-clearance mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7"
        >
          <Outlet />
        </main>
      </div>

      <MobileBottomNavigation />
      <ScrollToTopButton />
      <XPToast />
      <AchievementUnlockModal />
    </div>
  );
}
