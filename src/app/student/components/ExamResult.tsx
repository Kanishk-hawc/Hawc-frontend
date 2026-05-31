import { useEffect, useState } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import api from '../../auth/api';
import { CheckCircle, XCircle, Minus, Trophy, ArrowLeft, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || 'http://localhost:8000/api/itest';

interface Attempt {
  id: number; score: number; totalMark: number; obtainedMark: number; percentage: number;
  totalQuestion: number; totalAnswer: number; status: string;
  exam: { id: number; title: string; passMarks: number; subject?: { name: string }, questions: { questionId: number, question: { type: string, text: string; explanation?: string; options: {id: number, text: string, isCorrect: boolean}[] } }[] };
  answers: { 
      id: number; questionId: number; isCorrect: boolean | null; marksGained: number; option?: { text: string }; textAnswer?: string;
  }[];
}

export default function ExamResult({ isDarkMode = false }: { isDarkMode?: boolean }) {
  const { attemptId } = useParams<{ attemptId: string }>();
  const history = useHistory();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`${ITEST_API}/take-exam/${attemptId}/result`)
       .then(r => { setAttempt(r.data.data); setLoading(false); })
       .catch(() => { toast.error('Failed to load results'); setLoading(false); });
  }, [attemptId]);

  if (loading) return <div className={`flex justify-center min-h-screen items-center ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}><div className={`w-10 h-10 border-4 ${isDarkMode ? 'border-gray-800 border-t-blue-500' : 'border-blue-200 border-t-blue-600'} rounded-full animate-spin`} /></div>;
  if (!attempt) return <div className={`text-center py-16 ${isDarkMode ? 'bg-transparent text-gray-500' : 'bg-white text-gray-400'} min-h-screen`}>Result not found</div>;

  const passed = (attempt.percentage || 0) >= (attempt.exam.passMarks || 40);
  const pct = Math.round(attempt.percentage || 0);
  const correct = attempt.answers ? attempt.answers.filter(a => a.isCorrect).length : 0;
  const wrong = attempt.answers ? attempt.answers.filter(a => a.isCorrect === false).length : 0;
  const skipped = (attempt.totalQuestion || 0) - (attempt.totalAnswer || 0);

  return (
    <div className={`min-h-screen py-12 px-4 font-sans transition-colors duration-300 ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}>
      <div className="max-w-3xl mx-auto">
        <button className={`flex items-center gap-2 font-medium mb-8 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`} onClick={() => history.goBack()}>
            <ArrowLeft size={18} /> Back
        </button>

        {/* Result card */}
        <div className={`rounded-3xl p-10 text-center mb-8 shadow-xl ${passed ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-orange-400 to-red-500'}`}>
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 bg-white/20 backdrop-blur-md shadow-inner">
            <Trophy size={42} className="text-white drop-shadow-md" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">{passed ? '🎉 Passed!' : '📝 Needs Improvement'}</h2>
          <p className="text-white/80 font-medium text-lg mb-6">{attempt.exam.title}</p>
          <div className="inline-block bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="text-6xl md:text-7xl font-black text-white drop-shadow-md">{pct}%</div>
              <p className="text-white/80 mt-2 font-medium tracking-wide uppercase text-sm">{attempt.obtainedMark ?? 0} / {attempt.totalMark ?? 0} marks</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} rounded-2xl shadow-sm border p-6 text-center hover:-translate-y-1 transition-transform`}>
            <div className="flex items-center justify-center text-green-500 mb-2"><CheckCircle size={28} /></div>
            <div className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{correct}</div>
            <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} uppercase tracking-wider mt-1`}>Correct</div>
          </div>
          <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} rounded-2xl shadow-sm border p-6 text-center hover:-translate-y-1 transition-transform`}>
            <div className="flex items-center justify-center text-red-500 mb-2"><XCircle size={28} /></div>
            <div className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{wrong}</div>
            <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} uppercase tracking-wider mt-1`}>Wrong</div>
          </div>
          <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} rounded-2xl shadow-sm border p-6 text-center hover:-translate-y-1 transition-transform`}>
            <div className="flex items-center justify-center text-gray-400 mb-2"><Minus size={28} /></div>
            <div className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{skipped}</div>
            <div className={`text-xs font-bold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} uppercase tracking-wider mt-1`}>Skipped</div>
          </div>
        </div>

        {/* Answer Key */}
        <h3 className={`text-xl font-bold mb-6 flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            📋 Detailed Analysis
        </h3>
        <div className="space-y-6">
            {attempt.exam.questions.map((examQ, i) => {
                const ans = attempt.answers.find(a => a.questionId === examQ.questionId);
                const isCorrect = ans?.isCorrect;
                const isFillBlank = examQ.question.type === 'FILL_BLANK';
                return (
                  <div key={examQ.questionId} className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} rounded-2xl p-6 border shadow-sm`}>
                      <div className="flex items-start gap-4 mb-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              isCorrect ? (isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600') : 
                              isCorrect === false ? (isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600') : 
                              (isDarkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500')
                          }`}>
                              {isCorrect ? <CheckCircle size={18}/> : isCorrect === false ? <XCircle size={18}/> : <Minus size={18}/>}
                          </div>
                          <div className="flex-1">
                              <h4 className={`font-semibold text-lg ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>{i + 1}. {examQ.question.text}</h4>
                              
                              <div className="mt-4 grid gap-2">
                                  {isFillBlank ? (
                                    <div className="flex flex-col gap-2">
                                        <div className={`p-3 rounded-xl border flex items-center justify-between ${isDarkMode ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-green-50/50 border-green-200 text-green-800'}`}>
                                            <span>Correct Answer: {examQ.question.options.find(o => o.isCorrect)?.text}</span>
                                        </div>
                                        {ans?.textAnswer && !isCorrect && (
                                            <div className={`p-3 rounded-xl border flex items-center justify-between ${isDarkMode ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50/50 border-red-200 text-red-800'}`}>
                                                <span>Your Answer: {ans.textAnswer}</span>
                                            </div>
                                        )}
                                    </div>
                                  ) : (
                                      examQ.question.options.map((opt) => (
                                          <div key={opt.id} className={`p-3 rounded-xl border flex items-center justify-between ${
                                              opt.isCorrect ? (isDarkMode ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-green-50/50 border-green-200 text-green-800') :
                                              (ans?.option?.text === opt.text && !isCorrect) ? (isDarkMode ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-red-50/50 border-red-200 text-red-800') :
                                              (isDarkMode ? 'border-white/5 text-gray-500' : 'border-gray-100 text-gray-500')
                                          }`}>
                                              <span>{opt.text}</span>
                                              {opt.isCorrect && <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-green-400 bg-green-500/20' : 'text-green-600 bg-green-100'} px-2 py-1 rounded`}>Correct Answer</span>}
                                              {(ans?.option?.text === opt.text && !isCorrect) && <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-red-400 bg-red-500/20' : 'text-red-600 bg-red-100'} px-2 py-1 rounded`}>Your Answer</span>}
                                          </div>
                                      ))
                                  )}
                                  {!ans && <div className={`text-sm font-medium italic mt-2 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}>You skipped this question</div>}
                              </div>
                              
                              {examQ.question.explanation && (
                                  <div className={`mt-6 rounded-xl p-4 border ${isDarkMode ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' : 'bg-blue-50 border-blue-100 text-blue-900/80'}`}>
                                      <h5 className={`text-xs font-bold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-800'}`}>Explanation</h5>
                                      <p className="text-sm">{examQ.question.explanation}</p>
                                  </div>
                              )}
                          </div>
                      </div>
                  </div>
                );
            })}
        </div>

        <div className="mt-12 flex justify-center">
            <button className={`flex items-center gap-2 px-8 py-3 font-bold rounded-xl transition-all shadow-lg hover:-translate-y-0.5 ${
                isDarkMode ? 'bg-white text-black hover:bg-gray-100 shadow-white/5' : 'bg-gray-900 text-white hover:bg-black shadow-gray-900/20'
            }`} onClick={() => history.push(`/take-exam/${attempt.exam.id}`)}>
                <RotateCcw size={18} /> Retake Test
            </button>
        </div>
      </div>
    </div>
  );
}
