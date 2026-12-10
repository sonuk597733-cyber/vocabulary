import { useMemo, useState } from 'react';
import { useVocab } from '../context/VocabContext';

export function useFilteredWords(sourceWords, { defaultStatus = 'ALL' } = {}) {
  const { learnedSet } = useVocab();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState(defaultStatus);
  const [sortBy, setSortBy] = useState('newest');

  const filteredWords = useMemo(() => {
    const query = search.trim().toLowerCase();

    const matched = sourceWords.filter((item) => {
      if (level !== 'ALL' && item.level !== level) return false;
      if (category !== 'ALL' && item.category !== category) return false;

      if (status === 'LEARNED' && !learnedSet.has(item.id)) return false;
      if (status === 'UNLEARNED' && learnedSet.has(item.id)) return false;

      if (query) {
        const matchEnglish = item.word.toLowerCase().includes(query);
        const matchHindi = item.hindiMeaning.toLowerCase().includes(query);
        const matchExample = item.englishExample.toLowerCase().includes(query);
        if (!matchEnglish && !matchHindi && !matchExample) return false;
      }

      return true;
    });

    if (sortBy === 'alpha') {
      return [...matched].sort((a, b) => a.word.localeCompare(b.word));
    }

    // Newest first (by dateAdded desc, then reverse index)
    return [...matched].sort((a, b) => {
      if (b.dateAdded !== a.dateAdded) {
        return b.dateAdded.localeCompare(a.dateAdded);
      }
      return b.id.localeCompare(a.id);
    });
  }, [sourceWords, search, level, category, status, sortBy, learnedSet]);

  return {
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
  };
}
