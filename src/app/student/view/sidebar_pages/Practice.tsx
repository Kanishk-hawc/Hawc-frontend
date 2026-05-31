import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../auth/AuthContext';
import api from '../../../auth/api';
import {
  Lock, ChevronLeft, ChevronRight, Timer, Award,
  ArrowLeft, BookOpen, AlertTriangle, Loader2, CheckCircle2
} from 'lucide-react';
import toast from 'react-hot-toast';

const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || 'http://localhost:8000/api/itest';

interface Option { id: number; text: string; image?: string }
interface Question {
  testQuestionId: number;
  questionBankId: number;
  question: string;
  image?: string;
  type: string;
  marks: number;
  options: Option[];
  timePerQuestion?: number;
}
interface Subject { id: string; subjectName: string; thumbnailUrl?: string }
interface Test {
  id: number;
  title: string;
  description?: string;
  subject?: Subject;
  _count?: { questions: number };
  attempts?: { id: number; status: string; score: number | null; percentage: number | null }[];
}

const PracticeQuestion: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const userData = localStorage.getItem('user');
  const token = userData ? JSON.parse(userData).token : (localStorage.getItem('access_token') || localStorage.getItem('token') || '');

  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);

  const [activeTest, setActiveTest] = useState<Test | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [taking, setTaking] = useState(false);

  const bgColor = isDarkMode ? 'bg-transparent text-gray-100' : 'bg-white';
  const cardColor = isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100 shadow-xl';

  const fetchTests = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      const res = await api.get(`${ITEST_API}/tests/for-student`);
      const data = res.data?.data;
      if (data?.subscriptionExpired) {
        setSubscriptionExpired(true);
        setTests([]);
      } else {
        setTests(data?.tests || []);
        setSubscriptionExpired(false);
      }
    } catch {
      toast.error('Failed to load practice tests');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchTests(); }, [fetchTests]);

  const handleStartTest = async (test: Test) => {
    try {
      setTaking(true);
      const startRes = await api.post(`${ITEST_API}/tests/take/${test.id}/start`, {});
      const aId = startRes.data?.data?.attemptId;
      setAttemptId(aId);
      const qRes = await api.get(`${ITEST_API}/tests/take/${aId}/questions`);
      setQuestions(qRes.data?.data?.questions || []);
      setActiveTest(test);
      setCurrentIdx(0);
      setAnswers({});
      setSubmitted(false);
      setResult(null);
    } catch {
      toast.error('Failed to start test');
    } finally {
      setTaking(false);
    }
  };

  const handleAnswer = (qId: number, optId: number) => {
    setAnswers(prev => ({ ...prev, [qId]: optId }));
  };

  const handleSubmit = async () => {
    if (!attemptId) return;
    try {
      const answerList = Object.entries(answers).map(([qId, oId]) => ({
        questionId: parseInt(qId),
        optionId: oId,
      }));
      const res = await api.post(`${ITEST_API}/tests/take/${attemptId}/submit`, { answers: answerList });
      setResult(res.data?.data);
      setSubmitted(true);
      toast.success('Test submitted!');
    } catch {
      toast.error('Failed to submit test');
    }
  };

  const currentQ = questions[currentIdx];

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <div className="text-center">
          <div className="w-24 h-24 bg-emerald-500/20 rounded-[32px] flex items-center justify-center mx-auto mb-6">
            <Lock size={48} className="text-emerald-500" />
          </div>
          <p className="text-gray-400 max-w-sm mb-6">Please sign in to access practice tests.</p>
          <button onClick={() => window.location.href = '/login'}
            className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl shadow-emerald-500/30 hover:bg-emerald-400">
            Login Now
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <Loader2 size={40} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (subscriptionExpired) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <div className={`p-10 rounded-[32px] border ${cardColor} text-center max-w-md`}>
          <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
          <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Subscription Required</h2>
          <p className="text-gray-400 text-sm">Your subscription has expired or you don't have an active plan. Please renew to access practice tests.</p>
          <button onClick={() => window.location.href = '/plan'}
            className="mt-6 px-8 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-400">
            View Plans
          </button>
        </div>
      </div>
    );
  }

  // ── Result View ──
  if (submitted && result) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 ${bgColor}`}>
        <div className={`w-full max-w-xl rounded-[32px] border ${cardColor} p-8 text-center`}>
          <CheckCircle2 size={56} className="text-emerald-500 mx-auto mb-4" />
          <h2 className={`text-3xl font-black mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Test Complete</h2>
          <p className="text-gray-400 mb-6 text-sm">{activeTest?.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className="text-2xl font-black text-emerald-500">{result.correctAnswers}</p>
              <p className="text-xs text-gray-500 mt-1">Correct</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className="text-2xl font-black text-red-400">{result.wrongAnswers}</p>
              <p className="text-xs text-gray-500 mt-1">Wrong</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-gray-50'}`}>
              <p className="text-2xl font-black text-blue-400">{result.percentage?.toFixed(1)}%</p>
              <p className="text-xs text-gray-500 mt-1">Score</p>
            </div>
          </div>
          <button onClick={() => { setActiveTest(null); setSubmitted(false); setResult(null); fetchTests(); }}
            className="px-10 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-400">
            Back to Tests
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz View ──
  if (activeTest && questions.length > 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 ${bgColor}`}>
        <div className="w-full max-w-3xl">
          <button onClick={() => setActiveTest(null)} className="flex items-center gap-2 mb-8 text-gray-400 hover:text-emerald-500 font-bold text-xs uppercase tracking-widest">
            <ArrowLeft size={16} /><span>Return to Tests</span>
          </button>
          <div className={`rounded-[32px] border ${cardColor} p-8`}>
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/5">
              <div>
                <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{activeTest.title}</h2>
                <div className="flex gap-4 mt-2 text-xs font-bold text-gray-500">
                  <span className="flex items-center gap-1"><Timer size={12} className="text-emerald-500" />SESSION ACTIVE</span>
                  <span className="flex items-center gap-1"><Award size={12} className="text-blue-400" />Q: {currentIdx + 1}/{questions.length}</span>
                </div>
              </div>
            </div>

            <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{currentQ?.question}</h3>
            {currentQ?.image && <img src={currentQ.image} alt="question" className="rounded-xl mb-6 max-h-48 object-contain" />}

            <div className="grid grid-cols-1 gap-3 mb-8">
              {currentQ?.options.map(opt => (
                <button key={opt.id} onClick={() => handleAnswer(currentQ.questionBankId, opt.id)}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-4 transition-all ${answers[currentQ.questionBankId] === opt.id
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : isDarkMode ? 'border-white/5 bg-white/5 hover:border-white/20' : 'border-gray-200 bg-gray-50 hover:border-emerald-200'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${answers[currentQ.questionBankId] === opt.id ? 'bg-emerald-500 text-white' : isDarkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-200 text-gray-500'}`}>
                    {String.fromCharCode(65 + currentQ.options.indexOf(opt))}
                  </div>
                  <span className={answers[currentQ.questionBankId] === opt.id ? 'text-emerald-400' : isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{opt.text}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-white/5">
              <button onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold ${currentIdx === 0 ? 'opacity-20 cursor-not-allowed text-gray-400' : 'text-gray-400 hover:text-emerald-500'}`}>
                <ChevronLeft size={20} /><span>Back</span>
              </button>
              {currentIdx < questions.length - 1 ? (
                <button onClick={() => setCurrentIdx(i => i + 1)}
                  className="px-10 py-3 rounded-xl font-black bg-blue-600 text-white hover:bg-blue-500 flex items-center gap-2">
                  Next <ChevronRight size={18} />
                </button>
              ) : (
                <button onClick={handleSubmit}
                  className="px-10 py-3 rounded-xl font-black bg-emerald-500 text-white hover:bg-emerald-400">
                  Submit Test
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Test Selection Grid ──
  return (
    <div className={`min-h-screen flex flex-col ${bgColor} relative overflow-hidden`}>
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="flex-1 flex flex-col items-center p-6 relative">
        <div className="text-center mb-12">
          <h1 className={`text-5xl font-black mb-3 tracking-tighter ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Practice <span className="text-emerald-500">Tests</span>
          </h1>
          <p className="text-gray-400 text-sm">Select a test to begin your practice session.</p>
        </div>

        {tests.length === 0 ? (
          <div className={`p-10 rounded-[32px] border ${cardColor} text-center max-w-md`}>
            <BookOpen size={48} className="text-gray-400 mx-auto mb-4" />
            <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>No tests available</p>
            <p className="text-gray-400 text-sm mt-2">Tests matching your board and class will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
            {tests.map(test => {
              const attempt = test.attempts?.[0];
              return (
                <div key={test.id} className={`p-6 rounded-[32px] border ${cardColor} flex flex-col gap-4`}>
                  <div className="flex items-start gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-500">
                      <BookOpen size={22} />
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-lg font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{test.title}</h3>
                      {test.subject && <p className="text-xs text-emerald-500 font-semibold mt-1">{test.subject.subjectName}</p>}
                      <p className="text-xs text-gray-500 mt-1">{test._count?.questions ?? 0} questions</p>
                    </div>
                  </div>
                  {attempt && (
                    <div className={`text-xs px-3 py-2 rounded-xl ${isDarkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-600'}`}>
                      Last score: <span className="font-bold text-emerald-500">{attempt.percentage?.toFixed(1)}%</span>
                    </div>
                  )}
                  <button disabled={taking} onClick={() => handleStartTest(test)}
                    className="mt-auto w-full py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-400 disabled:opacity-60 flex items-center justify-center gap-2">
                    {taking ? <Loader2 size={16} className="animate-spin" /> : null}
                    {attempt?.status === 'SUBMITTED' ? 'Retake' : 'Start Test'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticeQuestion;