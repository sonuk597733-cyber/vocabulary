import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTodayDateString } from '../utils/vocabularyUtils';
import {
  createInitialSkillState,
  loadUnlimitedState,
  recordUnlimitedAttempt,
  saveUnlimitedState,
} from '../utils/unlimitedEngine';

const FLUENCY_STORAGE_KEY = 'shabdsetu_fluency_v1';

export const DEFAULT_ROUTINE_ITEMS = [
  { id: 'vocab', label: 'Vocabulary', target: '100 words (5 lessons)', enabled: true, to: '/daily' },
  { id: 'pronunciation', label: 'Pronunciation', target: '30 difficult words', enabled: true, to: '/pronunciation' },
  { id: 'tongueTwister', label: 'Tongue Twister', target: '1+ challenge', enabled: true, to: '/tongue-twisters' },
  { id: 'speaking', label: 'Speaking', target: '10 min practice', enabled: true, to: '/speaking' },
  { id: 'listening', label: 'Listening', target: '10 min audio', enabled: true, to: '/listening' },
  { id: 'reading', label: 'Reading', target: '10 min passage', enabled: true, to: '/reading' },
  { id: 'grammar', label: 'Grammar', target: '1 topic / quiz', enabled: true, to: '/grammar' },
  { id: 'conversation', label: 'Conversation', target: '5 min dialogue', enabled: true, to: '/conversation' },
];

const DEFAULT_FLUENCY = {
  tongueTwisters: {
    completedIds: [],
    bestScores: {},
    bestTimesMs: {},
    streak3Ids: [],
    attempts: 0,
  },
  pronunciationMaster: {
    masteredIds: [],
    minimalPairBest: 0,
    attempts: 0,
  },
  speaking: {
    completedIds: [],
    totalSeconds: 0,
    attempts: 0,
  },
  conversation: {
    completedIds: [],
    turnsCompleted: 0,
  },
  listening: {
    completedIds: [],
    correctCount: 0,
    totalAnswered: 0,
  },
  reading: {
    completedIds: [],
    quizScores: {},
    bestWpm: 0,
    savedWords: [],
  },
  grammar: {
    completedIds: [],
    quizScores: {},
  },
  routineConfig: DEFAULT_ROUTINE_ITEMS.map((item) => ({
    id: item.id,
    enabled: item.enabled,
  })),
  dailyRoutineDone: {}, // { 'YYYY-MM-DD': ['tongueTwister', ...] }
};

function loadFluency() {
  try {
    const raw = window.localStorage.getItem(FLUENCY_STORAGE_KEY);
    if (!raw) return DEFAULT_FLUENCY;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_FLUENCY,
      ...parsed,
      tongueTwisters: { ...DEFAULT_FLUENCY.tongueTwisters, ...parsed.tongueTwisters },
      pronunciationMaster: {
        ...DEFAULT_FLUENCY.pronunciationMaster,
        ...parsed.pronunciationMaster,
      },
      speaking: { ...DEFAULT_FLUENCY.speaking, ...parsed.speaking },
      conversation: { ...DEFAULT_FLUENCY.conversation, ...parsed.conversation },
      listening: { ...DEFAULT_FLUENCY.listening, ...parsed.listening },
      reading: { ...DEFAULT_FLUENCY.reading, ...parsed.reading },
      grammar: { ...DEFAULT_FLUENCY.grammar, ...parsed.grammar },
    };
  } catch {
    return DEFAULT_FLUENCY;
  }
}

const FluencyContext = createContext(null);

export function FluencyProvider({ children }) {
  const [fluency, setFluency] = useState(loadFluency);
  const [unlimitedState, setUnlimitedState] = useState(loadUnlimitedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(FLUENCY_STORAGE_KEY, JSON.stringify(fluency));
    } catch {
      // Ignore quota errors
    }
  }, [fluency]);

  useEffect(() => {
    saveUnlimitedState(unlimitedState);
  }, [unlimitedState]);

  const getSkillState = useCallback(
    (skill) => unlimitedState[skill] || createInitialSkillState(),
    [unlimitedState]
  );

  const recordUnlimitedSkillAttempt = useCallback((skill, entry) => {
    setUnlimitedState((prev) => ({
      ...prev,
      [skill]: recordUnlimitedAttempt(prev[skill] || createInitialSkillState(), entry),
    }));
  }, []);

  const toggleSkillRevisionMode = useCallback((skill) => {
    setUnlimitedState((prev) => {
      const curr = prev[skill] || createInitialSkillState();
      return {
        ...prev,
        [skill]: { ...curr, allowRevisionRepeat: !curr.allowRevisionRepeat },
      };
    });
  }, []);

  const setSkillDifficulty = useCallback((skill, difficulty) => {
    setUnlimitedState((prev) => {
      const curr = prev[skill] || createInitialSkillState();
      return {
        ...prev,
        [skill]: { ...curr, difficulty },
      };
    });
  }, []);

  const markRoutineDone = useCallback((skillId) => {
    const today = getTodayDateString();
    setFluency((prev) => {
      const current = prev.dailyRoutineDone?.[today] || [];
      if (current.includes(skillId)) return prev;
      return {
        ...prev,
        dailyRoutineDone: {
          ...(prev.dailyRoutineDone || {}),
          [today]: [...current, skillId],
        },
      };
    });
  }, []);

  const recordTongueTwister = useCallback(
    (id, { score = null, timeMs = null, completed = false, threeTime = false }) => {
      setFluency((prev) => {
        const tt = prev.tongueTwisters;
        const prevBest = tt.bestScores?.[id] ?? 0;
        const prevTime = tt.bestTimesMs?.[id];
        return {
          ...prev,
          tongueTwisters: {
            ...tt,
            attempts: (tt.attempts || 0) + 1,
            completedIds:
              completed && !tt.completedIds.includes(id)
                ? [...tt.completedIds, id]
                : tt.completedIds,
            streak3Ids:
              threeTime && !tt.streak3Ids.includes(id)
                ? [...tt.streak3Ids, id]
                : tt.streak3Ids,
            bestScores:
              typeof score === 'number'
                ? { ...tt.bestScores, [id]: Math.max(prevBest, score) }
                : tt.bestScores,
            bestTimesMs:
              typeof timeMs === 'number' && timeMs > 0
                ? {
                    ...tt.bestTimesMs,
                    [id]: prevTime ? Math.min(prevTime, timeMs) : timeMs,
                  }
                : tt.bestTimesMs,
          },
        };
      });
      if (completed) markRoutineDone('tongueTwister');
    },
    [markRoutineDone]
  );

  const recordPronunciationMaster = useCallback(
    (soundId, { pairScore = null } = {}) => {
      setFluency((prev) => {
        const pm = prev.pronunciationMaster;
        return {
          ...prev,
          pronunciationMaster: {
            ...pm,
            attempts: (pm.attempts || 0) + 1,
            masteredIds:
              soundId && !pm.masteredIds.includes(soundId)
                ? [...pm.masteredIds, soundId]
                : pm.masteredIds,
            minimalPairBest:
              typeof pairScore === 'number'
                ? Math.max(pm.minimalPairBest || 0, pairScore)
                : pm.minimalPairBest,
          },
        };
      });
      markRoutineDone('pronunciation');
    },
    [markRoutineDone]
  );

  const recordSpeaking = useCallback(
    (promptId, durationSeconds = 0) => {
      setFluency((prev) => {
        const sp = prev.speaking;
        return {
          ...prev,
          speaking: {
            ...sp,
            attempts: (sp.attempts || 0) + 1,
            totalSeconds: (sp.totalSeconds || 0) + Math.max(0, Math.round(durationSeconds)),
            completedIds:
              promptId && !sp.completedIds.includes(promptId)
                ? [...sp.completedIds, promptId]
                : sp.completedIds,
          },
        };
      });
      markRoutineDone('speaking');
    },
    [markRoutineDone]
  );

  const recordConversation = useCallback(
    (scenarioId, completed = false) => {
      setFluency((prev) => {
        const cv = prev.conversation;
        return {
          ...prev,
          conversation: {
            ...cv,
            turnsCompleted: (cv.turnsCompleted || 0) + 1,
            completedIds:
              completed && scenarioId && !cv.completedIds.includes(scenarioId)
                ? [...cv.completedIds, scenarioId]
                : cv.completedIds,
          },
        };
      });
      if (completed) markRoutineDone('conversation');
    },
    [markRoutineDone]
  );

  const recordListening = useCallback(
    (itemId, isCorrect) => {
      setFluency((prev) => {
        const ls = prev.listening;
        return {
          ...prev,
          listening: {
            ...ls,
            totalAnswered: (ls.totalAnswered || 0) + 1,
            correctCount: (ls.correctCount || 0) + (isCorrect ? 1 : 0),
            completedIds:
              isCorrect && itemId && !ls.completedIds.includes(itemId)
                ? [...ls.completedIds, itemId]
                : ls.completedIds,
          },
        };
      });
      if (isCorrect) markRoutineDone('listening');
    },
    [markRoutineDone]
  );

  const recordReading = useCallback(
    (passageId, { score = null, wpm = null, savedWord = null } = {}) => {
      setFluency((prev) => {
        const rd = prev.reading;
        const nextSaved =
          savedWord && !rd.savedWords.some((w) => w.word === savedWord.word)
            ? [savedWord, ...rd.savedWords].slice(0, 100)
            : rd.savedWords;
        return {
          ...prev,
          reading: {
            ...rd,
            completedIds:
              passageId && !rd.completedIds.includes(passageId)
                ? [...rd.completedIds, passageId]
                : rd.completedIds,
            quizScores:
              typeof score === 'number' && passageId
                ? {
                    ...rd.quizScores,
                    [passageId]: Math.max(rd.quizScores?.[passageId] || 0, score),
                  }
                : rd.quizScores,
            bestWpm:
              typeof wpm === 'number' && wpm > 0
                ? Math.max(rd.bestWpm || 0, wpm)
                : rd.bestWpm,
            savedWords: nextSaved,
          },
        };
      });
      if (typeof score === 'number') markRoutineDone('reading');
    },
    [markRoutineDone]
  );

  const recordGrammar = useCallback(
    (topicId, scorePct) => {
      setFluency((prev) => {
        const gr = prev.grammar;
        return {
          ...prev,
          grammar: {
            ...gr,
            completedIds:
              topicId && !gr.completedIds.includes(topicId)
                ? [...gr.completedIds, topicId]
                : gr.completedIds,
            quizScores:
              typeof scorePct === 'number' && topicId
                ? {
                    ...gr.quizScores,
                    [topicId]: Math.max(gr.quizScores?.[topicId] || 0, scorePct),
                  }
                : gr.quizScores,
          },
        };
      });
      markRoutineDone('grammar');
    },
    [markRoutineDone]
  );

  const toggleRoutineSkill = useCallback((skillId) => {
    setFluency((prev) => {
      const cfg = prev.routineConfig || DEFAULT_ROUTINE_ITEMS.map((i) => ({ id: i.id, enabled: true }));
      const next = cfg.map((item) =>
        item.id === skillId ? { ...item, enabled: !item.enabled } : item
      );
      return { ...prev, routineConfig: next };
    });
  }, []);

  const toggleTodayRoutineDone = useCallback((skillId) => {
    const today = getTodayDateString();
    setFluency((prev) => {
      const current = prev.dailyRoutineDone?.[today] || [];
      const exists = current.includes(skillId);
      const next = exists
        ? current.filter((id) => id !== skillId)
        : [...current, skillId];
      return {
        ...prev,
        dailyRoutineDone: {
          ...(prev.dailyRoutineDone || {}),
          [today]: next,
        },
      };
    });
  }, []);

  const todayRoutineIds = useMemo(() => {
    const today = getTodayDateString();
    return fluency.dailyRoutineDone?.[today] || [];
  }, [fluency.dailyRoutineDone]);

  const value = useMemo(
    () => ({
      fluency,
      unlimitedState,
      todayRoutineIds,
      getSkillState,
      recordUnlimitedSkillAttempt,
      toggleSkillRevisionMode,
      setSkillDifficulty,
      recordTongueTwister,
      recordPronunciationMaster,
      recordSpeaking,
      recordConversation,
      recordListening,
      recordReading,
      recordGrammar,
      toggleRoutineSkill,
      toggleTodayRoutineDone,
      markRoutineDone,
    }),
    [
      fluency,
      unlimitedState,
      todayRoutineIds,
      getSkillState,
      recordUnlimitedSkillAttempt,
      toggleSkillRevisionMode,
      setSkillDifficulty,
      recordTongueTwister,
      recordPronunciationMaster,
      recordSpeaking,
      recordConversation,
      recordListening,
      recordReading,
      recordGrammar,
      toggleRoutineSkill,
      toggleTodayRoutineDone,
      markRoutineDone,
    ]
  );

  return <FluencyContext.Provider value={value}>{children}</FluencyContext.Provider>;
}

export function useFluency() {
  const ctx = useContext(FluencyContext);
  if (!ctx) {
    throw new Error('useFluency must be used within a FluencyProvider');
  }
  return ctx;
}
