import React, { useState, useEffect } from 'react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const PracticeQuestion: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  useEffect(() => {
    const chemistryQuestions: Question[] = [
      {
        id: 1,
        question: "What is the atomic number of Carbon?",
        options: [
          "6",
          "12",
          "14",
          "8"
        ],
        correctAnswer: 0,
        explanation: "Carbon has an atomic number of 6, which means it has 6 protons in its nucleus. The atomic mass is approximately 12, but the atomic number is always 6."
      },
      {
        id: 2,
        question: "Which of the following is a noble gas?",
        options: [
          "Chlorine",
          "Oxygen",
          "Argon",
          "Nitrogen"
        ],
        correctAnswer: 2,
        explanation: "Argon is a noble gas located in Group 18 of the periodic table. Noble gases are characterized by their full valence electron shells, making them generally unreactive."
      },
      {
        id: 3,
        question: "What type of bond involves the sharing of electron pairs between atoms?",
        options: [
          "Ionic bond",
          "Covalent bond",
          "Hydrogen bond",
          "Metallic bond"
        ],
        correctAnswer: 1,
        explanation: "A covalent bond involves the sharing of electron pairs between atoms. This type of bonding typically occurs between non-metal atoms."
      },
      {
        id: 4,
        question: "What is the pH of a neutral solution at 25°C?",
        options: [
          "0",
          "7",
          "14",
          "10"
        ],
        correctAnswer: 1,
        explanation: "A pH of 7 indicates a neutral solution at 25°C. pH values below 7 are acidic, while values above 7 are basic or alkaline."
      },
      {
        id: 5,
        question: "Which element is the most electronegative?",
        options: [
          "Oxygen",
          "Nitrogen",
          "Fluorine",
          "Chlorine"
        ],
        correctAnswer: 2,
        explanation: "Fluorine is the most electronegative element with a Pauling electronegativity value of 3.98. Electronegativity increases across a period and decreases down a group in the periodic table."
      },
      {
        id: 6,
        question: "What is the chemical formula for water?",
        options: [
          "HO₂",
          "H₂O",
          "H₂O₂",
          "OH"
        ],
        correctAnswer: 1,
        explanation: "The chemical formula for water is H₂O, meaning each molecule contains two hydrogen atoms bonded to one oxygen atom."
      },
      {
        id: 7,
        question: "Which process describes the change from solid to gas without passing through the liquid phase?",
        options: [
          "Evaporation",
          "Condensation",
          "Sublimation",
          "Deposition"
        ],
        correctAnswer: 2,
        explanation: "Sublimation is the process where a solid changes directly to a gas without going through the liquid phase. A common example is dry ice (solid CO₂) turning into carbon dioxide gas."
      },
      {
        id: 8,
        question: "What is the molar mass of sulfuric acid (H₂SO₄)?",
        options: [
          "49 g/mol",
          "98 g/mol",
          "82 g/mol",
          "116 g/mol"
        ],
        correctAnswer: 1,
        explanation: "The molar mass of H₂SO₄ is approximately 98 g/mol. Calculation: 2(1) + 32 + 4(16) = 2 + 32 + 64 = 98 g/mol."
      }
    ];
    setQuestions(chemistryQuestions);
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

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
    if (currentQuestionIndex < questions.length - 1) {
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

  if (questions.length === 0) {
    return <div>Loading questions...</div>;
  }

  return (
    <div className={`min-h-screen mb-20 md:mb-0 flex items-center justify-center p-4 transition-colors duration-300 ${isDarkMode ? 'bg-transparent' : 'bg-gradient-to-br from-blue-50 to-indigo-100'}`}>
      <div className={`w-full max-w-2xl rounded-xl shadow-2xl p-6 transition-all duration-300 ${isDarkMode ? 'bg-transparent text-white' : 'bg-white text-gray-800'}`}>
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Chemistry Practice Questions</h1>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${isDarkMode ? 'bg-purple-600/30 text-purple-200' : 'bg-purple-100 text-purple-800'}`}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>
        
        <div className={`p-6 rounded-lg mb-6 transition-colors duration-300 ${isDarkMode ? 'bg-gray-700/50' : 'bg-blue-50'}`}>
          <h2 className="text-xl font-semibold mb-4">{currentQuestion.question}</h2>
          
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <div
                key={index}
                onClick={() => handleOptionSelect(index)}
                className={`p-4 rounded-lg cursor-pointer transition-all duration-200 border ${
                  selectedOption === index
                    ? isDarkMode 
                      ? 'border-purple-400 bg-purple-900/30' 
                      : 'border-blue-500 bg-blue-100'
                    : isDarkMode 
                      ? 'border-gray-600 hover:border-gray-400 bg-gray-700/30 hover:bg-gray-600/50' 
                      : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className={`flex-shrink-0 h-6 w-6 rounded-full flex items-center justify-center mr-3 ${
                    selectedOption === index
                      ? isDarkMode
                        ? 'bg-purple-500'
                        : 'bg-blue-500'
                      : isDarkMode
                        ? 'bg-gray-600'
                        : 'bg-gray-200'
                  }`}>
                    {selectedOption === index && (
                      <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {showExplanation && (
          <div className={`p-4 rounded-lg mb-6 transition-all duration-300 ${isCorrect ? (isDarkMode ? 'bg-green-900/30 border border-green-700' : 'bg-green-100 border border-green-200') : (isDarkMode ? 'bg-red-900/30 border border-red-700' : 'bg-red-100 border border-red-200')}`}>
            <div className="flex items-start">
              <div className={`flex-shrink-0 h-6 w-6 rounded-full flex items-center justify-center mr-3 mt-1 ${isCorrect ? (isDarkMode ? 'bg-green-500' : 'bg-green-400') : (isDarkMode ? 'bg-red-500' : 'bg-red-400')}`}>
                {isCorrect ? (
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
              <div>
                <p className="font-semibold">{isCorrect ? "Correct!" : "Incorrect!"}</p>
                <p className="mt-2">{currentQuestion.explanation}</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex justify-between">
          <button
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${currentQuestionIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''} ${
              isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Previous
          </button>
          
          {!showExplanation ? (
            <button
              onClick={checkAnswer}
              disabled={selectedOption === null}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${selectedOption === null ? 'opacity-50 cursor-not-allowed' : ''} ${
                isDarkMode ? 'bg-purple-600 hover:bg-purple-500' : 'bg-purple-500 hover:bg-purple-400 text-white'
              }`}
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={resetQuestion}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                isDarkMode ? 'bg-blue-600 hover:bg-blue-500' : 'bg-blue-500 hover:bg-blue-400 text-white'
              }`}
            >
              Try Again
            </button>
          )}
          
          <button
            onClick={nextQuestion}
            disabled={currentQuestionIndex === questions.length - 1}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${currentQuestionIndex === questions.length - 1 ? 'opacity-50 cursor-not-allowed' : ''} ${
              isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            Next
          </button>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className={`h-3 flex-1 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
              <div 
                className="h-3 rounded-full bg-gradient-to-r from-blue-400 to-purple-500" 
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <span className="ml-4 text-sm font-medium">{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}% Complete</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PracticeQuestion;