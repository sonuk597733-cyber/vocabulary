import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VocabProvider } from './context/VocabContext';
import { FluencyProvider } from './context/FluencyContext';
import Layout from './components/Layout';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const DailyVocabularyPage = lazy(() => import('./pages/DailyVocabularyPage'));
const DayLearningPage = lazy(() => import('./pages/DayLearningPage'));
const AllWordsPage = lazy(() => import('./pages/AllWordsPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const RevisionPage = lazy(() => import('./pages/RevisionPage'));
const PracticeQuizPage = lazy(() => import('./pages/PracticeQuizPage'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const SignInPage = lazy(() => import('./pages/SignInPage'));
const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const FluencyHubPage = lazy(() => import('./pages/FluencyHubPage'));
const TongueTwisterPage = lazy(() => import('./pages/TongueTwisterPage'));
const PronunciationMasterPage = lazy(() => import('./pages/PronunciationMasterPage'));
const SpeakingAcademyPage = lazy(() => import('./pages/SpeakingAcademyPage'));
const ConversationPage = lazy(() => import('./pages/ConversationPage'));
const ListeningAcademyPage = lazy(() => import('./pages/ListeningAcademyPage'));
const ReadingAcademyPage = lazy(() => import('./pages/ReadingAcademyPage'));
const GrammarAcademyPage = lazy(() => import('./pages/GrammarAcademyPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs font-bold text-slate-600 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-500" />
        <span>Loading ShabdSetu...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <VocabProvider>
      <FluencyProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/sign-in/*" element={<SignInPage />} />
              <Route path="/sign-up/*" element={<SignUpPage />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<DashboardPage />} />
                <Route path="daily" element={<DailyVocabularyPage />} />
                <Route path="daily/:dayNumber" element={<DayLearningPage />} />
                <Route path="learn/day/:dayNumber" element={<DayLearningPage />} />
                <Route path="fluency" element={<FluencyHubPage />} />
                <Route path="tongue-twisters" element={<TongueTwisterPage />} />
                <Route path="pronunciation" element={<PronunciationMasterPage />} />
                <Route path="speaking" element={<SpeakingAcademyPage />} />
                <Route path="conversation" element={<ConversationPage />} />
                <Route path="listening" element={<ListeningAcademyPage />} />
                <Route path="reading" element={<ReadingAcademyPage />} />
                <Route path="grammar" element={<GrammarAcademyPage />} />
                <Route path="words" element={<AllWordsPage />} />
                <Route path="favorites" element={<FavoritesPage />} />
                <Route path="revision" element={<RevisionPage />} />
                <Route path="quiz" element={<PracticeQuizPage />} />
                <Route path="statistics" element={<StatisticsPage />} />
                <Route path="achievements" element={<AchievementsPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="profile" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </FluencyProvider>
    </VocabProvider>
  );
}
