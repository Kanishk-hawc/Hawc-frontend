import React, { useState } from "react";
import { useAuth } from '../../../auth/AuthContext';
import { 
  HelpCircle, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  ArrowRight, 
  Search, 
  BookOpen, 
  Layers, 
  Lock,
  X
} from "lucide-react";

interface Doubt {
  id: string;
  title: string;
  description: string;
  solution?: string;
  subject: string;
  class: string;
}

const DoubtPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [activeSubjectTab, setActiveSubjectTab] = useState("All");

  const subjects = [
    "Mathematics", "Physics", "Chemistry", "Biology", "Zoology", "English", 
  ];

  const commonDoubts: Doubt[] = [
    {
      id: "math1",
      title: "How to solve quadratic equations?",
      description: "Different methods to solve quadratic equations.",
      solution: "Three main methods: 1) Factorization - express as product of binomials. 2) Quadratic formula: x = [-b ± √(b²-4ac)]/2a. 3) Completing the square - rearrange to perfect square form.",
      subject: "Mathematics",
      class: "Class 10"
    },
    {
      id: "phy1",
      title: "Newton's Laws of Motion",
      description: "Explanation of Newton's three laws with examples.",
      solution: "1st Law: Object at rest stays at rest, in motion stays in motion unless acted upon. 2nd Law: F = ma. 3rd Law: Every action has equal and opposite reaction.",
      subject: "Physics",
      class: "Class 9"
    },
    {
      id: "chem1",
      title: "Element vs Compound",
      description: "Basic difference between elements and compounds.",
      solution: "An element is a pure substance made up of only one type of atom. A compound is formed when two or more elements chemically combine in fixed proportions.",
      subject: "Chemistry",
      class: "Class 9"
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const doubtData = { title, description, class: className, subject };
    try {
      const res = await fetch("https://lms-backend.hawc.in/api/doubts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doubtData),
      });
      if (res.ok) {
        setSubmitted(true);
        setTitle("");
        setDescription("");
        setClassName("");
        setSubject("");
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch (error) {
      console.error("Error submitting doubt:", error);
    }
  };

  const filteredDoubts = activeSubjectTab === "All" 
    ? commonDoubts 
    : commonDoubts.filter(doubt => doubt.subject === activeSubjectTab);

  const bgColor = isDarkMode ? "bg-transparent text-gray-100" : "bg-white text-gray-900";
  const cardColor = isDarkMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-gray-100 shadow-xl";

  return (
    <div className={`min-h-screen p-6 md:p-10 transition-colors duration-500 ${bgColor} relative overflow-hidden flex flex-col font-sans`}>
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/5 blur-[150px] rounded-full pointer-events-none"></div>

      <div className={`max-w-7xl mx-auto w-full flex-1 flex flex-col transition-all duration-700 ${!user ? 'blur-[8px] pointer-events-none grayscale-[0.5]' : ''}`}>
        
        {/* Header (Minimal as per user preference) */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
           <div>
              <h1 className={`text-5xl font-black mb-3 tracking-tighter ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Doubt <span className="text-emerald-500">Concierge</span></h1>
              <p className="text-gray-400 text-sm font-medium max-w-md leading-relaxed">
                 Direct access to academic experts and our comprehensive archive of verified solutions.
              </p>
           </div>

           <div className="flex-1 max-w-sm">
             <div className="relative group">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500" />
                <input 
                  type="text" 
                  placeholder="Scan archives for solutions..." 
                  className={`w-full border rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:border-emerald-500/50 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}
                />
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
           {/* Submission Form */}
           <div className="lg:col-span-5">
              <div className={`p-8 rounded-[40px] border ${cardColor}`}>
                 <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 rounded-2xl bg-emerald-500 text-white">
                       <HelpCircle size={24} />
                    </div>
                    <h2 className="text-2xl font-black tracking-tight uppercase">Request Expert Insight</h2>
                 </div>

                 {submitted && (
                    <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-500 text-sm font-bold">
                       <CheckCircle2 size={18} />
                       <span>Doubt transmitted successfully!</span>
                    </div>
                 )}

                 <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                       <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Doubt Essence (Title)</label>
                       <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className={`w-full rounded-2xl p-4 text-sm font-medium border focus:outline-none focus:border-emerald-500/50 ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-100 text-gray-900'}`}
                          placeholder="What is your doubt about?"
                          required
                       />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Grade Level</label>
                          <select
                             value={className}
                             onChange={(e) => setClassName(e.target.value)}
                             className={`w-full rounded-2xl p-4 text-xs font-bold border focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer ${isDarkMode ? 'bg-white/5 border-white/10 text-emerald-400' : 'bg-gray-50 border-gray-100 text-emerald-600'}`}
                             required
                          >
                             <option value="">Select Class</option>
                             <option value="Class 9">Grade 9</option>
                             <option value="Class 10">Grade 10</option>
                             <option value="Class 11">Grade 11</option>
                             <option value="Class 12">Grade 12</option>
                          </select>
                       </div>
                       <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Discipline</label>
                          <select
                             value={subject}
                             onChange={(e) => setSubject(e.target.value)}
                             className={`w-full rounded-2xl p-4 text-xs font-bold border focus:outline-none focus:border-emerald-500/50 appearance-none cursor-pointer ${isDarkMode ? 'bg-white/5 border-white/10 text-emerald-400' : 'bg-gray-50 border-gray-100 text-emerald-600'}`}
                             required
                          >
                             <option value="">Select Subject</option>
                             {subjects.map((sub) => (
                                <option key={sub} value={sub}>{sub}</option>
                             ))}
                          </select>
                       </div>
                    </div>

                    <div>
                       <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Detailed Analysis (Description)</label>
                       <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className={`w-full rounded-2xl p-4 text-sm font-medium border focus:outline-none focus:border-emerald-500/50 min-h-[120px] resize-none ${isDarkMode ? 'bg-white/5 border-white/10 text-white' : 'bg-gray-50 border-gray-100 text-gray-900'}`}
                          placeholder="Provide the context of your inquiry..."
                          required
                       />
                    </div>

                    <button
                       type="submit"
                       className="w-full py-5 rounded-2xl bg-emerald-500 text-white font-black uppercase tracking-widest text-xs hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 group"
                    >
                       <Send size={16} />
                       Transmit Inquiry
                    </button>
                 </form>
              </div>
           </div>

           {/* Archive List */}
           <div className="lg:col-span-7 flex flex-col">
              <div className={`flex flex-wrap gap-2 p-1.5 rounded-[22px] border mb-8 w-fit ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                 <button
                    onClick={() => setActiveSubjectTab("All")}
                    className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                       activeSubjectTab === "All" 
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                          : "text-gray-500 hover:text-emerald-500"
                    }`}
                 >
                    All Inquiries
                 </button>
                 {subjects.map((sub) => (
                    <button
                       key={sub}
                       onClick={() => setActiveSubjectTab(sub)}
                       className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          activeSubjectTab === sub 
                             ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                             : "text-gray-500 hover:text-emerald-500"
                       }`}
                    >
                       {sub}
                    </button>
                 ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {filteredDoubts.map((doubt) => (
                    <button
                       key={doubt.id}
                       onClick={() => setSelectedDoubt(doubt)}
                       className={`p-6 rounded-[34px] border text-left flex flex-col group transition-all h-full ${cardColor} hover:border-emerald-500/30`}
                    >
                       <div className="flex justify-between items-start mb-4">
                          <div className={`p-2.5 rounded-xl ${isDarkMode ? 'bg-white/5 text-emerald-500' : 'bg-emerald-50 text-emerald-600'}`}>
                             <MessageSquare size={18} />
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                             {doubt.class}
                          </span>
                       </div>
                       <h3 className={`text-lg font-bold mb-2 line-clamp-1 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {doubt.title}
                       </h3>
                       <p className={`text-xs font-medium line-clamp-2 mb-6 flex-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          {doubt.description}
                       </p>
                       <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 group-hover:underline">View Hypothesis</span>
                          <ArrowRight size={14} className="text-gray-700 group-hover:text-emerald-500" />
                       </div>
                    </button>
                 ))}
              </div>

              {filteredDoubts.length === 0 && (
                 <div className="flex-1 flex flex-col items-center justify-center p-12 rounded-[40px] border border-dashed border-white/10 bg-white/[0.02]">
                    <Layers className="text-gray-700 mb-4" size={48} />
                    <p className="text-sm font-black text-gray-500 uppercase tracking-widest">No Archived Inquiries</p>
                 </div>
              )}
           </div>
        </div>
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

      {/* Solution Modal */}
      {selectedDoubt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
           <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedDoubt(null)}></div>
           <div className={`relative w-full max-w-2xl rounded-[40px] border overflow-hidden p-8 ${cardColor} max-h-[80vh] overflow-y-auto`}>
              <button 
                onClick={() => setSelectedDoubt(null)}
                className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 transition-colors"
              >
                 <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                 <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${isDarkMode ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
                    {selectedDoubt.subject}
                 </span>
                 <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${isDarkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                    {selectedDoubt.class}
                 </span>
              </div>

              <h2 className="text-3xl font-black mb-6 tracking-tight">{selectedDoubt.title}</h2>

              <div className="space-y-8">
                 <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-3 flex items-center gap-2">
                       <HelpCircle size={14} /> The Inquiry
                    </h3>
                    <p className={`text-sm leading-relaxed p-6 rounded-3xl ${isDarkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
                       {selectedDoubt.description}
                    </p>
                 </div>

                 <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-3 flex items-center gap-2">
                       <BookOpen size={14} /> Academic Solution
                    </h3>
                    <p className={`text-sm leading-relaxed p-6 rounded-3xl border border-blue-500/20 ${isDarkMode ? 'bg-blue-500/5 text-gray-300' : 'bg-blue-50 text-gray-700'}`}>
                       {selectedDoubt.solution}
                    </p>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DoubtPage;