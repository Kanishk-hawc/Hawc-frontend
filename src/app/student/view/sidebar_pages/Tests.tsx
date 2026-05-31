import React, { useState, useEffect, useCallback } from "react";
import { useHistory } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import api from "../../../auth/api";
import axios from "axios";
import {
  Lock, BookOpen, AlertTriangle, Loader2, CheckCircle2,
  ChevronLeft, ChevronRight, ArrowLeft, Award, Timer, Video
} from "lucide-react";
import toast from "react-hot-toast";

const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || "http://localhost:3002/api";

interface Portion {
  id: number;
  title: string;
  liveClassId?: string | null;
  subject?: { id: string; subjectName: string };
  board?: { name: string };
  class?: { className: string };
  liveClass?: { short_name: string; status: string; meeting_id: string };
  tests: {
    id: number;
    testOrder: number;
    test: {
      id: number;
      title: string;
      description?: string;
      _count?: { questions: number };
      externalAttempts?: { id: number; status: string; percentage?: number }[];
    };
  }[];
}

interface Option { id: number; text: string; image?: string }
interface Question {
  testQuestionId: number;
  questionBankId: number;
  question: string;
  image?: string;
  type: string;
  marks: number;
  options: Option[];
}

const Tests: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { isLoggedIn } = useAuth();
  const history = useHistory();
  const token = localStorage.getItem("access_token") || localStorage.getItem("token") || "";

  const [portions, setPortions] = useState<Portion[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscriptionExpired, setSubscriptionExpired] = useState(false);

  // Test-taking state
  const [activePortion, setActivePortion] = useState<Portion | null>(null);
  const [, setActiveTestId] = useState<number | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [taking, setTaking] = useState(false);
  const [liveClassDetails, setLiveClassDetails] = useState<Record<string, any>>({});

  const bgColor = isDarkMode ? "bg-transparent text-gray-100" : "bg-white";
  const cardColor = isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-gray-100 shadow-xl";

  const fetchPortions = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      const res = await axios.get(`${ITEST_API}/external-tests/for-student`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data?.data;
      if (data?.subscriptionExpired) {
        setSubscriptionExpired(true);
        setPortions([]);
      } else {
        setPortions(data?.portions || []);
        setSubscriptionExpired(false);

        // Fetch live class details for portions linked to live classes
        const portionsData: Portion[] = data?.portions || [];
        const liveClassIds = [...new Set(portionsData
          .filter((p: Portion) => p.liveClassId)
          .map((p: Portion) => p.liveClassId as string))];
        
        if (liveClassIds.length > 0) {
          const details: Record<string, any> = {};
          await Promise.allSettled(liveClassIds.map(async (lcId) => {
            try {
              const lcRes = await api.get(`/api/student/myclassdetails?live_class_id=${lcId}`);
              if (lcRes.data?.status) details[lcId] = lcRes.data.data;
            } catch { /* ignore */ }
          }));
          setLiveClassDetails(details);
        }
      }
    } catch {
      toast.error("Failed to load tests");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchPortions(); }, [fetchPortions]);

  const handleStartTest = async (portion: Portion, testId: number) => {
    try {
      setTaking(true);
      const startRes = await axios.post(`${ITEST_API}/external-tests/take/${testId}/start`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const aId = startRes.data?.data?.attemptId;
      setAttemptId(aId);
      const qRes = await axios.get(`${ITEST_API}/external-tests/take/${aId}/questions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuestions(qRes.data?.data?.questions || []);
      setActivePortion(portion);
      setActiveTestId(testId);
      setCurrentIdx(0);
      setAnswers({});
      setSubmitted(false);
      setResult(null);
    } catch {
      toast.error("Failed to start test");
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
      const payload = questions.map(q => ({
        questionId: q.questionBankId,
        optionIds: answers[q.questionBankId] ? [answers[q.questionBankId]] : [],
      }));
      const res = await axios.post(`${ITEST_API}/external-tests/take/${attemptId}/submit`, { answers: payload }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResult(res.data?.data);
      setSubmitted(true);
      toast.success("Test submitted!");
    } catch {
      toast.error("Failed to submit test");
    }
  };

  const currentQ = questions[currentIdx];

  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <div className="text-center">
          <div className="w-24 h-24 bg-blue-500/20 rounded-[32px] flex items-center justify-center mx-auto mb-6">
            <Lock size={48} className="text-blue-400" />
          </div>
          <p className="text-gray-400 max-w-sm mb-6">Please sign in to access tests.</p>
          <button onClick={() => history.push("/login")}
            className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl hover:bg-blue-500">
            Login Now
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <Loader2 size={40} className="text-blue-400 animate-spin" />
      </div>
    );
  }

  if (subscriptionExpired) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${bgColor}`}>
        <div className={`p-10 rounded-[32px] border ${cardColor} text-center max-w-md`}>
          <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
          <h2 className={`text-2xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>Subscription Required</h2>
          <p className="text-gray-400 text-sm">Renew your subscription to access live class tests and assessments.</p>
          <button onClick={() => history.push("/plan")}
            className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-500">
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
          <CheckCircle2 size={56} className="text-blue-400 mx-auto mb-4" />
          <h2 className={`text-3xl font-black mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>Completed!</h2>
          <p className="text-gray-400 mb-6 text-sm">{activePortion?.title}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className={`p-4 rounded-2xl ${isDarkMode ? "bg-white/5" : "bg-gray-50"}`}>
              <p className="text-2xl font-black text-emerald-500">{result.correctAnswers}</p>
              <p className="text-xs text-gray-500 mt-1">Correct</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? "bg-white/5" : "bg-gray-50"}`}>
              <p className="text-2xl font-black text-red-400">{result.wrongAnswers}</p>
              <p className="text-xs text-gray-500 mt-1">Wrong</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? "bg-white/5" : "bg-gray-50"}`}>
              <p className="text-2xl font-black text-blue-400">{result.percentage?.toFixed(1)}%</p>
              <p className="text-xs text-gray-500 mt-1">Score</p>
            </div>
          </div>
          <button onClick={() => { setActivePortion(null); setSubmitted(false); setResult(null); fetchPortions(); }}
            className="px-10 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500">
            Back to Tests
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz View ──
  if (activePortion && questions.length > 0) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-6 ${bgColor}`}>
        <div className="w-full max-w-3xl">
          <button onClick={() => setActivePortion(null)}
            className="flex items-center gap-2 mb-8 text-gray-400 hover:text-blue-400 font-bold text-xs uppercase tracking-widest">
            <ArrowLeft size={16} /><span>Back to Tests</span>
          </button>
          <div className={`rounded-[32px] border ${cardColor} p-8`}>
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/5">
              <div>
                <h2 className={`text-xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>{activePortion.title}</h2>
                <div className="flex gap-4 mt-2 text-xs font-bold text-gray-500">
                  <span className="flex items-center gap-1"><Timer size={12} className="text-blue-400" />ACTIVE</span>
                  <span className="flex items-center gap-1"><Award size={12} className="text-blue-400" />Q: {currentIdx + 1}/{questions.length}</span>
                </div>
              </div>
            </div>

            <h3 className={`text-xl font-bold mb-6 ${isDarkMode ? "text-white" : "text-gray-900"}`}>{currentQ?.question}</h3>
            {currentQ?.image && <img src={currentQ.image} alt="question" className="rounded-xl mb-6 max-h-48 object-contain" />}

            <div className="grid grid-cols-1 gap-3 mb-8">
              {currentQ?.options.map(opt => (
                <button key={opt.id} onClick={() => handleAnswer(currentQ.questionBankId, opt.id)}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-4 transition-all ${
                    answers[currentQ.questionBankId] === opt.id
                      ? "border-blue-500 bg-blue-500/10"
                      : isDarkMode ? "border-white/5 bg-white/5 hover:border-white/20" : "border-gray-200 bg-gray-50 hover:border-blue-200"
                  }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                    answers[currentQ.questionBankId] === opt.id ? "bg-blue-500 text-white" : isDarkMode ? "bg-white/5 text-gray-400" : "bg-gray-200 text-gray-500"
                  }`}>
                    {String.fromCharCode(65 + currentQ.options.indexOf(opt))}
                  </div>
                  <span className={answers[currentQ.questionBankId] === opt.id ? "text-blue-400" : isDarkMode ? "text-gray-300" : "text-gray-700"}>{opt.text}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-white/5">
              <button onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold ${currentIdx === 0 ? "opacity-20 cursor-not-allowed text-gray-400" : "text-gray-400 hover:text-blue-400"}`}>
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
                  Submit
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Portions List ──
  return (
    <div className={`min-h-screen flex flex-col ${bgColor} relative overflow-hidden`}>
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="flex-1 flex flex-col items-center p-6 relative">
        <div className="text-center mb-12">
          <h1 className={`text-5xl font-black mb-3 tracking-tighter ${isDarkMode ? "text-white" : "text-gray-900"}`}>
            My <span className="text-blue-400">Tests</span>
          </h1>
          <p className="text-gray-400 text-sm">Class tests linked to your live sessions — filtered by your board, class & subscription.</p>
        </div>

        {portions.length === 0 ? (
          <div className={`p-10 rounded-[32px] border ${cardColor} text-center max-w-md`}>
            <BookOpen size={48} className="text-gray-400 mx-auto mb-4" />
            <p className={`font-bold ${isDarkMode ? "text-white" : "text-gray-700"}`}>No tests available</p>
            <p className="text-gray-400 text-sm mt-2">Tests assigned to your class and board will appear here.</p>
          </div>
        ) : (
          <div className="w-full max-w-5xl space-y-6">
            {portions.map(portion => {
              const liveInfo = portion.liveClassId ? liveClassDetails[portion.liveClassId] : null;
              return (
                <div key={portion.id} className={`rounded-[32px] border ${cardColor} overflow-hidden`}>
                  {/* Portion header */}
                  <div className={`px-8 py-5 flex items-center gap-4 border-b ${isDarkMode ? "border-white/5" : "border-gray-100"}`}>
                    <div className="p-3 rounded-2xl bg-blue-500/10">
                      <BookOpen size={20} className="text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-black text-lg ${isDarkMode ? "text-white" : "text-gray-900"}`}>{portion.title}</h3>
                      <div className="flex flex-wrap gap-3 mt-1">
                        {portion.subject && <span className="text-xs text-blue-400 font-semibold">{portion.subject.subjectName}</span>}
                        {portion.board && <span className="text-xs text-purple-400 font-semibold">{portion.board.name}</span>}
                        {portion.class && <span className="text-xs text-emerald-400 font-semibold">{portion.class.className}</span>}
                      </div>
                    </div>
                    {/* Live class badge */}
                    {liveInfo && (
                      <div className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold ${
                        liveInfo.status === "live" || liveInfo.status === "LIVE"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-gray-500/20 text-gray-400"
                      }`}>
                        <Video size={12} />
                        <span>{liveInfo.short_name}</span>
                      </div>
                    )}
                  </div>

                  {/* Tests list */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {portion.tests.map(pt => {
                      const test = pt.test;
                      const attempt = test.externalAttempts?.[0];
                      return (
                        <div key={test.id} className={`p-4 rounded-2xl border flex items-center gap-4 ${isDarkMode ? "border-white/5 bg-white/[0.03]" : "border-gray-100 bg-gray-50"}`}>
                          <div className="flex-1">
                            <p className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-gray-900"}`}>{test.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{test._count?.questions ?? 0} questions</p>
                            {attempt && (
                              <p className="text-xs mt-1 text-emerald-500 font-semibold">
                                Last: {attempt.percentage?.toFixed(1) ?? 0}%
                              </p>
                            )}
                          </div>
                          <button
                            disabled={taking}
                            onClick={() => handleStartTest(portion, test.id)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-500 disabled:opacity-60 flex items-center gap-1 shrink-0">
                            {taking ? <Loader2 size={12} className="animate-spin" /> : null}
                            {attempt?.status === "SUBMITTED" ? "Retake" : "Start"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tests;
