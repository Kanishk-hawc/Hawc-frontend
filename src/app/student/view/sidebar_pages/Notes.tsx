// import React, { useState, useEffect } from 'react';
// import { FileText, Plus, Save, Trash2, Edit3 } from 'lucide-react';

// interface Note {
//   id: string;
//   title: string;
//   content: string;
//   createdAt: Date;
//   updatedAt: Date;
// }

// interface NotesProps {
//   isDarkMode: boolean;
// }

// const Notes: React.FC<NotesProps> = ({ isDarkMode }) => {
//   const [notes, setNotes] = useState<Note[]>([]);
//   const [selectedNote, setSelectedNote] = useState<Note | null>(null);
//   const [isEditingTitle, setIsEditingTitle] = useState(false);

//   useEffect(() => {
//     const savedNotes = localStorage.getItem('notes');
//     if (savedNotes) {
//       try {
//         const parsedNotes = JSON.parse(savedNotes).map((note: any) => ({
//           ...note,
//           createdAt: new Date(note.createdAt),
//           updatedAt: new Date(note.updatedAt)
//         }));
//         setNotes(parsedNotes);
//       } catch (error) {
//         console.error('Error parsing notes from localStorage:', error);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     localStorage.setItem('notes', JSON.stringify(notes));
//   }, [notes]);

//   const createNewNote = () => {
//     const newNote: Note = {
//       id: Date.now().toString(),
//       title: 'Untitled Document',
//       content: '',
//       createdAt: new Date(),
//       updatedAt: new Date()
//     };
    
//     setNotes(prevNotes => [newNote, ...prevNotes]);
//     setSelectedNote(newNote);
//     setIsEditingTitle(true);
//   };

//   const updateNoteContent = (content: string) => {
//     if (!selectedNote) return;

//     const updatedNote = {
//       ...selectedNote,
//       content,
//       updatedAt: new Date()
//     };

//     setSelectedNote(updatedNote);
//     setNotes(prevNotes =>
//       prevNotes.map(note =>
//         note.id === selectedNote.id ? updatedNote : note
//       )
//     );
//   };

//   const updateNoteTitle = (title: string) => {
//     if (!selectedNote) return;

//     const updatedNote = {
//       ...selectedNote,
//       title: title || 'Untitled Document',
//       updatedAt: new Date()
//     };

//     setSelectedNote(updatedNote);
//     setNotes(prevNotes =>
//       prevNotes.map(note =>
//         note.id === selectedNote.id ? updatedNote : note
//       )
//     );
//     setIsEditingTitle(false);
//   };

//   const deleteNote = (noteId: string) => {
//     setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
//     if (selectedNote?.id === noteId) {
//       setSelectedNote(null);
//     }
//   };

//   const formatDate = (date: Date) => {
//     return new Intl.DateTimeFormat('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     }).format(date);
//   };

//   return (
//     <div className={`min-h-screen ${isDarkMode ? 'bg-transparent text-white' : 'bg-gray-50 text-gray-900'}`}>
//       <div className="container mx-auto p-6">
//         <div className="flex items-center justify-between mb-6">
//           <h1 className="text-3xl font-bold">Notes</h1>
//           <button
//             onClick={createNewNote}
//             className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
//               isDarkMode
//                 ? 'bg-blue-600 hover:bg-blue-700 text-white'
//                 : 'bg-blue-500 hover:bg-blue-600 text-white'
//             } transition-colors`}
//           >
//             <Plus size={20} />
//             New Note
//           </button>
//         </div>

//         <div className="flex gap-6">
//           {/* Sidebar - Notes List */}
//           <div className={`w-80 flex-shrink-0 ${
//             isDarkMode ? 'bg-black' : 'bg-white'
//           } rounded-lg shadow-lg p-4`}>
//             <h2 className="text-lg font-semibold mb-4">Your Notes</h2>
//             {notes.length === 0 ? (
//               <div className="text-center py-8 text-gray-500">
//                 <FileText size={48} className="mx-auto mb-4 opacity-50" />
//                 <p>No notes yet</p>
//                 <p className="text-sm">Create your first note to get started</p>
//               </div>
//             ) : (
//               <div className="space-y-2">
//                 {notes.map((note) => (
//                   <div
//                     key={note.id}
//                     onClick={() => setSelectedNote(note)}
//                     className={`p-3 rounded-lg cursor-pointer transition-colors ${
//                       selectedNote?.id === note.id
//                         ? isDarkMode
//                           ? 'bg-blue-600 text-white'
//                           : 'bg-blue-100 text-blue-900'
//                         : isDarkMode
//                         ? 'hover:bg-gray-700'
//                         : 'hover:bg-gray-100'
//                     }`}
//                   >
//                     <div className="flex items-start justify-between">
//                       <div className="flex-1 min-w-0">
//                         <h3 className="font-medium truncate">{note.title}</h3>
//                         <p className="text-sm opacity-75 truncate">
//                           {note.content.substring(0, 50)}
//                           {note.content.length > 50 && '...'}
//                         </p>
//                         <p className="text-xs opacity-60 mt-1">
//                           {formatDate(note.updatedAt)}
//                         </p>
//                       </div>
//                       <button
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           deleteNote(note.id);
//                         }}
//                         className="ml-2 p-1 hover:bg-red-500 hover:text-white rounded transition-colors"
//                       >
//                         <Trash2 size={16} />
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//           <div className={`flex-1 ${
//             isDarkMode ? 'bg-black' : 'bg-white'
//           } rounded-lg shadow-lg p-6`}>
//             {selectedNote ? (
//               <div className="h-full flex flex-col">
//                 <div className="flex items-center gap-3 mb-6">
//                   {isEditingTitle ? (
//                     <input
//                       type="text"
//                       value={selectedNote.title}
//                       onChange={(e) => setSelectedNote({
//                         ...selectedNote,
//                         title: e.target.value
//                       })}
//                       onBlur={() => updateNoteTitle(selectedNote.title)}
//                       onKeyPress={(e) => {
//                         if (e.key === 'Enter') {
//                           updateNoteTitle(selectedNote.title);
//                         }
//                       }}
//                       className={`flex-1 text-2xl font-bold p-2 rounded ${
//                         isDarkMode
//                           ? 'bg-black text-white border-gray-600'
//                           : 'bg-gray-100 text-gray-900 border-gray-300'
//                       } border focus:outline-none focus:ring-2 focus:ring-blue-500`}
//                       autoFocus
//                     />
//                   ) : (
//                     <>
//                       <h2
//                         className="text-2xl font-bold cursor-text flex-1"
//                         onClick={() => setIsEditingTitle(true)}
//                       >
//                         {selectedNote.title}
//                       </h2>
//                       <button
//                         onClick={() => setIsEditingTitle(true)}
//                         className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
//                       >
//                         <Edit3 size={18} />
//                       </button>
//                     </>
//                   )}
//                 </div>

//                 <textarea
//                   value={selectedNote.content}
//                   onChange={(e) => updateNoteContent(e.target.value)}
//                   placeholder="Start writing your note..."
//                   className={`flex-1 w-full p-4 rounded-lg resize-none focus:outline-none ${
//                     isDarkMode
//                       ? 'bg-black text-white placeholder-gray-400 border-gray-600'
//                       : 'bg-gray-50 text-gray-900 placeholder-gray-500 border-gray-300'
//                   } border focus:ring-2 focus:ring-blue-500`}
//                   style={{ minHeight: '400px' }}
//                 />

//                 {/* Footer */}
//                 <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-300 dark:border-gray-600">
//                   <span className="text-sm opacity-75">
//                     Last updated: {formatDate(selectedNote.updatedAt)}
//                   </span>
//                   <div className="flex items-center gap-2 text-sm opacity-75">
//                     <Save size={16} />
//                     Auto-saved
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className="text-center py-16 text-gray-500">
//                 <FileText size={64} className="mx-auto mb-4 opacity-50" />
//                 <h3 className="text-xl font-semibold mb-2">Select a note</h3>
//                 <p>Choose an existing note or create a new one to start writing</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Notes;




import { useState } from 'react';

interface PDFDocument {
  id: string;
  title: string;
  subject: 'chemistry' | 'physics';
  fileName: string;
  description: string;
}

interface PDFViewerPageProps {
  isDarkMode: boolean;
}

const PDFViewerPage = ({ isDarkMode }: PDFViewerPageProps) => {
  const [selectedSubject, setSelectedSubject] = useState<'all' | 'chemistry' | 'physics'>('all');
  const [selectedPDF, setSelectedPDF] = useState<PDFDocument | null>(null);
  const pdfDocuments: PDFDocument[] = [
    {
      id: '1',
      title: 'Introduction to Solid',
      subject: 'chemistry',
      fileName: 'introduction-to-solid.pdf',
      description: 'Fundamental concepts of solid state chemistry'
    },
    {
      id: '2',
      title: 'Introduction to Chemistry',
      subject: 'physics',
      fileName: 'introduction-to-chemistry.pdf',
      description: 'Basic principles and introduction to chemistry'
    },
    {
      id: '3',
      title: 'Dalton\'s Atomic Theory, Atomic Mass and Molecular Mass',
      subject: 'chemistry',
      fileName: 'daltons-atomic-theory.pdf',
      description: 'Atomic theory and mass calculations'
    },
    {
      id: '4',
      title: 'Laws of Chemical Combination',
      subject: 'physics',
      fileName: 'laws-of-chemical-combination.pdf',
      description: 'Fundamental laws governing chemical reactions'
    }
  ];

  const filteredPDFs = selectedSubject === 'all' 
    ? pdfDocuments 
    : pdfDocuments.filter(pdf => pdf.subject === selectedSubject);
  const getPDFUrl = (fileName: string) => {
    return `/pdfs/${fileName}`;
  };

  return (
    <div className={`min-h-screen p-6 mb-16 md:mb-0 ${isDarkMode ? 'bg-transparent text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Study PDFs</h1>
        <p className="mb-6">Access and view your study materials</p>
        <div className={`rounded-lg p-6 mb-6 ${isDarkMode ? 'bg-transparent border border-gray-700' : 'bg-white shadow-md'}`}>
          <h2 className="text-lg font-semibold mb-4">Filter by Subject</h2>
          <div className="flex flex-wrap gap-2 sm:gap-4">
            {(['all', 'chemistry', 'physics'] as const).map((subject) => (
              <button
                key={subject}
                onClick={() => setSelectedSubject(subject)}
                className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors flex-1 sm:flex-none min-w-0 ${
                  selectedSubject === subject
                    ? 'bg-blue-600 text-white'
                    : isDarkMode 
                      ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {subject.charAt(0).toUpperCase() + subject.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className={`rounded-lg p-6 ${isDarkMode ? 'bg-transparent border border-gray-700' : 'bg-white shadow-md'}`}>
              <h2 className="text-xl font-semibold mb-4">
                Available PDFs ({filteredPDFs.length})
              </h2>
              <div className="space-y-3">
                {filteredPDFs.map((pdf) => (
                  <div
                    key={pdf.id}
                    className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      selectedPDF?.id === pdf.id
                        ? isDarkMode 
                          ? 'border-blue-500 bg-blue-900 bg-opacity-20' 
                          : 'border-blue-500 bg-blue-50'
                        : isDarkMode 
                          ? 'border-gray-600 hover:border-blue-400' 
                          : 'border-gray-200 hover:border-blue-300'
                    }`}
                    onClick={() => setSelectedPDF(pdf)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {pdf.title}
                        </h3>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {pdf.description}
                        </p>
                        <span className={`inline-block mt-2 px-2 py-1 text-xs rounded-full ${
                          pdf.subject === 'chemistry' 
                            ? isDarkMode 
                              ? 'bg-purple-900 bg-opacity-30 text-purple-300' 
                              : 'bg-purple-100 text-purple-800'
                            : isDarkMode 
                              ? 'bg-orange-900 bg-opacity-30 text-orange-300' 
                              : 'bg-orange-100 text-orange-800'
                        }`}>
                          {pdf.subject}
                        </span>
                      </div>
                      <div className={isDarkMode ? 'text-red-400' : 'text-red-600'}>
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className={`rounded-lg p-6 h-full ${isDarkMode ? 'bg-transparent border border-gray-700' : 'bg-white shadow-md'}`}>
              {selectedPDF ? (
                <div className="h-full flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {selectedPDF.title}
                    </h2>
                    <a
                      href={getPDFUrl(selectedPDF.fileName)}
                      download
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Download PDF
                    </a>
                  </div>
                  
                  <div className="mb-4">
                    <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                      {selectedPDF.description}
                    </p>
                    <span className={`inline-block mt-2 px-3 py-1 text-sm rounded-full ${
                      selectedPDF.subject === 'chemistry' 
                        ? isDarkMode 
                          ? 'bg-purple-900 bg-opacity-30 text-purple-300' 
                          : 'bg-purple-100 text-purple-800'
                        : isDarkMode 
                          ? 'bg-orange-900 bg-opacity-30 text-orange-300' 
                          : 'bg-orange-100 text-orange-800'
                    }`}>
                      Subject: {selectedPDF.subject}
                    </span>
                  </div>

                  <div className={`flex-1 border-2 border-dashed rounded-lg flex items-center justify-center min-h-[500px] ${
                    isDarkMode ? 'border-gray-600' : 'border-gray-300'
                  }`}>
                    <iframe 
                      src={getPDFUrl(selectedPDF.fileName)}
                      className="w-full h-full"
                      title={selectedPDF.title}
                    />
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-center">
                  <div>
                    <svg className={`w-24 h-24 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className={`text-xl font-semibold mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      No PDF Selected
                    </h3>
                    <p className={isDarkMode ? 'text-gray-500' : 'text-gray-400'}>
                      Choose a PDF from the list to view its content
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFViewerPage;