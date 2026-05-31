import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { Timer, ArrowLeft, ArrowRight, CheckCircle, Flag } from 'lucide-react';
import api from '../../auth/api';
import toast from 'react-hot-toast';

interface Option { id: number; text?: string; image?: string; }
interface Question {
  testQuestionId: number; questionBankId: number; question: string; type: string; marks: number;
  options: Option[]; hints?: string; timePerQuestion?: number; image?: string;
}
interface TestInfo {
  title: string; duration: number; timePerQuestion: number; totalMarks: number;
  shuffleQuestions: boolean; negativeMark: number;
}

const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || 'http://localhost:8000/api/itest';

export default function TakeExternalTest({ isDarkMode = false }: { isDarkMode?: boolean }) {
  const { testId } = useParams<{ testId: string }>();
  const history = useHistory();
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [test, setTest] = useState<TestInfo | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Map<number, { optionIds?: number[]; textAnswer?: string }>>(new Map());
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [perQTime, setPerQTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const perQTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const answersRef = useRef(answers);
  const initRef = useRef(false);

  useEffect(() => { answersRef.current = answers; }, [answers]);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    const init = async () => {
      try {
        // Start / resume the attempt
        const r = await api.post(`${ITEST_API}/external-tests/take/${testId}/start`);
        if (!r.data.status) { toast.error(r.data.message || 'Failed to start test'); history.goBack(); return; }

        const { attemptId: aId, alreadySubmitted: already, status } = r.data.data;
        if (already || status === 'SUBMITTED') {
          setAlreadySubmitted(true);
          setLoading(false);
          return;
        }

        setAttemptId(aId);

        // Fetch questions
        const qr = await api.get(`${ITEST_API}/external-tests/take/${aId}/questions`);
        if (!qr.data.status) { toast.error('Failed to load questions'); history.goBack(); return; }

        const { questions: qs, test: t, answers: existingAnswers } = qr.data.data;
        setTest(t);
        setQuestions(qs);

        // Restore any existing answers
        if (existingAnswers && existingAnswers.length > 0) {
          const restored = new Map<number, { optionIds?: number[]; textAnswer?: string }>();
          for (const a of existingAnswers) {
            if (a.optionId) {
              restored.set(a.questionId, { optionIds: [a.optionId] });
            } else if (a.textAnswer) {
              restored.set(a.questionId, { textAnswer: a.textAnswer });
            }
          }
          setAnswers(restored);
        }

        setTimeLeft((t.duration || 0) * 60);
        setPerQTime(t.timePerQuestion || 0);
        setLoading(false);
      } catch {
        toast.error('Failed to start test');
        history.goBack();
      }
    };
    init();
  }, [testId, history]);

  const handleSubmit = useCallback(async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);
    if (perQTimerRef.current) clearInterval(perQTimerRef.current);

    const answerList = Array.from(answersRef.current.entries()).map(([questionId, ans]) => ({
      questionId, optionIds: ans.optionIds, textAnswer: ans.textAnswer,
    }));

    try {
      await api.post(`${ITEST_API}/external-tests/take/${attemptId}/submit`, { answers: answerList });
      toast.success('Test submitted!');
      history.replace(`/external-result/${attemptId}`);
    } catch {
      toast.error('Failed to submit');
      setSubmitting(false);
    }
  }, [attemptId, history, submitting]);

  // Global timer (total duration)
  const timerStarted = useRef(false);
  useEffect(() => {
    if (loading || showInstructions || !test || test.duration <= 0 || timerStarted.current) return;
    timerStarted.current = true;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current!); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [showInstructions, loading, test, handleSubmit]);

  // Per-question timer
  useEffect(() => {
    if (loading || showInstructions || !perQTime || perQTime <= 0) return;
    if (perQTimerRef.current) clearInterval(perQTimerRef.current);
    let t = perQTime;
    perQTimerRef.current = setInterval(() => {
      t--;
      if (t <= 0) {
        clearInterval(perQTimerRef.current!);
        if (current < questions.length - 1) setCurrent(c => c + 1);
        else handleSubmit();
      }
    }, 1000);
    return () => { if (perQTimerRef.current) clearInterval(perQTimerRef.current); };
  }, [current, showInstructions, loading, perQTime, questions.length, handleSubmit]);

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const q = questions[current];
  const answered = answers.get(q?.questionBankId || 0);

  const selectOption = (optId: number) => {
    if (!q) return;
    const cur = answers.get(q.questionBankId);
    let updated: number[];
    if (q.type === 'MULTI_CHOICE') {
      const prev = cur?.optionIds || [];
      updated = prev.includes(optId) ? prev.filter(x => x !== optId) : [...prev, optId];
    } else {
      updated = [optId];
    }
    setAnswers(m => new Map(m).set(q.questionBankId, { optionIds: updated }));
  };

  const bg = isDarkMode ? 'bg-[#0f0f0f]' : 'bg-gray-50';
  const card = isDarkMode ? 'bg-[#1a1a1a] border-white/10' : 'bg-white border-gray-200';
  const text = isDarkMode ? 'text-white' : 'text-gray-900';
  const sub = isDarkMode ? 'text-gray-400' : 'text-gray-500';

  if (loading) return (
    <div className={`min-h-screen ${bg} flex items-center justify-center`}>
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className={sub}>Loading test...</p>
      </div>
    </div>
  );

  if (alreadySubmitted) return (
    <div className={`min-h-screen ${bg} flex items-center justify-center p-6`}>
      <div className={`${card} border rounded-2xl p-10 text-center max-w-md`}>
        <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
        <h2 className={`text-xl font-bold ${text} mb-2`}>Already Submitted</h2>
        <p className={`${sub} mb-6`}>You have already submitted this test.</p>
        <button onClick={() => history.goBack()} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-500 transition-colors">
          Go Back
        </button>
      </div>
    </div>
  );

  if (showInstructions && test) return (
    <div className={`min-h-screen ${bg} flex items-center justify-center p-6`}>
      <div className={`${card} border rounded-2xl p-8 max-w-lg w-full`}>
        <h1 className={`text-2xl font-black ${text} mb-1`}>{test.title}</h1>
        <p className={`${sub} text-sm mb-6`}>Read the instructions before starting</p>
        <div className={`grid grid-cols-2 gap-3 mb-6`}>
          {[
            ['Duration', test.duration > 0 ? `${test.duration} min` : 'No limit'],
            ['Questions', `${questions.length}`],
            ['Total Marks', `${test.totalMarks}`],
            ['Per Question', test.timePerQuestion > 0 ? `${test.timePerQuestion}s` : 'No limit'],
          ].map(([label, value]) => (
            <div key={label} className={`rounded-xl p-3 text-center ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <div className={`font-bold text-lg ${text}`}>{value}</div>
              <div className={`text-xs ${sub}`}>{label}</div>
            </div>
          ))}
        </div>
        <ul className={`text-sm ${sub} space-y-1.5 mb-8 list-disc list-inside`}>
          <li>Do not refresh or close the browser during the test.</li>
          <li>Each question is auto-timed if a per-question limit is set.</li>
          {test.negativeMark > 0 && <li>Negative marking: -{test.negativeMark} marks for wrong answers.</li>}
          <li>You cannot attempt this test again after submission.</li>
        </ul>
        <button
          onClick={() => setShowInstructions(false)}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors text-base"
        >
          Start Test
        </button>
      </div>
    </div>
  );

  if (!q) return null;

  return (
    <div className={`min-h-screen ${bg} flex flex-col`} style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Top Bar */}
      <div className={`sticky top-0 z-50 ${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-white border-gray-200'} border-b px-5 py-3 flex items-center justify-between`}>
        <div>
          <p className={`text-xs ${sub}`}>Question {current + 1} of {questions.length}</p>
          <p className={`text-sm font-bold ${text}`}>{test?.title}</p>
        </div>
        <div className="flex items-center gap-4">
          {test && test.duration > 0 && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-mono font-bold ${
              timeLeft < 120
                ? 'bg-red-500/20 text-red-400'
                : isDarkMode ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-700'
            }`}>
              <Timer size={14} /> {fmtTime(timeLeft)}
            </div>
          )}
          <button
            onClick={() => { if (window.confirm('Submit the test now?')) handleSubmit(); }}
            disabled={submitting}
            className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Submitting…' : 'Submit'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Question Area */}
        <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
          <div className={`${card} border rounded-2xl p-6 mb-4`}>
            <div className="flex items-start justify-between gap-3 mb-5">
              <p className={`text-base font-medium ${text} leading-relaxed flex-1`}>{q.question}</p>
              <button
                onClick={() => setFlagged(s => { const n = new Set(s); n.has(current) ? n.delete(current) : n.add(current); return n; })}
                className={`p-2 rounded-lg transition-colors flex-shrink-0 ${flagged.has(current) ? 'text-amber-400 bg-amber-400/10' : `${sub} ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}`}
              >
                <Flag size={16} />
              </button>
            </div>
            {q.image && <img src={q.image} alt="question" className="rounded-xl mb-4 max-h-48 object-contain" />}

            {q.type === 'FILL_BLANK' ? (
              <input
                type="text"
                className={`w-full px-4 py-3 rounded-xl border ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Type your answer..."
                value={answered?.textAnswer || ''}
                onChange={e => setAnswers(m => new Map(m).set(q.questionBankId, { textAnswer: e.target.value }))}
              />
            ) : (
              <div className="space-y-2.5">
                {q.options.map(opt => {
                  const selected = answered?.optionIds?.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      onClick={() => selectOption(opt.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all text-sm ${
                        selected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : isDarkMode
                            ? 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:border-white/20'
                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-200'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex gap-3 justify-between">
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all disabled:opacity-30 ${isDarkMode ? 'border-white/10 text-gray-300 hover:bg-white/10' : 'border-gray-200 text-gray-600 hover:bg-gray-100'}`}
            >
              <ArrowLeft size={15} /> Previous
            </button>
            {current < questions.length - 1 ? (
              <button
                onClick={() => setCurrent(c => c + 1)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                Next <ArrowRight size={15} />
              </button>
            ) : (
              <button
                onClick={() => { if (window.confirm('Submit the test now?')) handleSubmit(); }}
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <CheckCircle size={15} /> {submitting ? 'Submitting…' : 'Submit Test'}
              </button>
            )}
          </div>
        </div>

        {/* Question Palette (right sidebar) */}
        <div className={`w-56 border-l ${isDarkMode ? 'border-white/10 bg-[#141414]' : 'border-gray-200 bg-white'} p-4 overflow-y-auto hidden md:block`}>
          <p className={`text-xs font-semibold uppercase tracking-widest ${sub} mb-3`}>Questions</p>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((_, i) => {
              const ans = answers.get(questions[i].questionBankId);
              const isAnswered = ans && (ans.optionIds?.length || ans.textAnswer);
              const isFlagged = flagged.has(i);
              return (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-full aspect-square rounded-lg text-xs font-bold transition-all ${
                    i === current
                      ? 'ring-2 ring-blue-500 bg-blue-600 text-white'
                      : isFlagged
                        ? 'bg-amber-400/20 text-amber-400'
                        : isAnswered
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isDarkMode ? 'bg-white/10 text-gray-500' : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-1.5">
            {[
              { color: 'bg-emerald-500/20 text-emerald-400', label: 'Answered' },
              { color: 'bg-amber-400/20 text-amber-400', label: 'Flagged' },
              { color: isDarkMode ? 'bg-white/10 text-gray-500' : 'bg-gray-100 text-gray-400', label: 'Not answered' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5 text-[11px]">
                <div className={`w-4 h-4 rounded ${color}`} />
                <span className={sub}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
