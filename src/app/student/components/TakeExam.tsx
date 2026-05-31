import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { Timer, ArrowLeft, ArrowRight } from 'lucide-react';
import api from '../../auth/api';
import toast from 'react-hot-toast';

const ITEST_API = (import.meta as any).env?.VITE_ITEST_API_URL || 'http://localhost:8000/api/itest';

interface Option { id: number; text?: string; image_url?: string; }
interface Question {
  questionBankId: number; question: string; type: string; marks: number;
  options: Option[]; hints?: string; totalOption: number; image_url?: string;
}
interface Attempt {
  id: number; startedAt: string;
  exam: { duration: number; title: string; instructions?: string; totalMarks: number };
}

export default function TakeExam({ isDarkMode = false }: { isDarkMode?: boolean }) {
  const { testId } = useParams<{ testId: string }>();
  const history = useHistory();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Map<number, { optionIds?: number[]; textAnswer?: string }>>(new Map());
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const answersRef = useRef(answers);

  useEffect(() => { answersRef.current = answers; }, [answers]);

  useEffect(() => {
    const startTest = async () => {
      try {
        const r = await api.post(`${ITEST_API}/take-exam/${testId}/start`);
        if (!r.data.status) {
           toast.error(r.data.message || 'Failed to start test');
           history.goBack();
           return;
        }
        
        const data = r.data.data;
        if (data.status === 'SUBMITTED' || data.status === 'EVALUATED' || data.alreadySubmitted) {
          toast('You already submitted this test.');
          history.push(`/exam-result/${data.attemptId}`);
          return;
        }
        
        // Fetch questions for this attempt
        const qRes = await api.get(`${ITEST_API}/take-exam/${data.attemptId}/questions`);
        const qData = qRes.data.data;
        
        setAttempt({ 
            id: data.attemptId, 
            startedAt: new Date().toISOString(), 
            exam: { 
                duration: qData.exam.duration, 
                title: qData.exam.title, 
                instructions: qData.exam.description, 
                totalMarks: qData.exam.totalMarks 
            } 
        });
        setQuestions(qData.questions);
        setTimeLeft((qData.exam.duration || 0) * 60);
        setLoading(false);
      } catch (err) {
        toast.error('Failed to start test'); 
        history.goBack();
      }
    };
    
    startTest();
  }, [testId, history]);

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);
    
    const answerList = Array.from(answersRef.current.entries()).map(([questionId, ans]) => ({
      questionId, optionIds: ans.optionIds, textAnswer: ans.textAnswer,
    }));
    
    try {
      await api.post(`${ITEST_API}/take-exam/${attempt.id}/submit`, { answers: answerList });
      toast.success('Test submitted successfully!');
      history.push(`/exam-result/${attempt.id}`);
    } catch { 
      toast.error('Failed to submit'); 
      setSubmitting(false); 
    }
  }, [attempt, history, submitting]);

  const startedRef = useRef(false);
  useEffect(() => {
    if (loading || showInstructions || !attempt || attempt.exam.duration <= 0 || startedRef.current) return;
    startedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current!); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [showInstructions, loading, attempt, handleSubmit]);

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

  if (loading) return <div className={`flex justify-center min-h-screen items-center ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}><div className={`w-10 h-10 border-4 ${isDarkMode ? 'border-gray-800 border-t-blue-500' : 'border-blue-200 border-t-blue-600'} rounded-full animate-spin`} /></div>;

  if (showInstructions && attempt) return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}>
      <div className={`${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} rounded-2xl shadow-xl p-8 max-w-2xl w-full text-center border`}>
        <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{attempt.exam.title}</h1>
        <div className="flex justify-center gap-8 my-8 text-sm">
          <div className="text-center"><div className={`text-3xl font-bold mb-1 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>{questions.length}</div><div className={`${isDarkMode ? 'text-gray-500' : 'text-gray-500'} font-medium`}>Questions</div></div>
          <div className="text-center"><div className={`text-3xl font-bold mb-1 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>{attempt.exam.duration > 0 ? attempt.exam.duration : '∞'}</div><div className={`${isDarkMode ? 'text-gray-500' : 'text-gray-500'} font-medium`}>Minutes</div></div>
          <div className="text-center"><div className={`text-3xl font-bold mb-1 ${isDarkMode ? 'text-orange-400' : 'text-orange-600'}`}>{attempt.exam.totalMarks}</div><div className={`${isDarkMode ? 'text-gray-500' : 'text-gray-500'} font-medium`}>Marks</div></div>
        </div>
        {attempt.exam.instructions && (
          <div className={`${isDarkMode ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50/50 border-blue-100'} border rounded-xl p-6 text-left mb-8`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-800'}`}>
               📝 Instructions
            </h3>
            <pre className={`text-sm whitespace-pre-wrap font-sans leading-relaxed ${isDarkMode ? 'text-blue-300/80' : 'text-blue-700/80'}`}>{attempt.exam.instructions}</pre>
          </div>
        )}
        <button className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:-translate-y-0.5 ${
            isDarkMode ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
        }`} onClick={() => setShowInstructions(false)}>
          Start Practice Test
        </button>
      </div>
    </div>
  );

  const progressPct = questions.length > 0 ? (answers.size / questions.length) * 100 : 0;


  return (
    <div className={`min-h-screen font-sans pb-24 transition-colors duration-300 ${isDarkMode ? 'bg-transparent' : 'bg-white'}`}>
      <div className={`${isDarkMode ? 'bg-black/50 border-white/5' : 'bg-white border-gray-100'} border-b px-6 py-4 flex flex-col md:flex-row items-center justify-between sticky top-0 z-20 backdrop-blur-md shadow-sm gap-4 md:gap-0`}>
        <div className="flex-1 w-full md:w-auto flex items-center gap-4">
            <button onClick={() => history.goBack()} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className={`text-lg font-bold leading-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{attempt?.exam.title}</h1>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Practice Session</p>
            </div>
        </div>
        
        <div className="flex-1 hidden md:flex items-center justify-center w-full max-w-md gap-4">
          <div className="flex-1">
            <div className={`text-xs text-center mb-1.5 font-medium ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{Math.round(progressPct)}% Answered</div>
            <div className={`w-full rounded-full h-2 ${isDarkMode ? 'bg-gray-800' : 'bg-blue-100'}`}>
              <div className="h-2 rounded-full transition-all duration-500 bg-blue-600" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        </div>
        
        <div className="flex-1 flex justify-end w-full md:w-auto">
          {timeLeft > 0 && (
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${timeLeft <= 300 ? 'bg-red-500/10 text-red-500 animate-pulse' : (isDarkMode ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600')}`}>
                <Timer size={20} />
              </div>
              <div className="text-right">
                <div className={`text-lg font-bold leading-tight ${timeLeft <= 300 ? 'text-red-500' : (isDarkMode ? 'text-gray-200' : 'text-gray-800')}`}>{fmtTime(timeLeft)}</div>
                <div className="text-[10px] text-gray-500 uppercase tracking-wider">Time left</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          <div className="lg:col-span-3">
            {q && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-6">
                   <h2 className={`font-bold tracking-wide text-sm uppercase flex items-center gap-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                       <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                       Question {current + 1} of {questions.length}
                   </h2>
                   <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${isDarkMode ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-blue-600 bg-blue-50 border-blue-100'}`}>{q.marks} Marks</span>
                </div>
                
                {q.image_url && (
                    <img src={q.image_url} alt="Question Context" className={`mb-6 rounded-xl max-h-64 object-contain border shadow-sm ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`} />
                )}

                <div className={`text-xl md:text-2xl font-semibold mb-10 leading-relaxed ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  {q.question}
                </div>

                <div className="space-y-4">
                  {q.type === 'FILL_BLANK' ? (
                    <div className="mt-6">
                      <input 
                        type="text" 
                        className={`w-full bg-transparent border-b-2 py-4 px-2 text-xl md:text-2xl outline-none transition-colors ${
                          isDarkMode 
                            ? 'border-gray-600 focus:border-blue-500 text-white placeholder-gray-600' 
                            : 'border-gray-300 focus:border-blue-600 text-gray-900 placeholder-gray-400'
                        }`}
                        placeholder="Type your answer here..."
                        value={answered?.textAnswer || ''}
                        onChange={(e) => setAnswers(m => new Map(m).set(q.questionBankId, { textAnswer: e.target.value }))}
                      />
                    </div>
                  ) : q.options.map((opt) => {
                    const isSelected = answered?.optionIds?.includes(opt.id);
                    return (
                      <button key={opt.id} onClick={() => selectOption(opt.id)}
                        className={`w-full flex items-center p-5 rounded-2xl border-2 text-left transition-all duration-300 group ${
                          isSelected 
                            ? 'border-blue-500 bg-blue-500/5 shadow-[0_8px_30px_rgba(59,130,246,0.12)] -translate-y-1' 
                            : (isDarkMode ? 'border-white/5 bg-white/5 hover:border-blue-500/50 hover:shadow-md hover:-translate-y-0.5' : 'border-gray-100 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5')
                        }`}>
                        
                        <div className="flex-1">
                            {opt.image_url && (
                                <img src={opt.image_url} alt="Option" className="mb-4 rounded-lg max-h-40 object-contain" />
                            )}
                            <div className={`font-medium text-lg transition-colors ${isSelected ? (isDarkMode ? 'text-blue-400' : 'text-blue-900') : (isDarkMode ? 'text-gray-400 group-hover:text-gray-200' : 'text-gray-700 group-hover:text-gray-900')}`}>{opt.text}</div>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ml-6 transition-all duration-300 ${isSelected ? 'border-blue-600 bg-blue-600' : (isDarkMode ? 'border-gray-700 group-hover:border-blue-500/50' : 'border-gray-300 group-hover:border-blue-400')}`}>
                          {isSelected && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className={`lg:col-span-1 border-l pl-8 hidden lg:block ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
            <div className="sticky top-28">
              <h3 className={`text-sm font-bold mb-6 tracking-wide uppercase flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-800'}`}>
                  <span className={`w-4 h-4 rounded flex items-center justify-center ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? 'bg-gray-600' : 'bg-gray-400'}`}></div>
                  </span>
                  Navigator
              </h3>
              <div className="grid grid-cols-4 gap-2 mb-8">
                {questions.map((qs, i) => {
                  const isAns = answers.has(qs.questionBankId);
                  const isFlag = flagged.has(i);
                  const lockedNow = false; // No locking in practice
                  return (
                    <button key={i} onClick={() => !lockedNow && setCurrent(i)} disabled={lockedNow}
                      className={`w-full aspect-square rounded-xl text-sm font-bold transition-all flex items-center justify-center ${
                        lockedNow ? (isDarkMode ? 'bg-white/5 text-gray-700 cursor-not-allowed opacity-50' : 'bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100') :
                        i === current ? (isDarkMode ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 scale-110 ring-2 ring-offset-2 ring-blue-600 ring-offset-[#0a0a0b] z-10' : 'bg-gray-900 text-white shadow-lg shadow-gray-900/20 scale-110 ring-2 ring-offset-2 ring-gray-900 z-10') :
                        isFlag ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20 border-transparent' :
                        isAns ? 'bg-green-500 text-white shadow-md shadow-green-500/20 border-transparent' :
                        (isDarkMode ? 'bg-white/5 text-gray-500 border border-white/5 hover:border-blue-500/50 hover:text-blue-400' : 'bg-white text-gray-500 border-2 border-gray-100 hover:border-blue-300 hover:text-blue-600')
                      }`}>
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className={`space-y-3.5 text-xs font-semibold ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                <div className="flex items-center gap-3"><div className={`w-3 h-3 rounded-full ${isDarkMode ? 'bg-blue-600 ring-blue-600/20' : 'bg-gray-900 ring-gray-900/20'} ring-2`} /> Current</div>
                <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-green-500 ring-2 ring-green-500/20" /> Answered</div>
                <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-orange-500 ring-2 ring-orange-500/20" /> Review</div>
                <div className="flex items-center gap-3"><div className={`w-3 h-3 rounded-full ${isDarkMode ? 'bg-white/5 border border-white/10' : 'bg-white border-2 border-gray-200'}`} /> Unanswered</div>
              </div>

              <div className={`mt-8 pt-8 border-t flex items-center justify-center ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
                 <button onClick={() => setFlagged(f => { const n = new Set(f); n.has(current) ? n.delete(current) : n.add(current); return n; })} 
                   className={`w-full py-3 rounded-xl border-2 transition-all font-bold text-sm ${flagged.has(current) ? (isDarkMode ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 shadow-sm' : 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm') : (isDarkMode ? 'bg-white/5 border-white/5 text-gray-500 hover:border-orange-500/30 hover:text-orange-400 hover:bg-orange-500/10' : 'bg-white border-gray-200 text-gray-500 hover:border-orange-200 hover:text-orange-500 hover:bg-orange-50/50')}`}>
                   {flagged.has(current) ? 'Remove Flag' : 'Flag for Review'}
                 </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`fixed bottom-0 left-0 right-0 border-t py-5 px-6 z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] backdrop-blur-xl ${isDarkMode ? 'bg-black/60 border-white/5' : 'bg-white/80 border-gray-200/60'}`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setCurrent(c => c - 1)} disabled={current === 0}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${
                current === 0 ? (isDarkMode ? 'bg-white/5 text-gray-700 cursor-not-allowed opacity-50 hidden md:flex' : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-50 hidden md:flex') : (isDarkMode ? 'bg-white/10 text-gray-300 hover:bg-white/20 active:scale-95' : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95')
              }`}>
              <ArrowLeft size={18} /> Previous
            </button>
            
            {current < questions.length - 1 && (
              <button onClick={() => setCurrent(c => c + 1)} className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold active:scale-95 transition-all ${isDarkMode ? 'bg-blue-600/10 text-blue-400 hover:bg-blue-600/20' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                Next <ArrowRight size={18} />
              </button>
            )}
          </div>

          <button onClick={() => { if (confirm('Are you sure you want to completely finish and submit your test?')) handleSubmit(); }} disabled={submitting}
            className={`flex items-center gap-2 px-10 py-3.5 rounded-xl font-bold transition-all shadow-xl disabled:opacity-50 hover:-translate-y-1 active:translate-y-0 ${
                isDarkMode ? 'bg-white text-black hover:bg-gray-100 shadow-white/5' : 'bg-gray-900 text-white hover:bg-black shadow-gray-900/20'
            }`}>
            {submitting ? 'Submitting...' : 'Finish Test'}
          </button>
        </div>
      </div>
    </div>
  );
}
