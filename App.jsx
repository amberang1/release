import React, { useState, useEffect, useCallback } from 'react';
import {
  Wind,
  Sparkles,
  BookOpen,
  Moon,
  Shield,
  CheckCircle2,
  RotateCcw,
  Plus,
  Trash2,
  Play,
  Pause,
  RefreshCw,
  Heart,
  X,
  ArrowRight,
  Layers,
  Sliders,
  Flame,
  Sun,
} from 'lucide-react';

// Safe localStorage helpers
function loadStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

const EMOTIONS = [
  { name: 'Apathy', level: 'AGFLAP', desc: 'Numb, stuck, hopeless, "I can\'t"' },
  { name: 'Grief', level: 'AGFLAP', desc: 'Sad, hurt, guilty, "poor me"' },
  { name: 'Fear', level: 'AGFLAP', desc: 'Anxious, worried, insecure, tense' },
  { name: 'Lust', level: 'AGFLAP', desc: 'Craving, impatient, "must have it"' },
  { name: 'Anger', level: 'AGFLAP', desc: 'Frustrated, resentful, resistant' },
  { name: 'Pride', level: 'AGFLAP', desc: 'Judgmental, stubborn, "I\'m right"' },
  { name: 'Courageousness', level: 'CAP', desc: 'Willing, open, "I can"' },
  { name: 'Acceptance', level: 'CAP', desc: 'Allowing, loving, enjoying as is' },
  { name: 'Peace', level: 'CAP', desc: 'Calm, whole, quiet, imperturbable' },
];

const WANTS = [
  {
    id: 'approval',
    label: 'Wanting Approval',
    have: 'Having Approval',
    hint: 'Soft neediness, wanting love or validation',
  },
  {
    id: 'control',
    label: 'Wanting Control',
    have: 'Having Control',
    hint: 'Pushy, wanting to change or fix things',
  },
  {
    id: 'security',
    label: 'Wanting Security',
    have: 'Having Safety & Security',
    hint: 'Wanting to be safe, protected, to survive',
  },
];

const GENERAL_PROMPTS = [
  'Who or what am I afraid of now?',
  'Who or what do I want to control now?',
  'Whose approval do I want now?',
  'Am I insecure now?',
  'Who or what do I want to be separate from now?',
  'What is the worst thing that could happen to me right now?',
  'Who or what am I resisting now?',
  'Could I let go of protecting myself with fear?',
  'Could I let go of being so smart and allow it to be other than I think it is?',
];

const SIX_STEPS = [
  'You must want imperturbability more than you want approval, control, and security.',
  'Decide you can do the Method and be imperturbable.',
  'See all your feelings culminate in three wants—approval, control, and security/survival. See that immediately and let go of the want.',
  'Make releasing constant.',
  'If you are stuck, let go of wanting to control the stuckness.',
  'Each time you release, you are happier and lighter. If you release continually, you will be continually happier and lighter.',
];

const AA_TOPICS = [
  'Money',
  'Disapproving of Myself',
  'Figuring Things Out',
  'Worrying',
  'Thinking',
  'Doing Something',
  'Resistance',
  'Health',
];

const GOAL_RULES = [
  'Phrased in the NOW (not future)',
  'Positive wording (no "not" or "stop")',
  'Feels real, realistic, and possible',
  'Includes yourself ("I allow myself to...")',
  'Eliminates the word "want"',
  'Focuses on end result, not the "how"',
];

export default function App() {
  const [activeTab, setActiveTab] = useState('release');
  const [showSixSteps, setShowSixSteps] = useState(false);
  const [toast, setToast] = useState(null);

  const triggerToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // --- TAB 1: QUICK RELEASE LOOP (Explicit 5-step state machine: 0..4) ---
  const [selectedEmotion, setSelectedEmotion] = useState('Fear');
  const [selectedWant, setSelectedWant] = useState('control');
  const [releaseStep, setReleaseStep] = useState(0);
  const [round, setRound] = useState(1);
  const [pulseBadge, setPulseBadge] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);

  // Open Door 60s somatic timer
  const [doorSeconds, setDoorSeconds] = useState(60);
  const [doorRunning, setDoorRunning] = useState(false);

  useEffect(() => {
    if (!doorRunning) return;
    const interval = setInterval(() => {
      setDoorSeconds((prev) => {
        if (prev <= 1) {
          setDoorRunning(false);
          triggerToast('Open Door check-in complete. Keep the door open.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [doorRunning, triggerToast]);

  const handleNextLayer = () => {
    setRound((r) => r + 1);
    setReleaseStep(1);
    setPulseBadge(true);
    setTimeout(() => setPulseBadge(false), 600);
    triggerToast(`Layer ${round + 1} started — keep letting go.`);
  };

  const handleResetRelease = () => {
    setReleaseStep(0);
    setRound(1);
    triggerToast('Release session reset.');
  };

  // --- TAB 2: CAP & SOS ---
  const [capIssue, setCapIssue] = useState('');
  const [capScore, setCapScore] = useState(7);
  const [capBossDecided, setCapBossDecided] = useState(false);
  const [magicPotInput, setMagicPotInput] = useState('');
  const [potCount, setPotCount] = useState(0);

  const [fearInput, setFearInput] = useState('');
  const [guiltChecks, setGuiltChecks] = useState([false, false, false]);

  const [personName, setPersonName] = useState('');
  const [cleanupStage, setCleanupStage] = useState(0); // 0: Control, 1: Approval, 2: Security, 3: Done

  // --- TAB 3: WORKSHEETS ---
  const [goals, setGoals] = useState(() =>
    loadStorage('sedona_goals', [
      {
        id: 'g-1',
        text: 'I allow myself to release effortlessly and enjoy abundance every day.',
        feelings: [
          { id: 'f-1', text: 'Doubt that it can be this simple', released: false },
        ],
      },
    ])
  );
  const [newGoalText, setNewGoalText] = useState('');
  const [feelingInputs, setFeelingInputs] = useState({});

  useEffect(() => {
    saveStorage('sedona_goals', goals);
  }, [goals]);

  const [aaTopic, setAaTopic] = useState('Money');
  const [aaMode, setAaMode] = useState('attachment'); // 'attachment' | 'aversion'
  const [aaItems, setAaItems] = useState(() =>
    loadStorage('sedona_aa_items', {})
  );
  const [aaLeftInput, setAaLeftInput] = useState('');
  const [aaRightInput, setAaRightInput] = useState('');

  useEffect(() => {
    saveStorage('sedona_aa_items', aaItems);
  }, [aaItems]);

  const [polarityA, setPolarityA] = useState('Unhappy');
  const [polarityB, setPolarityB] = useState('Happy');
  const [polaritySide, setPolaritySide] = useState('A');
  const [polarityCount, setPolarityCount] = useState(0);

  // --- TAB 4: EVENING & GAINS ---
  const [reviewChecks, setReviewChecks] = useState([false, false, false, false]);
  const [esteemStep, setEsteemStep] = useState(0);
  const [gains, setGains] = useState(() =>
    loadStorage('sedona_gains', [
      {
        id: 'gain-1',
        text: 'Noticed tension in my chest, opened the door, and felt immediate lightness.',
        date: new Date().toLocaleDateString(),
      },
    ])
  );
  const [newGainText, setNewGainText] = useState('');

  useEffect(() => {
    saveStorage('sedona_gains', gains);
  }, [gains]);

  const activeWantObj = WANTS.find((w) => w.id === selectedWant) || WANTS[0];

  const addGoal = () => {
    if (!newGoalText.trim()) return;
    setGoals((prev) => [
      { id: `g-${Date.now()}`, text: newGoalText.trim(), feelings: [] },
      ...prev,
    ]);
    setNewGoalText('');
    triggerToast('Goal added to your Goal Chart.');
  };

  const deleteGoal = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    triggerToast('Goal removed.');
  };

  const addGoalFeeling = (goalId) => {
    const text = (feelingInputs[goalId] || '').trim();
    if (!text) return;
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              feelings: [
                ...g.feelings,
                { id: `f-${Date.now()}`, text, released: false },
              ],
            }
          : g
      )
    );
    setFeelingInputs((prev) => ({ ...prev, [goalId]: '' }));
    triggerToast('NOW feeling logged.');
  };

  const toggleGoalFeeling = (goalId, feelingId) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              feelings: g.feelings.map((f) =>
                f.id === feelingId ? { ...f, released: !f.released } : f
              ),
            }
          : g
      )
    );
  };

  const deleteGoalFeeling = (goalId, feelingId) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, feelings: g.feelings.filter((f) => f.id !== feelingId) }
          : g
      )
    );
  };

  const aaKey = `${aaTopic}::${aaMode}`;
  const currentAA = aaItems[aaKey] || { left: [], right: [] };

  const addAAItem = (side) => {
    const text = (side === 'left' ? aaLeftInput : aaRightInput).trim();
    if (!text) return;
    setAaItems((prev) => {
      const existing = prev[aaKey] || { left: [], right: [] };
      return {
        ...prev,
        [aaKey]: {
          ...existing,
          [side]: [...existing[side], { id: `aa-${Date.now()}`, text, released: false }],
        },
      };
    });
    if (side === 'left') setAaLeftInput('');
    else setAaRightInput('');
  };

  const toggleAAItem = (side, id) => {
    setAaItems((prev) => {
      const existing = prev[aaKey] || { left: [], right: [] };
      return {
        ...prev,
        [aaKey]: {
          ...existing,
          [side]: existing[side].map((item) =>
            item.id === id ? { ...item, released: !item.released } : item
          ),
        },
      };
    });
  };

  const deleteAAItem = (side, id) => {
    setAaItems((prev) => {
      const existing = prev[aaKey] || { left: [], right: [] };
      return {
        ...prev,
        [aaKey]: {
          ...existing,
          [side]: existing[side].filter((item) => item.id !== id),
        },
      };
    });
  };

  const addGain = () => {
    if (!newGainText.trim()) return;
    setGains((prev) => [
      {
        id: `gain-${Date.now()}`,
        text: newGainText.trim(),
        date: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);
    setNewGainText('');
    triggerToast('Gain recorded!');
  };

  const deleteGain = (id) => {
    setGains((prev) => prev.filter((g) => g.id !== id));
    triggerToast('Gain deleted.');
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold text-stone-900 leading-tight">
                Sedona Daily Release
              </h1>
              <p className="text-xs text-stone-500">
                Let go in the now · Local &amp; Private
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowSixSteps(true)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition cursor-pointer"
          >
            Six Steps
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-3xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {[
            { id: 'release', label: 'Release', icon: Wind },
            { id: 'cap', label: 'CAP & SOS', icon: Shield },
            { id: 'worksheets', label: 'Worksheets', icon: BookOpen },
            { id: 'evening', label: 'Evening & Gains', icon: Moon },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-teal-700 text-teal-800'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* ================= TAB 1: RELEASE ================= */}
        {activeTab === 'release' && (
          <>
            {/* Quick Release Loop */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-lg text-stone-900">
                    Quick Release Loop
                  </h2>
                  <p className="text-xs text-stone-500">
                    Step {releaseStep + 1} of 5 · Answer with minimum thought
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                      pulseBadge
                        ? 'bg-teal-600 text-white scale-110'
                        : 'bg-teal-50 text-teal-800 border border-teal-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Layer {round}
                  </span>
                  <button
                    onClick={handleResetRelease}
                    title="Reset loop"
                    className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step 0: Pick Emotion & Want */}
              {releaseStep === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                      1. Notice your NOW feeling (AGFLAP → CAP)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {EMOTIONS.map((em) => (
                        <button
                          key={em.name}
                          onClick={() => setSelectedEmotion(em.name)}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            selectedEmotion === em.name
                              ? em.level === 'CAP'
                                ? 'bg-teal-50 border-teal-600 ring-1 ring-teal-600'
                                : 'bg-amber-50 border-amber-600 ring-1 ring-amber-600'
                              : 'bg-stone-50 border-stone-200 hover:bg-stone-100'
                          }`}
                        >
                          <div className="text-sm font-semibold text-stone-900">
                            {em.name}
                          </div>
                          <div className="text-[11px] text-stone-500 leading-tight mt-0.5">
                            {em.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                      2. Trace it to the underlying Want (Lack)
                    </label>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {WANTS.map((w) => (
                        <button
                          key={w.id}
                          onClick={() => setSelectedWant(w.id)}
                          className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                            selectedWant === w.id
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white border-stone-200 hover:bg-stone-50'
                          }`}
                        >
                          <div className="text-sm font-semibold">{w.label}</div>
                          <div
                            className={`text-xs mt-0.5 ${
                              selectedWant === w.id ? 'text-teal-100' : 'text-stone-500'
                            }`}
                          >
                            {w.hint}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => setReleaseStep(1)}
                    className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    Welcome this feeling &amp; Begin <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 1: Could I? */}
              {releaseStep === 1 && (
                <div className="bg-stone-50 rounded-xl p-6 text-center space-y-5 border border-stone-200">
                  <div className="text-xs font-medium text-teal-700 uppercase tracking-wider">
                    {selectedEmotion} · {activeWantObj.label}
                  </div>
                  <h3 className="text-2xl font-semibold text-stone-900">
                    Could I let go of {activeWantObj.label.toLowerCase()}?
                  </h3>
                  <p className="text-sm text-stone-500 max-w-md mx-auto">
                    Just asking if it is possible. Both &ldquo;Yes&rdquo; and &ldquo;No&rdquo; are acceptable—avoid debating.
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => setReleaseStep(2)}
                      className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium cursor-pointer"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setReleaseStep(2)}
                      className="px-6 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 font-medium cursor-pointer"
                    >
                      No (Continue)
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Would I? */}
              {releaseStep === 2 && (
                <div className="bg-stone-50 rounded-xl p-6 text-center space-y-5 border border-stone-200">
                  <div className="text-xs font-medium text-teal-700 uppercase tracking-wider">
                    {selectedEmotion} · {activeWantObj.label}
                  </div>
                  <h3 className="text-2xl font-semibold text-stone-900">
                    Would I let it go?
                  </h3>
                  <p className="text-sm text-stone-500 max-w-md mx-auto">
                    Would I rather hold onto {activeWantObj.label.toLowerCase()}, or would I rather be free and experience <strong>{activeWantObj.have.toLowerCase()}</strong>?
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => setReleaseStep(3)}
                      className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium cursor-pointer"
                    >
                      Yes, I&apos;d rather be free
                    </button>
                    <button
                      onClick={() => setReleaseStep(3)}
                      className="px-6 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 font-medium cursor-pointer"
                    >
                      Not sure yet
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: When? */}
              {releaseStep === 3 && (
                <div className="bg-stone-50 rounded-xl p-6 text-center space-y-5 border border-stone-200">
                  <div className="text-xs font-medium text-teal-700 uppercase tracking-wider">
                    Invitation to Drop It
                  </div>
                  <h3 className="text-3xl font-semibold text-stone-900">When?</h3>
                  <p className="text-sm text-stone-500 max-w-md mx-auto">
                    Like opening your hand to drop a pen, you can let it go right now.
                  </p>
                  <button
                    onClick={() => setReleaseStep(4)}
                    className="px-8 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer shadow-sm"
                  >
                    Now
                  </button>
                </div>
              )}

              {/* Step 4: Check-in / Next Layer */}
              {releaseStep === 4 && (
                <div className="bg-teal-50/70 rounded-xl p-6 text-center space-y-5 border border-teal-200">
                  <Sparkles className="w-7 h-7 text-teal-700 mx-auto" />
                  <h3 className="text-xl font-semibold text-stone-900">
                    Check inside — how does it feel now?
                  </h3>
                  <p className="text-sm text-stone-600 max-w-md mx-auto">
                    Notice any lightness or remaining tightness. You can peel another layer on <strong>{selectedEmotion}</strong> or finish and log a Gain.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      onClick={handleNextLayer}
                      className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium cursor-pointer"
                    >
                      Let Go More (Next Layer)
                    </button>
                    <button
                      onClick={() => {
                        setReleaseStep(0);
                        setRound(1);
                        triggerToast('Great release! Switch to Evening & Gains to log it.');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-white border border-teal-300 hover:bg-teal-100 text-teal-900 font-medium cursor-pointer"
                    >
                      I Feel Lighter / Done
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Open Door Somatic Check-In */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-semibold text-stone-900">
                  The &ldquo;Open Door&rdquo; Somatic Check-In
                </h3>
                <p className="text-sm text-stone-600">
                  Drop your head slightly toward your chest/stomach. Notice any contraction, open an imaginary door there, and let the energy flow out.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-lg font-semibold w-14 text-center text-teal-800">
                  0:{String(doorSeconds).padStart(2, '0')}
                </span>
                <button
                  onClick={() => {
                    if (doorSeconds === 0) setDoorSeconds(60);
                    setDoorRunning((r) => !r);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  {doorRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {doorRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setDoorRunning(false);
                    setDoorSeconds(60);
                  }}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* General Releasing Sheet Micro-Prompt */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  General Releasing Sheet (20x/day)
                </span>
                <button
                  onClick={() => setPromptIdx((i) => (i + 1) % GENERAL_PROMPTS.length)}
                  className="text-xs font-medium text-teal-700 hover:text-teal-900 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Next Question
                </button>
              </div>
              <p className="text-lg font-medium text-stone-900">
                &ldquo;{GENERAL_PROMPTS[promptIdx]}&rdquo;
              </p>
              <p className="text-xs text-stone-500">
                Notice whatever arises, welcome it, and ask: Could I let it go?
              </p>
            </section>
          </>
        )}

        {/* ================= TAB 2: CAP & SOS ================= */}
        {activeTab === 'cap' && (
          <>
            {/* 3x Daily CAP Shift & Magic Pot */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-600" />
                <h2 className="font-semibold text-lg text-stone-900">
                  Direct Shift to CAP &amp; Magic Pot
                </h2>
              </div>
              <p className="text-sm text-stone-600">
                Practice 3x daily: stop asking your mind for answers—decide you are the boss, tell your mind what you want, and dump ugly pictures into the Magic Pot.
              </p>
              <input
                type="text"
                value={capIssue}
                onChange={(e) => setCapIssue(e.target.value)}
                placeholder="Name a problem or goal you feel stuck on..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-stone-600">
                  <span>Intensity / Resistance (1–10)</span>
                  <span className="font-semibold text-stone-900">{capScore} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={capScore}
                  onChange={(e) => setCapScore(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setCapBossDecided(true);
                    triggerToast('Decision made: You are bigger than the problem.');
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    capBossDecided
                      ? 'bg-teal-700 text-white'
                      : 'bg-stone-900 hover:bg-stone-800 text-white'
                  }`}
                >
                  {capBossDecided
                    ? '✓ Decided: I Am Bigger Than This'
                    : 'Say YES: I Am Bigger Than This'}
                </button>
                {capBossDecided && (
                  <button
                    onClick={() => {
                      setCapBossDecided(false);
                      setCapIssue('');
                      setCapScore(5);
                    }}
                    className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block">
                  The Magic Pot (Evaporate Ugly Pictures)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={magicPotInput}
                    onChange={(e) => setMagicPotInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && magicPotInput.trim()) {
                        setPotCount((c) => c + 1);
                        setMagicPotInput('');
                        triggerToast('Dropped into the Magic Pot and evaporated.');
                      }
                    }}
                    placeholder="Type an unwanted mental picture and toss it in..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    onClick={() => {
                      if (!magicPotInput.trim()) return;
                      setPotCount((c) => c + 1);
                      setMagicPotInput('');
                      triggerToast('Dropped into the Magic Pot and evaporated.');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flame className="w-4 h-4" /> Toss ({potCount})
                  </button>
                </div>
              </div>
            </section>

            {/* SOS Grid: Fear Shortcut & Guilt Breaker */}
            <div className="grid sm:grid-cols-2 gap-4">
              <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
                <h3 className="font-semibold text-stone-900">Fear Shortcut</h3>
                <p className="text-xs text-stone-500">
                  We subconsciously expect or want what we fear.
                </p>
                <input
                  type="text"
                  value={fearInput}
                  onChange={(e) => setFearInput(e.target.value)}
                  placeholder="What am I afraid will happen?"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-800">
                  Could I let go of <strong>wanting</strong> or{' '}
                  <strong>expecting</strong>{' '}
                  {fearInput.trim() ? `"${fearInput.trim()}"` : 'this'} to happen?
                </div>
                <button
                  onClick={() => {
                    setFearInput('');
                    triggerToast('Released wanting/expecting the feared outcome.');
                  }}
                  className="w-full py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium cursor-pointer"
                >
                  Let It Go Now
                </button>
              </section>

              <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-stone-900">
                    Guilt &amp; Shame Breaker
                  </h3>
                  <button
                    onClick={() => setGuiltChecks([false, false, false])}
                    className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
                <div className="space-y-2">
                  {[
                    'Could I decide that I have been punished enough?',
                    'Could I let go of wanting to punish myself?',
                    'Could I stop planning to punish myself in the future?',
                  ].map((q, idx) => (
                    <label
                      key={q}
                      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-stone-50 cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={guiltChecks[idx]}
                        onChange={() =>
                          setGuiltChecks((prev) =>
                            prev.map((v, i) => (i === idx ? !v : v))
                          )
                        }
                        className="mt-1 accent-teal-700"
                      />
                      <span className={guiltChecks[idx] ? 'line-through text-stone-400' : ''}>
                        {q}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            {/* People Clean-Up (Special Release Process) */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-stone-900">
                  People Clean-Up (Special Release Process)
                </h3>
                <button
                  onClick={() => {
                    setCleanupStage(0);
                    setPersonName('');
                    triggerToast('People Clean-Up reset.');
                  }}
                  className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <input
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Visualize their face — enter their name..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {cleanupStage < 3 ? (
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    Stage {cleanupStage + 1} of 3:{' '}
                    {['Control', 'Approval', 'Security'][cleanupStage]}
                  </div>
                  <ul className="text-sm space-y-1.5 text-stone-700 list-disc pl-5">
                    {cleanupStage === 0 && (
                      <>
                        <li>Did {personName || 'this person'} try to control me?</li>
                        <li>Did I try to control {personName || 'this person'}?</li>
                        <li className="font-medium text-stone-900">
                          Do I now grant them the right to be as they are?
                        </li>
                      </>
                    )}
                    {cleanupStage === 1 && (
                      <>
                        <li>Did I dislike or disapprove of anything in {personName || 'this person'}?</li>
                        <li>Did {personName || 'this person'} dislike or disapprove of anything in me?</li>
                        <li className="font-medium text-stone-900">
                          Do I have only love feelings for them?
                        </li>
                      </>
                    )}
                    {cleanupStage === 2 && (
                      <>
                        <li>Did {personName || 'this person'} challenge, oppose, or threaten me?</li>
                        <li>Did I challenge, oppose, or threaten {personName || 'this person'}?</li>
                        <li className="font-medium text-stone-900">
                          Do I have only a feeling of well-being, safety, and trust?
                        </li>
                      </>
                    )}
                  </ul>
                  <button
                    onClick={() => {
                      setCleanupStage((s) => s + 1);
                      if (cleanupStage === 2) {
                        triggerToast('People Clean-Up complete!');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium cursor-pointer"
                  >
                    Yes — Next Stage
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-teal-700 shrink-0" />
                  Look at {personName || 'their'} face and feel only love and well-being.
                </div>
              )}
            </section>
          </>
        )}

        {/* ================= TAB 3: WORKSHEETS ================= */}
        {activeTab === 'worksheets' && (
          <>
            {/* Goal Builder & Goal Chart */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <h2 className="font-semibold text-lg text-stone-900">
                Goal Statement Builder &amp; Goal Chart
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {GOAL_RULES.map((rule) => (
                  <span
                    key={rule}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-stone-100 text-stone-600"
                  >
                    ✓ {rule}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                  placeholder='e.g., "I allow myself to easily..."'
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <button
                  onClick={addGoal}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>

              <div className="space-y-4">
                {goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-stone-900">{goal.text}</p>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                        title="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {goal.feelings.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-stone-200 text-sm"
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={f.released}
                              onChange={() => toggleGoalFeeling(goal.id, f.id)}
                              className="accent-teal-700"
                            />
                            <span
                              className={
                                f.released ? 'line-through text-stone-400' : 'text-stone-700'
                              }
                            >
                              {f.text}
                            </span>
                          </label>
                          <button
                            onClick={() => deleteGoalFeeling(goal.id, f.id)}
                            className="text-stone-300 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={feelingInputs[goal.id] || ''}
                        onChange={(e) =>
                          setFeelingInputs((prev) => ({
                            ...prev,
                            [goal.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && addGoalFeeling(goal.id)}
                        placeholder="Add a NOW feeling / obstacle about this goal..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                      />
                      <button
                        onClick={() => addGoalFeeling(goal.id)}
                        className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-900 text-white text-xs font-medium cursor-pointer"
                      >
                        Log Feeling
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Attachments & Aversions Engine */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-lg text-stone-900">
                  Attachments &amp; Aversions
                </h2>
                <div className="inline-flex rounded-lg bg-stone-100 p-1 text-xs font-medium">
                  <button
                    onClick={() => setAaMode('attachment')}
                    className={`px-3 py-1 rounded-md cursor-pointer ${
                      aaMode === 'attachment'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-500'
                    }`}
                  >
                    Attachment
                  </button>
                  <button
                    onClick={() => setAaMode('aversion')}
                    className={`px-3 py-1 rounded-md cursor-pointer ${
                      aaMode === 'aversion'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-500'
                    }`}
                  >
                    Aversion
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {AA_TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setAaTopic(t)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition ${
                      aaTopic === t
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    side: 'left',
                    title:
                      aaMode === 'attachment'
                        ? `Advantages of ${aaTopic}`
                        : `What I Like About ${aaTopic}`,
                    val: aaLeftInput,
                    setVal: setAaLeftInput,
                  },
                  {
                    side: 'right',
                    title:
                      aaMode === 'attachment'
                        ? `Disadvantages of ${aaTopic}`
                        : `What I Dislike About ${aaTopic}`,
                    val: aaRightInput,
                    setVal: setAaRightInput,
                  },
                ].map((col) => (
                  <div
                    key={col.side}
                    className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5"
                  >
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                      {col.title}
                    </h4>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={col.val}
                        onChange={(e) => col.setVal(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addAAItem(col.side)}
                        placeholder="Add thought & release want..."
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                      />
                      <button
                        onClick={() => addAAItem(col.side)}
                        className="px-2.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {currentAA[col.side].map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={item.released}
                              onChange={() => toggleAAItem(col.side, item.id)}
                              className="accent-teal-700"
                            />
                            <span
                              className={item.released ? 'line-through text-stone-400' : ''}
                            >
                              {item.text}
                            </span>
                          </label>
                          <button
                            onClick={() => deleteAAItem(col.side, item.id)}
                            className="text-stone-300 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-sm text-amber-950 space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Squeezing the Lemon
                </div>
                <p>
                  {aaMode === 'attachment'
                    ? `1. Imagine never, ever having "${aaTopic}" again. Release any clutching.`
                    : `1. Imagine always having "${aaTopic}" forever. Release any resistance.`}
                </p>
                <p>
                  2. Could I let go of my entire {aaMode} to {aaTopic}?
                </p>
              </div>
            </section>

            {/* Holistic Releasing (Polarity) */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-teal-700" />
                <h2 className="font-semibold text-lg text-stone-900">
                  Holistic Releasing (Polarity)
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={polarityA}
                  onChange={(e) => setPolarityA(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  placeholder="Side A (e.g., Unhappy)"
                />
                <input
                  type="text"
                  value={polarityB}
                  onChange={(e) => setPolarityB(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  placeholder="Side B (e.g., Happy)"
                />
              </div>
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 text-center space-y-3">
                <p className="text-lg font-medium text-stone-900">
                  Could I allow myself to feel as{' '}
                  <span className="text-teal-700 font-semibold">
                    {polaritySide === 'A' ? polarityA : polarityB}
                  </span>{' '}
                  as I do in this moment?
                </p>
                <button
                  onClick={() => {
                    setPolaritySide((s) => (s === 'A' ? 'B' : 'A'));
                    setPolarityCount((c) => c + 1);
                  }}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium cursor-pointer"
                >
                  Switch Polarity ({polarityCount} shifts)
                </button>
              </div>
            </section>
          </>
        )}

        {/* ================= TAB 4: EVENING & GAINS ================= */}
        {activeTab === 'evening' && (
          <>
            {/* Evening Daily Review */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg text-stone-900">
                  Evening Daily Review
                </h2>
                <button
                  onClick={() => setReviewChecks([false, false, false, false])}
                  className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <p className="text-xs text-stone-500">
                Observe the day dispassionately without self-criticism and release leftover residue.
              </p>
              <div className="space-y-2">
                {[
                  'Review today’s events & interactions from an observer standpoint',
                  'Release anything left unsaid, undone, or incomplete',
                  'Check where Wanting Approval, Control, or Security was stirred up',
                  'Release any resistance to tomorrow’s schedule',
                ].map((item, idx) => (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-stone-50 cursor-pointer text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={reviewChecks[idx]}
                      onChange={() =>
                        setReviewChecks((prev) =>
                          prev.map((v, i) => (i === idx ? !v : v))
                        )
                      }
                      className="accent-teal-700"
                    />
                    <span className={reviewChecks[idx] ? 'line-through text-stone-400' : ''}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* Esteem Bath Sleep Routine */}
            <section className="bg-stone-900 text-stone-100 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-teal-400" />
                  <h2 className="font-semibold text-lg">
                    &ldquo;Esteem Bath&rdquo; Bedtime Routine
                  </h2>
                </div>
                <button
                  onClick={() => setEsteemStep(0)}
                  className="text-xs text-stone-400 hover:text-white cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <div className="p-4 rounded-xl bg-stone-800 border border-stone-700 space-y-2">
                {esteemStep === 0 && (
                  <>
                    <div className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                      Step 1 of 3 · Empty Filing Cabinet
                    </div>
                    <p className="text-base">
                      Could I let go of wanting to figure anything out tonight? Could I let go of wanting to think?
                    </p>
                  </>
                )}
                {esteemStep === 1 && (
                  <>
                    <div className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                      Step 2 of 3 · Release the Handbrake
                    </div>
                    <p className="text-base">
                      Could I let go of disapproving of myself right now? More, and more, and more...
                    </p>
                  </>
                )}
                {esteemStep >= 2 && (
                  <>
                    <div className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                      Step 3 of 3 · Give Yourself Approval
                    </div>
                    <p className="text-base">
                      Could I give myself approval for no reason whatsoever? Fall asleep bathing in your own approval.
                    </p>
                  </>
                )}
              </div>
              <div className="flex gap-2">
                {esteemStep < 2 ? (
                  <button
                    onClick={() => setEsteemStep((s) => s + 1)}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium cursor-pointer"
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      triggerToast('Wishing you a peaceful, approving sleep.')
                    }
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium cursor-pointer"
                  >
                    Complete Routine
                  </button>
                )}
              </div>
            </section>

            {/* Daily Gains Log */}
            <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
              <div>
                <h2 className="font-semibold text-lg text-stone-900">
                  Daily Gains Log
                </h2>
                <p className="text-xs text-stone-500">
                  A Gain is simply feeling good where you felt bad a moment before.
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGainText}
                  onChange={(e) => setNewGainText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addGain()}
                  placeholder="Record a shift, insight, or moment of ease..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <button
                  onClick={addGain}
                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Log Gain
                </button>
              </div>
              <div className="space-y-2">
                {gains.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm text-stone-800">{g.text}</p>
                        <span className="text-[11px] text-stone-400">{g.date}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteGain(g.id)}
                      className="text-stone-400 hover:text-red-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Six Steps Modal */}
      {showSixSteps && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-stone-900">
                Lester&apos;s Six Steps
              </h2>
              <button
                onClick={() => setShowSixSteps(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-2.5 text-sm text-stone-700 list-decimal pl-5">
              {SIX_STEPS.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
            <button
              onClick={() => setShowSixSteps(false)}
              className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
