import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Shuffle } from 'lucide-react';
import { useVocab } from '../context/VocabContext';
import VocabularyCard from '../components/VocabularyCard';
import EmptyState from '../components/EmptyState';
import { shuffleArray } from '../utils/vocabularyUtils';

export default function RevisionPage() {
  const { allWords, learnedSet, favoriteSet, mistakeSet } = useVocab();
  const [deckMode, setDeckMode] = useState('learned'); // 'learned' | 'favorites' | 'mistakes' | 'unlearned'
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);

  const deck = useMemo(() => {
    let base = [];
    if (deckMode === 'learned') {
      base = allWords.filter((w) => learnedSet.has(w.id));
    } else if (deckMode === 'favorites') {
      base = allWords.filter((w) => favoriteSet.has(w.id));
    } else if (deckMode === 'mistakes') {
      base = allWords.filter((w) => mistakeSet.has(w.id));
    } else {
      base = allWords.filter((w) => !learnedSet.has(w.id));
    }
    return shuffleSeed > 0 ? shuffleArray(base) : base;
  }, [allWords, learnedSet, favoriteSet, mistakeSet, deckMode, shuffleSeed]);

  const safeIndex = Math.min(currentIndex, Math.max(0, deck.length - 1));
  const activeWord = deck[safeIndex] || null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Revision
        </h1>

        <button
          type="button"
          onClick={() => {
            setShuffleSeed((s) => s + 1);
            setCurrentIndex(0);
          }}
          disabled={deck.length < 2}
          className="btn-tactile inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Shuffle className="h-4 w-4 text-emerald-600" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'learned',
            label: `Learned (${allWords.filter((w) => learnedSet.has(w.id)).length})`,
          },
          {
            id: 'favorites',
            label: `Saved (${allWords.filter((w) => favoriteSet.has(w.id)).length})`,
          },
          {
            id: 'mistakes',
            label: `Mistakes (${allWords.filter((w) => mistakeSet.has(w.id)).length})`,
          },
          {
            id: 'unlearned',
            label: `New (${allWords.filter((w) => !learnedSet.has(w.id)).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setDeckMode(tab.id);
              setCurrentIndex(0);
            }}
            className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              deckMode === tab.id
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {deck.length === 0 ? (
        <EmptyState
          icon={RotateCcw}
          title="No words in this deck"
          description="Learn or save words first to revise them here."
          action={
            <Link
              to="/daily"
              className="btn-tactile inline-flex items-center rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white"
            >
              Go to Journey
            </Link>
          }
        />
      ) : (
        <VocabularyCard
          item={activeWord}
          indexLabel={`${safeIndex + 1}/${deck.length}`}
          hasPrev={safeIndex > 0}
          hasNext={safeIndex < deck.length - 1}
          onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIndex((i) => Math.min(deck.length - 1, i + 1))}
        />
      )}
    </div>
  );
}
