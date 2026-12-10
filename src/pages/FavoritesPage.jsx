import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import { useFilteredWords } from '../hooks/useFilteredWords';
import SearchFilterBar from '../components/SearchFilterBar';
import VocabularyCard from '../components/VocabularyCard';
import EmptyState from '../components/EmptyState';

export default function FavoritesPage() {
  const { allWords, favoriteSet } = useVocab();

  const favoriteWords = useMemo(
    () => allWords.filter((w) => favoriteSet.has(w.id)),
    [allWords, favoriteSet]
  );

  const {
    filteredWords,
    search,
    setSearch,
    level,
    setLevel,
    category,
    setCategory,
    status,
    setStatus,
    sortBy,
    setSortBy,
  } = useFilteredWords(favoriteWords);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Saved Words
        </h1>
        <span className="tabular-nums rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          {favoriteWords.length}
        </span>
      </div>

      {favoriteWords.length > 0 && (
        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          level={level}
          onLevelChange={setLevel}
          category={category}
          onCategoryChange={setCategory}
          status={status}
          onStatusChange={setStatus}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      )}

      {favoriteWords.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved words yet"
          description="Tap the heart icon on any word to save it here."
          action={
            <Link
              to="/daily"
              className="btn-tactile inline-flex min-h-[44px] items-center rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-500"
            >
              Start Learning
            </Link>
          }
        />
      ) : filteredWords.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No matches"
          description="Adjust your filters to see saved words."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredWords.map((word) => (
            <VocabularyCard key={word.id} item={word} compact />
          ))}
        </div>
      )}
    </div>
  );
}
