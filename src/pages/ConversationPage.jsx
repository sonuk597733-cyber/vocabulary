import { useState } from 'react';
import { MessageSquare, Mic, Send, Volume2 } from 'lucide-react';
import { CONVERSATION_SCENARIOS } from '../data/fluency/speakingConversationData';
import {
  CONVERSATION_CONTEXTS,
  generateNextConversationTurn,
} from '../utils/generators/conversationGenerator';
import { useFluency } from '../context/FluencyContext';
import { useVocab } from '../context/VocabContext';
import { useSpeech } from '../hooks/useSpeech';

export default function ConversationPage() {
  const { settings } = useVocab();
  const { fluency, recordConversation } = useFluency();
  const { supported: ttsSupported, speak } = useSpeech({
    voiceURI: settings.voiceURI,
    rate: settings.speechRate,
  });

  const [scenarioId, setScenarioId] = useState(CONVERSATION_SCENARIOS[0].id);
  const [turnIdx, setTurnIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);

  const scenario =
    CONVERSATION_SCENARIOS.find((s) => s.id === scenarioId) || CONVERSATION_SCENARIOS[0];
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text || '';
  const dynamicContext =
    CONVERSATION_CONTEXTS[turnIdx % CONVERSATION_CONTEXTS.length] || 'Friends';
  const currentTurn =
    scenario.turns[turnIdx] ||
    (() => {
      const gen = generateNextConversationTurn({
        context: dynamicContext,
        turnNumber: turnIdx,
        lastUserReply: lastUserMsg,
      });
      return {
        partner: gen.partnerText,
        hindi: gen.hindi,
        hints: [gen.suggestedReply],
        naturalUpgrade: gen.naturalUpgrade,
      };
    })();
  const isFinished = false; // Continuous conversation never hits a hard stop

  const SpeechRecognition =
    typeof window !== 'undefined' &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const selectScenario = (id) => {
    setScenarioId(id);
    setTurnIdx(0);
    setUserInput('');
    setMessages([]);
  };

  const handleSendReply = (replyText) => {
    const clean = (replyText ?? userInput).trim();
    if (!clean || !currentTurn) return;

    const lower = clean.toLowerCase();
    const grammarNote = lower.includes('belong from')
      ? 'Tip: Say "I am from..." instead of "I belong from...".'
      : lower.includes('i am fine')
      ? 'Natural upgrade: Try "I have been doing great!"'
      : currentTurn.naturalUpgrade;

    const nextMessages = [
      ...messages,
      { role: 'partner', text: currentTurn.partner, hindi: currentTurn.hindi },
      { role: 'user', text: clean, note: grammarNote },
    ];
    setMessages(nextMessages);
    setUserInput('');

    const nextIdx = turnIdx + 1;
    setTurnIdx(nextIdx);
    recordConversation(scenario.id, nextIdx >= scenario.turns.length);
  };

  const handleVoiceReply = () => {
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    setIsListening(true);
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      setIsListening(false);
      if (spoken) setUserInput(spoken);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <section className="animate-rise-in rounded-3xl border-b-4 border-violet-700 bg-gradient-to-br from-violet-500 to-indigo-600 p-5 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              Conversation Practice • Offline Structured Mode
            </span>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Real-Life Dialogue Trainer
            </h1>
          </div>
          <span className="rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-extrabold">
            {fluency.conversation.completedIds.length}/{CONVERSATION_SCENARIOS.length} Completed
          </span>
        </div>
        <p className="mt-2 text-xs text-violet-100">
          Structured guided dialogues with Hindi translations and natural phrasing tips (no external AI API required).
        </p>
      </section>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
        {CONVERSATION_SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => selectScenario(s.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              s.id === scenario.id
                ? 'bg-[#0B1324] text-white dark:bg-emerald-500 dark:text-slate-950'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {s.level}: {s.title}
          </button>
        ))}
      </div>

      <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-violet-500" />
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {scenario.partner} — {scenario.title}
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Turn {Math.min(turnIdx + 1, scenario.turns.length)}/{scenario.turns.length}
          </span>
        </div>

        <div className="space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl p-3.5 text-sm ${
                m.role === 'partner'
                  ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                  : 'ml-6 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-100'
              }`}
            >
              <p className="font-bold">{m.text}</p>
              {m.hindi && <p className="mt-1 text-xs text-slate-500">{m.hindi}</p>}
              {m.note && (
                <p className="mt-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {m.note}
                </p>
              )}
            </div>
          ))}

          {!isFinished && currentTurn && (
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-500/20 dark:bg-violet-500/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {currentTurn.partner}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {currentTurn.hindi}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!ttsSupported}
                  onClick={() => speak(currentTurn.partner, 'example')}
                  aria-label="Listen to partner"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-2xs dark:bg-slate-800 dark:text-violet-300"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSendReply(currentTurn.hints[0])}
                className="mt-3 rounded-xl border border-violet-300 bg-white px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-50 dark:border-violet-500/30 dark:bg-slate-900 dark:text-violet-300"
              >
                Use Suggested Reply: &ldquo;{currentTurn.hints[0]}&rdquo;
              </button>
            </div>
          )}

          {isFinished && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <p className="text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
                Dialogue Complete! Great speaking practice.
              </p>
              <button
                type="button"
                onClick={() => selectScenario(scenario.id)}
                className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                Practice Again
              </button>
            </div>
          )}
        </div>

        {!isFinished && (
          <div className="flex items-center gap-2 pt-2">
            {SpeechRecognition && (
              <button
                type="button"
                onClick={handleVoiceReply}
                aria-label="Speak reply"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                  isListening ? 'bg-rose-500' : 'bg-violet-600'
                }`}
              >
                <Mic className="h-4 w-4" />
              </button>
            )}
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Speak or type your reply in English..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={() => handleSendReply()}
              disabled={!userInput.trim()}
              className="btn-tactile flex h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
