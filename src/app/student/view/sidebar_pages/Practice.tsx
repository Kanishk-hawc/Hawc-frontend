import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../auth/AuthContext';
import { Lock, ChevronLeft, ChevronRight, CheckCircle2, XCircle, RotateCcw, Timer, Award, FlaskConical, Atom, Binary, Dna, ArrowLeft, Terminal, Globe } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface PracticeSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  questions: Question[];
}

const PracticeQuestion: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [selectedSection, setSelectedSection] = useState<PracticeSection | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const bgColor = isDarkMode ? "bg-transparent text-gray-100" : "bg-white";
  const cardColor = isDarkMode ? "bg-white/5 border-white/10" : "bg-white border-gray-100 shadow-xl";

  const allSections: PracticeSection[] = [
    {
      id: 'chem',
      title: 'Chemistry',
      icon: <FlaskConical size={24} />,
      description: 'Master chemical bonds, redox reactions, and molecular structures.',
      questions: [
        {
          id: 1,
          question: "According to Le Chatelier's Principle, how does an increase in pressure affect a gaseous equilibrium with more moles on the reactant side?",
          options: ["Equilibrium shifts to reactants", "Equilibrium shifts to products", "No change", "K increases"],
          correctAnswer: 1,
          explanation: "Increasing pressure shifts equilibrium toward fewer gas moles. Here, it shifts to products."
        },
        {
          id: 2,
          question: "What occurs during oxidation?",
          options: ["Gain of electrons", "Loss of electrons", "Gain of protons", "No heat change"],
          correctAnswer: 1,
          explanation: "Oxidation is defined as the loss of one or more electrons by an atom or ion."
        }
      ]
    },
    {
      id: 'phys',
      title: 'Physics',
      icon: <Atom size={24} />,
      description: 'Explore quantum mechanics, motion, and universal forces.',
      questions: [
        {
          id: 1,
          question: "What does the Heisenberg Uncertainty Principle state?",
          options: ["Exact position is known", "Impossible to know both position and momentum exactly", "Electrons are in fixed orbits", "Energy is continuous"],
          correctAnswer: 1,
          explanation: "Fundamental limit on knowing position and momentum simultaneously with perfect accuracy."
        }
      ]
    },
    {
      id: 'math',
      title: 'Mathematics',
      icon: <Binary size={24} />,
      description: 'Advanced calculus, algebra, and geometrical theorems.',
      questions: [
        {
          id: 1,
          question: "What is the derivative of sin(x)?",
          options: ["cos(x)", "-cos(x)", "tan(x)", "sin(x)"],
          correctAnswer: 0,
          explanation: "In calculus, the rate of change of the sine function is the cosine function."
        }
      ]
    },
    {
      id: 'bio',
      title: 'Biology',
      icon: <Dna size={24} />,
      description: 'Human anatomy, genetics, and evolutionary biological systems.',
      questions: [
        {
          id: 1,
          question: "Which organelle is known as the powerhouse of the cell?",
          options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi Apparatus"],
          correctAnswer: 2,
          explanation: "Mitochondria are responsible for ATP production through cellular respiration."
        }
      ]
    },
    {
      id: 'cs',
      title: 'Computer Science',
      icon: <Terminal size={24} />,
      description: 'Algorithms, data structures, and fundamental logic.',
      questions: [
        {
          id: 1,
          question: "What is the time complexity of binary search?",
          options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
          correctAnswer: 1,
          explanation: "Binary search divides the search space in half each step, leading to logarithmic complexity."
        }
      ]
    },
    {
      id: 'gk',
      title: 'General Knowledge',
      icon: <Globe size={24} />,
      description: 'World history, geography, and current global affairs.',
      questions: [
        {
          id: 1,
          question: "Which is the largest continent by land area?",
          options: ["Africa", "Asia", "Europe", "North America"],
          correctAnswer: 1,
          explanation: "Asia is the largest continent, covering about 30% of Earth's total land area."
        }
      ]
    }
  ];

  const currentQuestions = selectedSection?.questions || [];
  const currentQuestion = currentQuestions[currentQuestionIndex];

  const handleOptionSelect = (index: number) => {
    if (showExplanation) return; 
    setSelectedOption(index);
    setIsCorrect(null);
  };

  const checkAnswer = () => {
    if (selectedOption === null) return;
    const correct = selectedOption === currentQuestion.correctAnswer;
    setIsCorrect(correct);
    setShowExplanation(true);
  };

  const resetQuestion = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    setIsCorrect(null);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      resetQuestion();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      resetQuestion();
    }
  };

  const enterSection = (section: PracticeSection) => {
    setSelectedSection(section);
    setCurrentQuestionIndex(0);
    resetQuestion();
  };

  const leaveSection = () => {
    setSelectedSection(null);
  };

  return (
    <div className={`min-h-screen md:mb-0 relative overflow-hidden flex flex-col ${bgColor} font-sans selection:bg-emerald-500/30`}>
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col items-center justify-center p-6 relative ${!user ? 'blur-[8px] pointer-events-none grayscale-[0.5]' : ''}`}>
        
        {/* Header Section */}
        {!selectedSection && (
          <div className="text-center mb-12">
             <h1 className={`text-5xl font-black mb-3 tracking-tighter ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Study <span className="text-emerald-500">Modules</span></h1>
             <p className="text-gray-400 text-sm font-medium">Select a module to begin your practice simulation.</p>
          </div>
        )}

        {/* Section Selection Grid */}
        {!selectedSection ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
             {allSections.map((section) => (
               <button 
                key={section.id}
                onClick={() => enterSection(section)}
                className={`p-8 rounded-[40px] border text-left group ${cardColor} hover:border-emerald-500/30`}
               >
                  <div className="flex items-start gap-6">
                     <div className="p-5 rounded-3xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/20">
                        {section.icon}
                     </div>
                     <div>
                        <h3 className={`text-2xl font-black mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{section.title}</h3>
                        <p className="text-sm text-gray-500 font-medium leading-relaxed mb-6">{section.description}</p>
                        <div className="flex items-center gap-2 text-emerald-500 text-xs font-black uppercase tracking-widest">
                           <span>Initialize</span>
                           <ArrowLeft size={16} className="rotate-180" />
                        </div>
                     </div>
                  </div>
               </button>
             ))}
          </div>
        ) : (
          /* Quiz Practice View */
          <div className="w-full max-w-3xl">
             <button 
              onClick={leaveSection}
              className="flex items-center gap-2 mb-8 text-gray-400 hover:text-emerald-500 font-black uppercase tracking-widest text-[10px]"
             >
                <ArrowLeft size={16} />
                <span>Return to Modules</span>
             </button>

             <div className={`rounded-[32px] border ${cardColor} p-8 hover:border-emerald-500/20 group`}>
                <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
                  <div>
                    <h2 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedSection.title} Verification</h2>
                    <div className="flex items-center gap-4 mt-2">
                       <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                          <Timer size={14} className="text-emerald-500" />
                          <span>SESSION ACTIVE</span>
                       </div>
                       <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                          <Award size={14} className="text-blue-500" />
                          <span>Q: {currentQuestionIndex + 1}/{currentQuestions.length}</span>
                       </div>
                    </div>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h3 className={`text-2xl font-bold leading-tight mb-8 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {currentQuestion.question}
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {currentQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleOptionSelect(index)}
                        className={`relative p-5 rounded-2xl text-left border ${
                          selectedOption === index
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : isDarkMode 
                              ? 'border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]'
                              : 'border-gray-200 bg-gray-50 hover:border-emerald-200 hover:bg-emerald-50'
                        } ${showExplanation && index === currentQuestion.correctAnswer ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                            selectedOption === index
                              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40'
                              : isDarkMode 
                                ? 'bg-white/5 text-gray-400'
                                : 'bg-gray-200 text-gray-500'
                          }`}>
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className={`text-base font-medium ${selectedOption === index ? (isDarkMode ? 'text-white' : 'text-emerald-700') : (isDarkMode ? 'text-gray-300' : 'text-gray-700')}`}>
                            {option}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {showExplanation && (
                  <div className={`p-6 rounded-2xl mb-8 border ${
                    isCorrect 
                      ? 'bg-emerald-500/10 border-emerald-500/20' 
                      : 'bg-red-500/10 border-red-500/20'
                  }`}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${isCorrect ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                         {isCorrect ? <Award size={20} /> : <XCircle size={20} />}
                      </div>
                      <div>
                        <p className={`text-sm font-black uppercase tracking-wider mb-2 ${isCorrect ? 'text-emerald-500' : 'text-red-500'}`}>
                          {isCorrect ? "Perfectly Answered" : "Incorrect Analysis"}
                        </p>
                        <p className={`text-sm leading-relaxed font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {currentQuestion.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between items-center pt-8 border-t border-white/5">
                  <button
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold ${
                      currentQuestionIndex === 0 
                        ? 'opacity-20 cursor-not-allowed' 
                        : `text-gray-400 hover:text-emerald-500 active:scale-95`
                    }`}
                  >
                    <ChevronLeft size={20} />
                    <span>Back</span>
                  </button>
                  
                  <div className="flex gap-3">
                    {!showExplanation ? (
                      <button
                        onClick={checkAnswer}
                        disabled={selectedOption === null}
                        className={`px-10 py-3 rounded-xl font-black tracking-wider shadow-xl active:scale-95 uppercase text-xs ${
                          selectedOption === null 
                            ? 'bg-gray-800 text-gray-600 opacity-50 cursor-not-allowed' 
                            : 'bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-400'
                        }`}
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        onClick={nextQuestion}
                        disabled={currentQuestionIndex === currentQuestions.length - 1}
                        className={`flex items-center gap-2 px-10 py-3 rounded-xl font-black tracking-wider shadow-xl active:scale-95 uppercase text-xs ${
                          currentQuestionIndex === currentQuestions.length - 1
                            ? (isDarkMode ? 'bg-gray-800 text-gray-600' : 'bg-gray-100 text-gray-400') + ' opacity-50 cursor-not-allowed'
                            : 'bg-blue-600 text-white shadow-blue-500/20 hover:bg-blue-500'
                        }`}
                      >
                        <span>Next</span>
                        <ChevronRight size={18} />
                      </button>
                    )}
                  </div>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Locked Overlay */}
      {!user && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
           <div className={`absolute inset-0 ${isDarkMode ? 'bg-black/60' : 'bg-white/60'} backdrop-blur-[2px]`}></div>
           <div className="relative flex flex-col items-center">
              <div className="w-40 h-40 relative flex items-center justify-center">
                 <div className="absolute inset-0 bg-emerald-500/20 blur-[60px] rounded-full"></div>
                 <div className="w-24 h-24 bg-[#1a1a1c] border border-white/10 rounded-[32px] flex items-center justify-center relative shadow-2xl">
                    <Lock size={48} className="text-emerald-500" />
                 </div>
              </div>
              <div className="text-center mt-6">
                 <p className="text-gray-400 max-w-sm font-medium">Please sign in to your dashboard to unlock advanced practice modules and performance tracking.</p>
                 <button 
                  onClick={() => window.location.href = '/login'}
                  className="mt-8 px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl shadow-emerald-500/30 hover:bg-emerald-400"
                 >
                    Login Now
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PracticeQuestion;