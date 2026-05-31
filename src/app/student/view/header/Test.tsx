import { useEffect, useState, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Play, Eye, BookOpen, ChevronRight,
  FlaskConical, Stethoscope, Dna, Pill, Brain, Activity, Heart,
  Layers, GraduationCap, AlertCircle, Loader2
} from 'lucide-react';
import api from '../../../auth/api';
import { useAuth } from '../../../auth/AuthContext';

/* ─── Types ─────────────────────────────────────────────────── */
interface PracticeTest {
  id: number;
  title: string;
  description?: string;
  duration_minutes: number;
  total_marks: number;
  pass_marks: number;
  negative_mark: number;
  shuffle_questions: boolean;
  allow_multiple_attempts: boolean;
  show_result: boolean;
  question_count: number;
  is_external?: boolean;
  my_best_attempt: {
    obtained_mark: number;
    total_mark: number;
    percentage: number;
    status: string;
  } | null;
}



interface TestGroup {
  subject: string;
  board: string;
  className: string;
  tests: (PracticeTest & { liveClassId: number; liveClassName: string })[];
}

/* ─── Subject icon map ───────────────────────────────────────── */
const ICONS: Record<string, { icon: React.ElementType; bg: string; color: string; dark: string }> = {
  anatomy:      { icon: Stethoscope, bg: 'bg-blue-500/10',   color: 'text-blue-400',   dark: 'text-blue-300' },
  physiology:   { icon: Activity,    bg: 'bg-yellow-500/10', color: 'text-yellow-400', dark: 'text-yellow-300' },
  biochemistry: { icon: Dna,         bg: 'bg-pink-500/10',   color: 'text-pink-400',   dark: 'text-pink-300' },
  pathology:    { icon: FlaskConical,bg: 'bg-indigo-500/10', color: 'text-indigo-400', dark: 'text-indigo-300' },
  pharmacology: { icon: Pill,        bg: 'bg-emerald-500/10',color: 'text-emerald-400',dark: 'text-emerald-300' },
  microbiology: { icon: Brain,       bg: 'bg-purple-500/10', color: 'text-purple-400', dark: 'text-purple-300' },
  cardiology:   { icon: Heart,       bg: 'bg-red-500/10',    color: 'text-red-400',    dark: 'text-red-300' },
  biology:      { icon: Dna,         bg: 'bg-green-500/10',  color: 'text-green-400',  dark: 'text-green-300' },
  chemistry:    { icon: FlaskConical,bg: 'bg-orange-500/10', color: 'text-orange-400', dark: 'text-orange-300' },
  physics:      { icon: Activity,    bg: 'bg-cyan-500/10',   color: 'text-cyan-400',   dark: 'text-cyan-300' },
  maths:        { icon: Layers,      bg: 'bg-violet-500/10', color: 'text-violet-400', dark: 'text-violet-300' },
};

function getSubjectStyle(name = '') {
  const lower = name.toLowerCase();
  for (const [key, val] of Object.entries(ICONS)) {
    if (lower.includes(key)) return val;
  }
  return { icon: BookOpen, bg: 'bg-white/10', color: 'text-[color:var(--text-2)]', dark: 'text-gray-300' };
}

/* ─── Score Badge ────────────────────────────────────────────── */
function ScoreBadge({ attempt, isDarkMode }: { attempt: PracticeTest['my_best_attempt']; isDarkMode: boolean }) {
  if (!attempt) return null;
  const pct = Math.round(attempt.percentage || 0);
  const passed = pct >= 40;
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
      passed
        ? isDarkMode ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
        : isDarkMode ? 'bg-red-500/15 text-red-400' : 'bg-red-50 text-red-700'
    }`}>
      <span>{pct}%</span>
      <span className="opacity-60">·</span>
      <span>{attempt.obtained_mark}/{attempt.total_mark}m</span>
    </div>
  );
}

/* ─── Test Card ─────────────────────────────────────────────── */
function TestCard({
  test, isDarkMode, onStart, onResult
}: {
  test: PracticeTest & { liveClassId: number; liveClassName: string };
  isDarkMode: boolean;
  onStart: (testId: number) => void;
  onResult: (testId: number, attempt: PracticeTest['my_best_attempt']) => void;
}) {
  const style = getSubjectStyle(test.liveClassName);
  const Icon = style.icon;
  const hasAttempt = !!test.my_best_attempt;
  const canRetry = !hasAttempt || test.allow_multiple_attempts;
  const pct = hasAttempt ? Math.round(test.my_best_attempt!.percentage || 0) : 0;

  return (
    <div className={`group relative rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
      isDarkMode
        ? `bg-white/[0.03] border-white/[0.07] hover:border-white/20 hover:bg-white/[0.06]`
        : 'bg-white border-gray-100 hover:border-blue-200 hover:shadow-blue-100/60'
    }`}>
      {/* Colored accent bar */}
      {hasAttempt && (
        <div className={`absolute inset-x-0 top-0 h-0.5 rounded-t-2xl ${pct >= 40 ? 'bg-emerald-500' : 'bg-red-400'}`} />
      )}

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl ${style.bg} flex items-center justify-center flex-shrink-0 ${isDarkMode ? style.dark : style.color}`}>
            <Icon size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-sm leading-tight line-clamp-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {test.title}
            </h3>
            {test.description && (
              <p className={`text-xs mt-1 line-clamp-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {test.description}
              </p>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className={`grid grid-cols-3 gap-2 mb-4 text-center text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          <div className={`rounded-xl py-2 ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
            <div className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
              {test.duration_minutes}m
            </div>
            <div>Duration</div>
          </div>
          <div className={`rounded-xl py-2 ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
            <div className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
              {test.question_count}
            </div>
            <div>Questions</div>
          </div>
          <div className={`rounded-xl py-2 ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
            <div className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
              {test.total_marks}
            </div>
            <div>Marks</div>
          </div>
        </div>

        {/* Meta pills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {test.negative_mark > 0 && (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              isDarkMode ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'
            }`}>
              -{test.negative_mark} neg
            </span>
          )}
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
            isDarkMode ? 'bg-white/10 text-gray-400' : 'bg-gray-100 text-gray-500'
          }`}>
            Pass: {test.pass_marks}m
          </span>
          {test.allow_multiple_attempts && (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              isDarkMode ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600'
            }`}>
              Retakeable
            </span>
          )}
        </div>

        {/* Score badge if attempted */}
        {hasAttempt && (
          <div className="mb-4">
            <ScoreBadge attempt={test.my_best_attempt} isDarkMode={isDarkMode} />
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 mt-auto">
          {hasAttempt && (
            <button
              onClick={() => onResult(test.id, test.my_best_attempt)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0 ${
                isDarkMode
                  ? 'bg-white/10 text-gray-300 hover:bg-white/20'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Eye size={13} /> Result
            </button>
          )}
          {canRetry && (
            <button
              onClick={() => onStart(test.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all flex-1 justify-center shadow-sm ${
                isDarkMode
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
              }`}
            >
              <Play size={13} className="fill-white" />
              {hasAttempt ? 'Retake' : 'Start Test'}
            </button>
          )}
          {hasAttempt && !canRetry && (
            <div className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold flex-1 justify-center ${
              isDarkMode ? 'bg-white/5 text-gray-500' : 'bg-gray-100 text-gray-400'
            }`}>
              Completed
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────── */
export default function Tests({ isDarkMode = false }: { isDarkMode?: boolean }) {
  const history = useHistory();
  const { user } = useAuth();
  // const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || 'http://localhost:8000/api/itest';
        
        const res = await api.get(`${ITEST_API}/exams/for-student`);
        
        if (res.data?.status) {
          setExams(res.data.data.exams || []);
        } else {
          setError('Could not load tests. Please try again.');
        }
      } catch {
        setError('Could not connect to server. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Group by subject, map Exams to PracticeTest interface
  const groups = useMemo<TestGroup[]>(() => {
    const map = new Map<string, TestGroup>();
    for (const ex of exams) {
      const subjName = ex.subject?.name || 'General';
      const key = subjName;
      if (!map.has(key)) {
        map.set(key, { 
          subject: subjName, 
          board: ex.board?.name || '', 
          className: ex.class?.name || '', 
          tests: [] 
        });
      }
      
      const group = map.get(key)!;
      let bestAttempt = null;
      if (ex.attempts && ex.attempts.length > 0) {
        const best = [...ex.attempts].sort((a, b) => (b.percentage || 0) - (a.percentage || 0))[0];
        bestAttempt = {
          obtained_mark: best.obtainedMark || 0,
          total_mark: best.totalMark || 0,
          percentage: best.percentage || 0,
          status: best.status || 'SUBMITTED'
        };
      }

      group.tests.push({
        id: ex.id,
        title: ex.title,
        description: ex.description,
        duration_minutes: ex.duration || 60,
        total_marks: ex.totalMarks || 0,
        pass_marks: ex.passMarks || 0,
        negative_mark: ex.negativeMark || 0,
        shuffle_questions: ex.shuffleQuestions || false,
        allow_multiple_attempts: ex.allowMultipleAttempts || false,
        show_result: ex.showResult || true,
        question_count: ex._count?.questions || 0,
        my_best_attempt: bestAttempt,
        liveClassId: 0,
        liveClassName: 'Exam'
      });
    }
    return Array.from(map.values()).filter(g => g.tests.length > 0);
  }, [exams]);

  const allSubjects = useMemo(() => groups.map(g => g.subject), [groups]);
  const filteredGroups = useMemo(() =>
    selectedSubject ? groups.filter(g => g.subject === selectedSubject) : groups,
    [groups, selectedSubject]
  );

  const totalTests = useMemo(() => groups.reduce((s, g) => s + g.tests.length, 0), [groups]);
  const attempted = useMemo(() =>
    groups.reduce((s, g) => s + g.tests.filter(t => t.my_best_attempt).length, 0), [groups]
  );
  const progressPct = totalTests > 0 ? Math.round((attempted / totalTests) * 100) : 0;

  const handleStart = (testId: number) => history.push(`/take-exam/${testId}`);
  const handleResult = (testId: number) => history.push(`/exam-result/${testId}`);

  /* ── Loading ── */
  if (loading) return (
    <div className={`flex flex-col items-center justify-center min-h-[60vh] gap-4`}>
      <Loader2 size={36} className="animate-spin text-blue-500" />
      <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Loading your tests...</p>
    </div>
  );

  /* ── Error ── */
  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 p-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center">
        <AlertCircle size={28} className="text-red-400" />
      </div>
      <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{error}</p>
      <button
        onClick={() => window.location.reload()}
        className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-colors"
      >
        Try Again
      </button>
    </div>
  );

  return (
    <div className="p-4 pb-24 md:pb-6" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Hero Banner ── */}
      <div className="relative rounded-2xl overflow-hidden mb-8 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-7 shadow-xl shadow-blue-900/30">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-8 w-32 h-32 rounded-full border-2 border-white" />
          <div className="absolute -bottom-6 -right-6 w-48 h-48 rounded-full border-2 border-white" />
          <div className="absolute top-1/2 left-1/3 w-20 h-20 rounded-full border border-white" />
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-blue-200 text-sm mb-1">
              <GraduationCap size={15} />
              <span>
                {user?.name && <strong className="text-white">{user.name}</strong>}
                <span> · My Tests & Quizzes</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">My Exams</h1>
            <p className="text-blue-200 text-sm mt-1">
              Your official exams assigned by your teachers
            </p>
          </div>

          <div className="flex items-center gap-6 bg-white/15 backdrop-blur-sm px-6 py-4 rounded-2xl border border-white/20 flex-shrink-0">
            <div className="text-center">
              <div className="text-3xl font-black text-white">{attempted}</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Attempted</div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-black text-white">{totalTests - attempted}</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Remaining</div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-black text-white">{progressPct}%</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Progress</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        {totalTests > 0 && (
          <div className="relative mt-6 w-full bg-white/15 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 bg-white rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* ── Empty State ── */}
      {totalTests === 0 && (
        <div className={`rounded-2xl border p-16 text-center ${
          isDarkMode ? 'bg-white/[0.03] border-white/[0.07]' : 'bg-white border-gray-100'
        }`}>
          <div className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${
            isDarkMode ? 'bg-white/5' : 'bg-gray-50'
          }`}>
            <BookOpen size={28} className={isDarkMode ? 'text-gray-600' : 'text-gray-300'} />
          </div>
          <p className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No practice tests available yet</p>
          <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Tests will appear here when your teacher assigns them to a live class chapter.
          </p>
        </div>
      )}

      {/* ── Subject Filter Chips ── */}
      {allSubjects.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedSubject(null)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
              !selectedSubject
                ? 'bg-blue-600 text-white border-blue-600'
                : isDarkMode
                  ? 'bg-white/5 text-gray-400 border-white/10 hover:border-blue-500/50'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
            }`}
          >
            All Subjects
          </button>
          {allSubjects.map(s => (
            <button
              key={s}
              onClick={() => setSelectedSubject(s === selectedSubject ? null : s)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
                selectedSubject === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : isDarkMode
                    ? 'bg-white/5 text-gray-400 border-white/10 hover:border-blue-500/50'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* ── Subject Groups ── */}
      <div className="space-y-10">
        {filteredGroups.map(group => {
          const style = getSubjectStyle(group.subject);
          const Icon = style.icon;
          return (
            <div key={group.subject}>
              {/* Group header */}
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-8 h-8 rounded-xl ${style.bg} flex items-center justify-center flex-shrink-0 ${isDarkMode ? style.dark : style.color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1">
                  <h2 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {group.subject}
                  </h2>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>
                    {group.board} · {group.className}
                  </p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-semibold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  <span>{group.tests.length} test{group.tests.length !== 1 ? 's' : ''}</span>
                  <ChevronRight size={14} />
                </div>
                <div className={`flex-1 max-w-xs h-px ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`} />
              </div>

              {/* Test cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.tests.map(test => (
                  <TestCard
                    key={test.id}
                    test={test}
                    isDarkMode={isDarkMode}
                    onStart={handleStart}
                    onResult={handleResult}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
