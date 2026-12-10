import { BookOpen } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import { useFilteredWords } from '../hooks/useFilteredWords';
import SearchFilterBar from '../components/SearchFilterBar';
import VocabularyCard from '../components/VocabularyCard';
import EmptyState from '../components/EmptyState';

export default function AllWordsPage() {
  const { allWords } = useVocab();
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
  } = useFilteredWords(allWords);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Word Library
        </h1>
        <span className="tabular-nums rounded-full bg-slate-200/70 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {filteredWords.length} / {allWords.length}
        </span>
      </div>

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

      {filteredWords.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching words"
          description="Try a different search or filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredWords.slice(0, 60).map((word) => (
            <VocabularyCard key={word.id} item={word} compact />
          ))}
        </div>
      )}
    </div>
  );
}
