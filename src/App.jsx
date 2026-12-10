import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { VocabProvider } from './context/VocabContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import DailyVocabularyPage from './pages/DailyVocabularyPage';
import DayLearningPage from './pages/DayLearningPage';
import AllWordsPage from './pages/AllWordsPage';
import FavoritesPage from './pages/FavoritesPage';
import RevisionPage from './pages/RevisionPage';
import PracticeQuizPage from './pages/PracticeQuizPage';
import StatisticsPage from './pages/StatisticsPage';
import AchievementsPage from './pages/AchievementsPage';
import SettingsPage from './pages/SettingsPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';

export default function App() {
  return (
    <AuthProvider>
      <VocabProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route path="/sign-in/*" element={<SignInPage />} />
            <Route path="/sign-up/*" element={<SignUpPage />} />
            <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="daily" element={<DailyVocabularyPage />} />
            <Route path="daily/:dayNumber" element={<DayLearningPage />} />
            <Route path="learn/day/:dayNumber" element={<DayLearningPage />} />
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
      </BrowserRouter>
    </VocabProvider>
    </AuthProvider>
  );
}
