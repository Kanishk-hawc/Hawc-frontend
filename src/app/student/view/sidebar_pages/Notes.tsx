import React, { useState } from 'react';
import { useAuth } from '../../../auth/AuthContext';
import { 
  FileText, 
  Download, 
  ChevronRight, 
  Search, 
  Layers, 
  BookOpen, 
  Globe, 
  ArrowRight,
  Monitor,
  Lock
} from 'lucide-react';

interface PDFDocument {
  id: string;
  title: string;
  subject: 'chemistry' | 'physics';
  fileName: string;
  description: string;
}

const PDFViewerPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<'all' | 'chemistry' | 'physics'>('all');
  const [selectedPDF, setSelectedPDF] = useState<PDFDocument | null>(null);
  
  // Reverted to previous background logic
  const bgColor = isDarkMode ? "bg-transparent text-gray-100" : "bg-white text-gray-900";
  const cardColor = isDarkMode ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white border-gray-100 shadow-xl shadow-gray-200/50";

  const pdfDocuments: PDFDocument[] = [
    {
      id: '1',
      title: 'Introduction to Solid',
      subject: 'chemistry',
      fileName: 'introduction-to-solid.pdf',
      description: 'Fundamental concepts of solid state chemistry and crystalline formations.'
    },
    {
      id: '2',
      title: 'Introduction to Chemistry',
      subject: 'physics',
      fileName: 'introduction-to-chemistry.pdf',
      description: 'Basic principles of atoms, molecules, and chemical bonds.'
    },
    {
      id: '3',
      title: 'Dalton\'s Atomic Theory',
      subject: 'chemistry',
      fileName: 'daltons-atomic-theory.pdf',
      description: 'Atomic theory and mass calculations in chemical stoichiometry.'
    },
    {
      id: '4',
      title: 'Laws of Chemical Combination',
      subject: 'physics',
      fileName: 'laws-of-chemical-combination.pdf',
      description: 'Fundamental laws governing chemical reactions and gaseous behaviors.'
    }
  ];

  const filteredPDFs = selectedSubject === 'all' 
    ? pdfDocuments 
    : pdfDocuments.filter(pdf => pdf.subject === selectedSubject);

  const getPDFUrl = (fileName: string) => `/pdfs/${fileName}`;

  return (
    <div className={`min-h-screen p-6 md:p-10 transition-colors duration-500 ${bgColor} flex flex-col relative overflow-hidden font-sans`}>
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className={`max-w-7xl mx-auto w-full flex-1 flex flex-col pt-4 transition-all duration-700 ${!user ? 'blur-[8px] pointer-events-none grayscale-[0.5]' : ''}`}>
        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
               {/* <span className="h-0.5 w-8 bg-emerald-500 rounded-full"></span>
               <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Knowledge Base</h2> */}
            </div>
            <h1 className={`text-5xl font-black mb-3 tracking-tighter ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Study <span className="text-emerald-500">Repository</span></h1>
            <p className="text-gray-400 text-sm font-medium max-w-md leading-relaxed">
              Curated library of scientific manuscripts and learning materials for deep academic research.
            </p>
          </div>
          
          <div className="flex-1 max-sm:max-w-none max-w-sm">
             <div className="relative group">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Scan repository for titles..." 
                  className={`w-full border rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:border-emerald-500/50 transition-all ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/[0.08]' : 'bg-gray-50 border-gray-200 hover:bg-white'}`}
                />
             </div>
          </div>
        </header>

        {/* Filter Section */}
        <div className={`mb-10 flex flex-wrap items-center gap-2 p-1.5 rounded-2xl w-fit border transition-colors ${isDarkMode ? 'bg-white/5 border-white/5 backdrop-blur-lg' : 'bg-gray-50 border-gray-100'}`}>
          {(['all', 'chemistry', 'physics'] as const).map((subject) => (
            <button
              key={subject}
              onClick={() => setSelectedSubject(subject)}
              className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                selectedSubject === subject
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : isDarkMode ? 'text-gray-500 hover:text-gray-300 hover:bg-white/5' : 'text-gray-400 hover:text-emerald-600 hover:bg-white'
              }`}
            >
              {subject}
            </button>
          ))}
        </div>

        {/* Grid Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
          {/* Documents Sidenav */}
          <div className="lg:col-span-4 space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredPDFs.map((pdf) => (
              <button
                key={pdf.id}
                onClick={() => setSelectedPDF(pdf)}
                className={`w-full text-left p-6 rounded-[32px] border transition-all duration-500 group relative overflow-hidden ${
                  selectedPDF?.id === pdf.id
                    ? 'border-emerald-500/30 bg-emerald-500/10 -translate-y-1 shadow-2xl shadow-emerald-500/10'
                    : isDarkMode ? 'border-white/5 bg-white/5 hover:border-white/10 hover:bg-white/[0.07]' : 'border-gray-200 bg-gray-50 hover:border-emerald-200 hover:bg-white active:scale-95'
                }`}
              >
                <div className="flex items-start gap-4 h-full relative z-10">
                  <div className={`p-4 rounded-2xl ${
                    selectedPDF?.id === pdf.id 
                      ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/30' 
                      : isDarkMode ? 'bg-white/5 text-gray-400 group-hover:text-white group-hover:bg-white/10' : 'bg-gray-100 text-gray-400 group-hover:text-emerald-500 group-hover:bg-emerald-50'
                  }`}>
                    <FileText size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-1 tracking-tight ${selectedPDF?.id === pdf.id ? 'text-white' : isDarkMode ? 'text-gray-300' : 'text-gray-800'}`}>
                      {pdf.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                      {pdf.description}
                    </p>
                    <div className="flex items-center justify-between">
                       <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                          pdf.subject === 'chemistry' 
                            ? 'bg-purple-500/20 text-purple-400' 
                            : 'bg-blue-500/20 text-blue-400'
                       }`}>
                         {pdf.subject}
                       </span>
                       <ChevronRight size={14} className={`transition-transform duration-300 ${selectedPDF?.id === pdf.id ? 'translate-x-1 text-emerald-500' : 'text-gray-300'}`} />
                    </div>
                  </div>
                </div>
              </button>
            ))}
            
            {filteredPDFs.length === 0 && (
              <div className="p-12 text-center rounded-[32px] border border-dashed border-white/5 bg-black/[0.02]">
                <Layers className="mx-auto text-gray-700 mb-4" size={40} />
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">No Documents Found</p>
              </div>
            )}
          </div>

          {/* Viewer Main Frame */}
          <div className="lg:col-span-8">
            <div className={`h-full rounded-[48px] border overflow-hidden p-8 flex flex-col relative transition-all ${cardColor}`}>
              {selectedPDF ? (
                <>
                  <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Currently Reviewing</span>
                      </div>
                      <h2 className={`text-3xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedPDF.title}</h2>
                    </div>
                    <div className="flex items-center gap-3">
                       <button className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${isDarkMode ? 'bg-white/5 text-gray-300 hover:text-white hover:bg-white/10' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                          <BookOpen size={18} />
                          <span className="text-xs">Summary</span>
                       </button>
                       <a
                        href={getPDFUrl(selectedPDF.fileName)}
                        download
                        className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-emerald-500 text-white font-black uppercase tracking-widest text-[10px] hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
                      >
                        <Download size={16} />
                        <span>Download</span>
                      </a>
                    </div>
                  </header>

                  <div className={`flex-1 rounded-[32px] border relative overflow-hidden group/viewer ${isDarkMode ? 'bg-black/40 border-white/5' : 'bg-gray-50 border-gray-200'}`}>
                    <iframe 
                      src={getPDFUrl(selectedPDF.fileName)}
                      className="w-full h-full border-none opacity-90 group-hover/viewer:opacity-100 transition-opacity"
                      title={selectedPDF.title}
                    />
                    <div className={`absolute inset-0 pointer-events-none border-[12px] opacity-20 rounded-[32px] ${isDarkMode ? 'border-black' : 'border-gray-300'}`}></div>
                  </div>
                  
                  <div className="mt-8 flex items-center justify-between">
                     <div className="flex items-center gap-6 text-sm">
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-gray-500 uppercase tracking-tighter mb-1">Status</span>
                           <span className="text-xs font-bold text-emerald-500">Verified Manuscript</span>
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[9px] font-black text-gray-500 uppercase tracking-tighter mb-1">Encryption</span>
                           <span className={`text-xs font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>256-bit Secure</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-2 text-gray-400 hover:text-emerald-500 transition-colors cursor-pointer group/ext">
                        <span className="text-[10px] font-black uppercase tracking-widest">Open in External Decrypter</span>
                        <Globe size={14} className="group-hover/ext:rotate-12 transition-transform" />
                     </div>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12">
                  <div className="w-32 h-32 relative flex items-center justify-center mb-8">
                     <div className="absolute inset-0 bg-emerald-500/10 blur-[50px] rounded-full"></div>
                     <div className={`w-20 h-20 border rounded-[32px] flex items-center justify-center shadow-2xl ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'}`}>
                        <Monitor size={40} className="text-gray-400" />
                     </div>
                  </div>
                  <h3 className={`text-2xl font-black mb-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Initialize Repository</h3>
                  <p className="text-gray-400 text-sm font-medium max-w-xs leading-relaxed">
                    Select a scientific manuscript from the left panel to begin your analytical review.
                  </p>
                  <div className="mt-8 flex items-center gap-2 text-emerald-500 animate-pulse">
                     <span className="text-[10px] font-black uppercase tracking-widest">Waiting for selection</span>
                     <ArrowRight size={14} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Locked Overlay */}
      {!user && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
           <div className={`absolute inset-0 ${isDarkMode ? 'bg-black/60' : 'bg-white/60'} backdrop-blur-[2px]`}></div>
           <div className="relative transform-gpu animate-in zoom-in-95 fade-in duration-500 flex flex-col items-center">
              <div className="w-40 h-40 relative flex items-center justify-center">
                 <div className="absolute inset-0 bg-emerald-500/20 blur-[60px] rounded-full animate-pulse"></div>
                 <div className="w-24 h-24 bg-[#1a1a1c] border border-white/10 rounded-[32px] flex items-center justify-center relative shadow-2xl">
                    <Lock size={48} className="text-emerald-500" />
                 </div>
              </div>
              <div className="text-center mt-6">
                 <p className="text-gray-400 max-w-sm font-medium">Please sign in to your dashboard to unlock advanced practice modules and performance tracking.</p>
                 <button 
                  onClick={() => window.location.href = '/login'}
                  className="mt-8 px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl shadow-emerald-500/30 hover:bg-emerald-400 transition-all hover:-translate-y-1"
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

export default PDFViewerPage;