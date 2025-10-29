import React, { useState } from "react";

interface Doubt {
  id: string;
  title: string;
  description: string;
  solution?: string;
  subject: string;
  class: string;
}

interface DoubtPageProps {
  isDarkMode?: boolean;
}

const DoubtPage: React.FC<DoubtPageProps> = ({ isDarkMode = false }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [activeSubjectTab, setActiveSubjectTab] = useState("All");

  const subjects = [
    "Mathematics", "Physics", "Chemistry", "Biology", "Zoology",
     "English", 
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
      id: "math2",
      title: "What are trigonometric identities?",
      description: "Basic trigonometric identities and their applications.",
      solution: "Key identities: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ. Also sum and difference formulas, double angle formulas, etc.",
      subject: "Mathematics",
      class: "Class 10"
    },
    {
      id: "math3",
      title: "Understanding probability concepts",
      description: "Basic probability formulas and when to use them.",
      solution: "Probability = Favorable outcomes / Total outcomes. For independent events: P(A and B) = P(A) × P(B). For mutually exclusive events: P(A or B) = P(A) + P(B).",
      subject: "Mathematics",
      class: "Class 9"
    },
    {
      id: "math4",
      title: "Calculus differentiation rules",
      description: "Basic rules of differentiation.",
      solution: "Power rule: d/dx(xⁿ) = nxⁿ⁻¹, Product rule: d/dx(uv) = u'v + uv', Quotient rule: d/dx(u/v) = (u'v - uv')/v², Chain rule: d/dx(f(g(x))) = f'(g(x))·g'(x)",
      subject: "Mathematics",
      class: "Class 11"
    },
    {
      id: "math5",
      title: "Matrix operations",
      description: "How to perform matrix addition and multiplication?",
      solution: "Matrix addition: Add corresponding elements. Matrix multiplication: Row of first matrix multiplied by column of second matrix. Number of columns in first must equal rows in second.",
      subject: "Mathematics",
      class: "Class 12"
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
      id: "phy2",
      title: "Ohm's Law and electrical circuits",
      description: "Understanding voltage, current, and resistance relationship.",
      solution: "Ohm's Law: V = IR, where V=voltage, I=current, R=resistance. In series circuits: R_total = R1 + R2 + ... In parallel: 1/R_total = 1/R1 + 1/R2 + ...",
      subject: "Physics",
      class: "Class 10"
    },
    {
      id: "phy3",
      title: "Thermodynamics laws",
      description: "Basic principles of thermodynamics.",
      solution: "1st Law: Energy cannot be created or destroyed. 2nd Law: Entropy of isolated system always increases. 3rd Law: Absolute zero cannot be reached.",
      subject: "Physics",
      class: "Class 11"
    },
    {
      id: "phy4",
      title: "Quantum mechanics basics",
      description: "Introduction to quantum concepts.",
      solution: "Wave-particle duality, Heisenberg uncertainty principle, Quantum superposition, Quantum entanglement. Particles exhibit both wave and particle properties.",
      subject: "Physics",
      class: "Class 12"
    },
    {
      id: "phy5",
      title: "Optics and lenses",
      description: "How lenses form images?",
      solution: "Convex lenses converge light rays, concave lenses diverge them. Lens formula: 1/f = 1/v - 1/u where f=focal length, v=image distance, u=object distance.",
      subject: "Physics",
      class: "Class 10"
    },

    {
      id: "chem1",
      title: "What is the difference between an element and a compound?",
      description: "I'm confused about the basic difference between elements and compounds.",
      solution: "An element is a pure substance made up of only one type of atom (e.g., Oxygen O₂, Gold Au). A compound is a substance formed when two or more elements chemically combine in fixed proportions (e.g., Water H₂O, Carbon dioxide CO₂).",
      subject: "Chemistry",
      class: "Class 9"
    },
    {
      id: "chem2",
      title: "How to balance chemical equations?",
      description: "Struggling with balancing chemical equations properly.",
      solution: "Follow these steps: 1) Write the unbalanced equation. 2) Count atoms on both sides. 3) Use coefficients to balance atoms. 4) Start with elements that appear only once on each side. 5) Check your work.",
      subject: "Chemistry",
      class: "Class 10"
    },
    {
      id: "chem3",
      title: "What is the pH scale?",
      description: "Need explanation about pH scale and its significance.",
      solution: "The pH scale measures how acidic or basic a solution is. It ranges from 0-14. pH 7 is neutral, below 7 is acidic, above 7 is basic. It's a logarithmic scale where each unit represents a 10-fold difference in acidity.",
      subject: "Chemistry",
      class: "Class 10"
    },
    {
      id: "chem4",
      title: "Organic chemistry nomenclature",
      description: "How to name organic compounds?",
      solution: "Identify longest carbon chain, number it to give substituents lowest numbers, name substituents in alphabetical order, use di-, tri- prefixes for multiple identical substituents.",
      subject: "Chemistry",
      class: "Class 11"
    },
    {
      id: "chem5",
      title: "Chemical bonding types",
      description: "Different types of chemical bonds.",
      solution: "Ionic bonds: electron transfer between metals and non-metals. Covalent bonds: electron sharing. Metallic bonds: electron sea model. Hydrogen bonds: weak dipole-dipole interactions.",
      subject: "Chemistry",
      class: "Class 11"
    },
    {
      id: "bio1",
      title: "Photosynthesis process",
      description: "Steps involved in photosynthesis.",
      solution: "6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. Occurs in chloroplasts. Two stages: Light-dependent reactions and Calvin cycle.",
      subject: "Biology",
      class: "Class 10"
    },
    {
      id: "bio2",
      title: "Human digestive system",
      description: "Organs and their functions in digestion.",
      solution: "Mouth (mechanical digestion), Esophagus (transport), Stomach (acid digestion), Small intestine (nutrient absorption), Large intestine (water absorption), Liver & Pancreas (enzyme production).",
      subject: "Biology",
      class: "Class 10"
    },
    {
      id: "bio3",
      title: "DNA replication process",
      description: "How DNA copies itself?",
      solution: "Semi-conservative process: 1) Helicase unwinds DNA, 2) Primase adds RNA primers, 3) DNA polymerase adds nucleotides, 4) Leading strand continuous, lagging strand Okazaki fragments, 5) Ligase seals fragments.",
      subject: "Biology",
      class: "Class 12"
    },
    {
      id: "bio4",
      title: "Mitosis vs Meiosis",
      description: "Differences between cell division types.",
      solution: "Mitosis: produces 2 identical diploid cells, for growth and repair. Meiosis: produces 4 genetically different haploid cells, for sexual reproduction. Meiosis has two divisions.",
      subject: "Biology",
      class: "Class 11"
    },
    {
      id: "bio5",
      title: "Evolution evidence",
      description: "What evidence supports evolution?",
      solution: "Fossil records, comparative anatomy, embryology, molecular biology (DNA similarities), biogeography, observed evolutionary changes (like antibiotic resistance).",
      subject: "Biology",
      class: "Class 12"
    },
    {
      id: "eng1",
      title: "Active vs Passive voice",
      description: "When to use active and passive voice?",
      solution: "Active voice: subject performs action (The cat chased the mouse). Passive voice: subject receives action (The mouse was chased by the cat). Use active for direct, clear writing.",
      subject: "English",
      class: "Class 9"
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const doubtData = { title, description, class: className, subject };

    try {
      const res = await fetch("http://localhost:5000/api/doubts", {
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

  const openDoubtSolution = (doubt: Doubt) => {
    setSelectedDoubt(doubt);
  };

  const closeDoubtSolution = () => {
    setSelectedDoubt(null);
  };

  const filteredDoubts = activeSubjectTab === "All" 
    ? commonDoubts 
    : commonDoubts.filter(doubt => doubt.subject === activeSubjectTab);

  const bgColor = isDarkMode ? "bg-transparent" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-transparent" : "bg-white";
  const textColor = isDarkMode ? "text-white" : "text-gray-800";
  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-200";
  const inputBg = isDarkMode ? "bg-white text-black" : "bg-white";
  const modalBg = isDarkMode ? "bg-transparent" : "bg-white";

  return (
    <div className={`min-h-screen p-4 ${bgColor} ${textColor}`}>
      <div className="max-w-6xl mx-auto">
        {/* <h1 className="text-3xl font-bold text-center mb-6">Doubt Solver</h1> */}
        
        <div className={`${cardBg}   p-4 mb-6 ${borderColor} `}>
          <h2 className="text-xl font-bold mb-3 text-center">Submit Your Doubt</h2>

          {submitted && (
            <div className="mb-3 p-2 bg-green-100 text-green-700 rounded-lg text-sm">
              Doubt submitted successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full border ${borderColor} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${inputBg}`}
                  placeholder="Enter your doubt title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Class</label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className={`w-full border ${borderColor} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${inputBg}`}
                  required
                >
                  <option value="">Select Class</option>
                  {/* <option value="Class 6">Class 6</option>
                  <option value="Class 7">Class 7</option>
                  <option value="Class 8">Class 8</option> */}
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={`w-full border ${borderColor} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${inputBg}`}
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full border ${borderColor} rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 ${inputBg}`}
                  placeholder="Describe your doubt in detail..."
                  rows={2}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-medium"
            >
              Submit Doubt
            </button>
          </form>
        </div>
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveSubjectTab("All")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeSubjectTab === "All" 
                  ? "bg-blue-500 text-white" 
                  : `${isDarkMode ? "bg-transparent text-gray-300" : "bg-gray-200 text-gray-700"}`
              }`}
            >
              All Subjects
            </button>
            {subjects.map((subject) => (
              <button
                key={subject}
                onClick={() => setActiveSubjectTab(subject)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  activeSubjectTab === subject 
                    ? "bg-blue-500 text-white" 
                    : `${isDarkMode ? "bg-transparent text-gray-300" : "bg-gray-200 text-gray-700"}`
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>

        <div className={`${cardBg}  p-6 ${borderColor} `}>
          <h2 className="text-2xl font-bold mb-4 text-blue-600 border-b-2 border-blue-200 pb-2">
            {activeSubjectTab === "All" ? "All Doubts" : `${activeSubjectTab} Doubts`}
          </h2>
          
          {filteredDoubts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No doubts found for {activeSubjectTab}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoubts.map((doubt) => (
                <div
                  key={doubt.id}
                  className={`border ${borderColor} rounded-lg p-4 hover:shadow-md transition cursor-pointer ${
                    isDarkMode ? "bg-transparent hover:bg-gray-600" : "bg-gray-50 hover:bg-white"
                  }`}
                  onClick={() => openDoubtSolution(doubt)}
                >
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {doubt.title}
                  </h3>
                  <p className={`text-sm mb-2 line-clamp-2 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                    {doubt.description}
                  </p>
                  <div className="flex justify-between items-center text-xs">
                    <span className={isDarkMode ? "text-gray-400" : "text-gray-500"}>
                      {doubt.class}
                    </span>
                    <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded">
                      View Solution
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedDoubt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${modalBg} rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto ${textColor}`}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">
                  {selectedDoubt.title}
                </h2>
                <button
                  onClick={closeDoubtSolution}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="mb-4">
                <span className="inline-block bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium mr-2">
                  {selectedDoubt.subject}
                </span>
                <span className="inline-block bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium">
                  {selectedDoubt.class}
                </span>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Question:</h3>
                <p className={`p-4 rounded-lg ${isDarkMode ? "bg-gray-700" : "bg-gray-50"}`}>
                  {selectedDoubt.description}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Solution:</h3>
                <p className={`p-4 rounded-lg leading-relaxed ${isDarkMode ? "bg-blue-900" : "bg-blue-50"}`}>
                  {selectedDoubt.solution}
                </p>
              </div>

              <button
                onClick={closeDoubtSolution}
                className="w-full mt-6 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoubtPage;