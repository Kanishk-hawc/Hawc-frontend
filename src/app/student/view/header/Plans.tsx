// import { useState, useEffect } from "react";
// import { useAuth } from '../../../auth/AuthContext';
// // import { useHistory } from "react-router-dom";
// import PlanCard from "../components/PlanCard";
// import { getPlans } from "../lib/pricing";
// import ChemistryIcon from "./icons/chemistry.png";
// import PhysicsIcon from "./icons/physics.png";
// import MathIcon from "./icons/math.png";
// import BiologyIcon from "./icons/biology.png";
// import ZoologyIcon from "./icons/zoology.png";
// import LoginPanel from "../login";
// import Checkout from "./checkout_and_payment/Checkout";

// export default function Plans() {
//   const { isLoggedIn, login } = useAuth();
//   // const history = useHistory();
//   const [showLogin, setShowLogin] = useState(false);
//   const [planType, setPlanType] = useState<"stranded" | "premium">("stranded");
//   const [plans, setPlans] = useState(getPlans("IN", "stranded"));
//   const [isMobile, setIsMobile] = useState(false);
//   const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
//   const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
//   const [selectAll, setSelectAll] = useState(false);
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [selectedBoardGrade, ] = useState<string | null>("9th-cbse");
//   // const [activeTab, setActiveTab] = useState("9th-cbse");
//   const [expandedCardId, setExpandedCardId] = useState("");
//   const [showCheckout, setShowCheckout] = useState(false); 
//   useEffect(() => {
//     const isDark = document.documentElement.classList.contains('dark');
//     setIsDarkMode(isDark);
//     const observer = new MutationObserver((mutations) => {
//       mutations.forEach((mutation) => {
//         if (mutation.attributeName === 'class') {
//           const isDark = document.documentElement.classList.contains('dark');
//           setIsDarkMode(isDark);
//         }
//       });
//     });

//     observer.observe(document.documentElement, { attributes: true });

//     return () => observer.disconnect();
//   }, []);

//   useEffect(() => {
//     setPlans(getPlans("IN", planType));
//   }, [planType]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       setSelectedSubjects([]);
//       setSelectAll(false);
//       setSelectedPlanId(null);
//     }
//   }, [selectedBoardGrade]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       const isJee = selectedBoardGrade.includes("jee");
//       // const isNeet = selectedBoardGrade.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//         maxSubjects = isJee ? 3 : 4; 
//       }

//       setSelectAll(selectedSubjects.length === maxSubjects);
//     }
//   }, [selectedSubjects, selectedBoardGrade]);

//   const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     checkMobile();
//     window.addEventListener("resize", checkMobile);

//     return () => {
//       window.removeEventListener("resize", checkMobile);
//     };
//   }, []);

//   const handleLoginSuccess = (userData: any) => {
//     login(userData); 
//     setShowLogin(false);
//   };

//   const handlePlanTypeChange = (type: "stranded" | "premium") => {
//     setPlanType(type);
//     setSelectedPlanId(null);
//     setSelectedSubjects([]);
//     setSelectAll(false);
//     setExpandedCardId(""); 
//   };

//   const selectedPlan = selectedPlanId
//     ? plans.find((p) => p.id === selectedPlanId)
//     : null;

//   const toggleSubject = (subject: string) => {
//     if (selectedSubjects.includes(subject)) {
//       setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
//     } else {
//       const isJee = selectedBoardGrade?.includes("jee");
//       // const isNeet = selectedBoardGrade?.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade && (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th"))) {
//         maxSubjects = isJee ? 3 : 4; 
//       }

//       if (selectedSubjects.length < maxSubjects) {
//         setSelectedSubjects([...selectedSubjects, subject]);
//       }
//     }
//   };

//   const toggleSelectAll = () => {
//     if (!selectedBoardGrade) return;

//     const isJee = selectedBoardGrade.includes("jee");
//     const isNeet = selectedBoardGrade.includes("neet");

//     let maxSubjects = 3;
//     let availableSubjects = ["Chemistry", "Physics", "Maths"];

//     if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//       if (isJee) {
//         maxSubjects = 3;
//         availableSubjects = ["Chemistry", "Physics", "Maths"];
//       } else if (isNeet) {
//         maxSubjects = 4;
//         availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//       }
//     }

//     if (selectAll) {
//       setSelectedSubjects([]);
//     } else {
//       setSelectedSubjects(availableSubjects.slice(0, maxSubjects));
//     }
//     setSelectAll(!selectAll);
//   };

//   const handleSubjectHover = (subject: string | null) => {
//     setHoveredSubject(subject);
//   };

//   const getPeriodForDisplay = (planId: string) => {
//     if (planId.includes("day")) return "day";
//     if (planId.includes("year")) return "year";
//     return "month";
//   };

//   const calculateBasePrice = () => {
//     if (!selectedPlan || !selectedBoardGrade) return 0;
//     if (selectedPlan.price === 0) return 0;

//     const subjectCount = selectedSubjects.length;
//     const planId = selectedPlan.id;
//     const period = getPeriodForDisplay(planId);

//     if (planType === "stranded") {
//       if (period === "day") {
//         if (subjectCount === 1) return 199;
//         if (subjectCount === 2) return 249;
//         if (subjectCount === 3) return 399;
//         if (subjectCount === 4) return 499;
//         return 599; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 3499;
//         if (subjectCount === 2) return 4999;
//         if (subjectCount === 3) return 7999;
//         if (subjectCount === 4) return 9999;
//         return 11999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 34999;
//         if (subjectCount === 2) return 49999;
//         if (subjectCount === 3) return 79999;
//         if (subjectCount === 4) return 99999;
//         return 119999; 
//       }
//     } 

//     else if (planType === "premium") {
//       if (period === "day") {
//         if (subjectCount === 1) return 499;
//         if (subjectCount === 2) return 799;
//         if (subjectCount === 3) return 999;
//         if (subjectCount === 4) return 1299;
//         return 1499; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 9999;
//         if (subjectCount === 2) return 16999;
//         if (subjectCount === 3) return 19999;
//         if (subjectCount === 4) return 24999;
//         return 29999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 89999;
//         if (subjectCount === 2) return 149999;
//         if (subjectCount === 3) return 210000;
//         if (subjectCount === 4) return 249999;
//         return 299999; 
//       }
//     }

//     return 0;
//   };

//   const calculateTotalPrice = () => {
//     return calculateBasePrice();
//   };

//   const getSubjectPrices = () => {
//     if (!selectedPlan || !selectedBoardGrade) return {};

//     if (selectedPlan.price === 0) {
//       const prices: { [key: string]: number } = {};
//       selectedSubjects.forEach(subject => {
//         prices[subject] = 0;
//       });
//       return prices;
//     }

//     const subjectCount = selectedSubjects.length;
//     const basePrice = calculateBasePrice();

//     if (subjectCount === 1) {
//       return { [selectedSubjects[0]]: basePrice };
//     }

//     const prices: { [key: string]: number } = {};
//     const pricePerSubject = Math.floor(basePrice / subjectCount);

//     selectedSubjects.forEach((subject, index) => {
//       if (index === subjectCount - 1) {
//         prices[subject] = basePrice - (pricePerSubject * (subjectCount - 1));
//       } else {
//         prices[subject] = pricePerSubject;
//       }
//     });

//     return prices;
//   };

//   const handleCheckout = () => {
//     if (!selectedPlanId || !selectedPlan || selectedSubjects.length === 0 || !selectedBoardGrade) return;

//     const checkoutData = {
//       plan: {
//         id: selectedPlan.id,
//         name: selectedPlan.name,
//         price: calculateBasePrice(),
//         currency: selectedPlan.currency,
//         period: getPeriodForDisplay(selectedPlan.id),
//       },
//       subjects: selectedSubjects,
//       subjectPrices: getSubjectPrices(),
//       totalPrice: calculateTotalPrice(),
//       boardGrade: selectedBoardGrade,
//     };

//     sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData));
//     setShowCheckout(true); 
//   };

//   const handlePlanSelection = (planId: string) => {
//     if (!selectedBoardGrade) return;

//     setSelectedPlanId(planId);
//     const isJee = selectedBoardGrade.includes("jee");
//     const isNeet = selectedBoardGrade.includes("neet");

//     if (selectedBoardGrade.includes("9th") || selectedBoardGrade.includes("10th")) {
//       setSelectedSubjects(["Chemistry", "Physics", "Maths"]);
//     } else if (isJee) {
//       setSelectedSubjects(["Chemistry", "Physics", "Maths"]);
//     } else if (isNeet) {
//       setSelectedSubjects(["Chemistry", "Physics", "Biology", "Zoology"]);
//     }
//   };
//   const isHigherGrade = selectedBoardGrade ? (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) : false;
//   const isJee = selectedBoardGrade ? selectedBoardGrade.includes("jee") : false;
//   const isNeet = selectedBoardGrade ? selectedBoardGrade.includes("neet") : false;
//   let maxSubjects = 3; 
//   let availableSubjects = ["Chemistry", "Physics", "Maths"];

//   if (isHigherGrade) {
//     if (isJee) {
//       maxSubjects = 3;
//       availableSubjects = ["Chemistry", "Physics", "Maths"];
//     } else if (isNeet) {
//       maxSubjects = 4;
//       availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//     }
//   }

//   return (
//     <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen relative mb-20 md:mb-5 ${
//       isDarkMode 
//         ? "bg-transparent" 
//         : "bg-white"
//     }`}>

//       <div className="flex justify-center items-center mt-10 mb-10 space-x-4">
//         {(["stranded", "premium"] as const).map((type) => (
//           <button
//             key={type}
//             onClick={() => handlePlanTypeChange(type)}
//             className={`px-4 py-2 rounded-2xl font-medium text-sm transition-colors ${
//               planType === type
//                 ? "bg-[#65c7f7] text-[#01486bfc]"
//                 : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
//             }`}
//           >
//             {type === "stranded" ? "Ads Free" : "Premium Model"}
//           </button>
//         ))}
//       </div>

//       <div className="flex flex-1">
//         <div className="flex-1 transition-all duration-300">
//           <div className={`p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 justify-items-center md:mb-20 mx-auto max-w-5xl ${
//             !isLoggedIn ? "blur-sm opacity-70" : ""
//           }`}>
//             {plans.map((p, i) => (
//               <div key={p.id} className="w-full flex justify-center">
//                 <PlanCard
//                   id={p.id}
//                   name={p.name}
//                   price={`${p.currency} ${p.price}`}
//                   originalPrice={p.originalPrice}
//                   discountText={p.discountText}
//                   period={getPeriodForDisplay(p.id)}
//                   perks={p.perks}
//                   popular={i === 2}
//                   onSelect={() => handlePlanSelection(p.id)}
//                   onCardClick={() => handlePlanSelection(p.id)}
//                   isSelected={selectedPlanId === p.id}
//                   type={getPlanType(p.name)}
//                   isMobile={isMobile}
//                   expandedCardId={expandedCardId}
//                   setExpandedCardId={setExpandedCardId}
//                 />
//               </div>
//             ))}
//           </div>

//           {!isLoggedIn && (
//             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//               <div className="relative z-10 bg-white dark:bg-[#000111] p-8 rounded-lg shadow-xl max-w-md w-full mx-4 pointer-events-auto">
//                 <h2 className={`text-2xl font-semibold mb-6 text-center ${
//                   isDarkMode ? "text-white" : "text-gray-800"
//                 }`}>
//                   Please Login to Select Plans
//                 </h2>
//                 <div className="text-center">
//                   <button
//                     onClick={() => setShowLogin(true)}
//                     className="w-52 py-3 bg-[#65c7f7] text-xl text-[#01486bfc] font-medium rounded-xl hover:bg-[#5ab5e0] transition-colors"
//                   >
//                     Login
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && (
//             <div className={`mx-auto mb-5 w-full max-w-4xl px-4 ${
//               !isLoggedIn ? "blur-sm opacity-70" : ""
//             }`}>
//               <h2 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-white" : "text-[#024a6d]"
//               }`}>
//                Choose Your Subjects
//               </h2>


//               <div className={`rounded-sm p-6 ${isDarkMode ? "bg-black" : "bg-gray-100"}`}>
//                 <div className="flex justify-between items-center mb-6">
//                                <h3 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-[#024a6d]" : "text-[#024a6d]"
//               }`}>
//                 Select Your <span className="text-[14px] text-[#65c7f7]">({selectedSubjects.length}/{maxSubjects} Subjects)</span>
//               </h3>
//                   {availableSubjects.length > 1 && (
//                     <div 
//                       className="flex items-center cursor-pointer"
//                       onClick={toggleSelectAll}
//                     >
//                       <span className={`text-sm font-semibold mr-2 ${
//                         isDarkMode ? "text-white" : "text-gray-800"
//                       }`}>Select All</span>
//                       <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//                         selectAll ? 'bg-[#65c7f7] border-[#65c7f7]' : isDarkMode ? 'border-white' : 'border-gray-600'
//                       }`}>
//                         {selectAll && (
//                           <svg className="w-3 h-3 text-white stroke-[#01486bfc]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//                           </svg>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className={`grid ${availableSubjects.length > 3 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-4 max-w-${availableSubjects.length > 3 ? '4xl' : 'xl'} mx-auto`}>
//                   {availableSubjects.map((subject) => (
//                     <SubjectCard
//                       key={subject}
//                       title={subject}
//                       icon={
//                         subject === "Chemistry" ? ChemistryIcon :
//                         subject === "Physics" ? PhysicsIcon :
//                         subject === "Maths" ? MathIcon :
//                         subject === "Biology" ? BiologyIcon :
//                         ZoologyIcon
//                       }
//                       isSelected={selectedSubjects.includes(subject)}
//                       onClick={() => toggleSubject(subject)}
//                       isHovered={hoveredSubject === subject}
//                       onHover={() => handleSubjectHover(subject)}
//                       onLeave={() => handleSubjectHover(null)}
//                       isDarkMode={isDarkMode}
//                     />
//                   ))}
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && selectedSubjects.length > 0 && selectedPlan && (
//             <div className={`text-center ${!isLoggedIn ? "blur-sm opacity-70" : ""}`}>
//               <div className={`text-lg font-bold ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-800"
//               }`}>
//                 Total Price: {selectedPlan.currency} {calculateTotalPrice()}
//               </div>

//               <div className={`text-lg mt-1 ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-500"
//               }`}>
//                 {selectedPlan.name} × {selectedSubjects.length} subject
//                 {selectedSubjects.length > 1 ? "s" : ""} (
//                 {selectedSubjects.length === 1 && "Single subject pricing"}
//                 {selectedSubjects.length === 2 && "Dual subjects pricing"}
//                 {selectedSubjects.length === 3 && "Three subjects pricing"}
//                 {selectedSubjects.length === 4 && "Four subjects pricing"}
//                 {selectedSubjects.length === 5 && "All subjects pricing"})
//               </div>

//               <div className="mt-4 text-center mb-5">
//                 <button
//                   onClick={handleCheckout}
//                   disabled={selectedSubjects.length === 0}
//                   className={`px-8 py-3 rounded-xl font-bold text-sm transition-colors ${
//                     selectedSubjects.length === 0
//                       ? "bg-gray-400 cursor-not-allowed"
//                       : "bg-[#65c7f7] hover:bg-[#65c7f7] text-[#01486bfc]"
//                   }`}
//                 >
//                   {selectedSubjects.length > 0 && selectedPlan
//                     ? `Continue to Checkout (${
//                         selectedPlan.currency
//                       } ${calculateTotalPrice()})`
//                     : "Continue to Checkout"}
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>

//         {showLogin && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowLogin(false)}></div>
//             <div className="relative z-50">
//               <LoginPanel
//                 isOpen={showLogin}
//                 onClose={() => setShowLogin(false)}
//                 onLoginSuccess={handleLoginSuccess}
//               />
//             </div>
//           </div>
//         )}

//         {showCheckout && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCheckout(false)}></div>
//             <div className="relative z-50">
//               <Checkout
//                 isOpen={showCheckout}
//                 onClose={() => setShowCheckout(false)}
//               />
//             </div>
//           </div>
//         )}
//       </div>

//     </div>
//   );

//   function SubjectCard({
//     title,
//     icon,
//     isSelected = false,
//     onClick,
//     // isHovered = false,
//     onHover,
//     onLeave,
//     isDarkMode,
//   }: {
//     title: string;
//     icon: string;
//     isSelected?: boolean;
//     onClick: () => void;
//     isHovered?: boolean;
//     onHover: () => void;
//     onLeave: () => void;
//     isDarkMode: boolean;
//   }) {
//     return (
//       <div
//         className={`relative rounded-sm p-4 border-2 shadow-sm transition-all duration-300 cursor-pointer h-32 flex flex-col items-center justify-center ${
//           isSelected 
//             ? "bg-[#65c7f7] border-[#65c7f7]" 
//             : "bg-[#9db2c7] border-gray-200"
//         }`}
//         onClick={onClick}
//         onMouseEnter={onHover}
//         onMouseLeave={onLeave}
//       >
//         <div className="absolute top-3 right-3">
//           <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//             isSelected 
//               ? 'bg-white border-white' 
//               : isDarkMode 
//                 ? 'border-gray-400' 
//                 : 'border-gray-500'
//           }`}>
//             {isSelected && (
//               <svg className="w-3 h-3 text-[#65c7f7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//               </svg>
//             )}
//           </div>
//         </div>

//         <div className="w-12 h-12 mb-2 transition-transform duration-300 transform hover:scale-110 flex items-center justify-center">
//           <img
//             src={icon}
//             alt={title}
//             className="w-full h-full object-contain"
//           />
//         </div>
//         <h3 className={`text-sm font-semibold text-center ${
//           isSelected ? "text-white" : "text-[#024a6d]"
//         }`}>
//           {title}
//         </h3>
//       </div>
//     );
//   }

//   function getPlanType(name: string): string {
//     if (name.toLowerCase().includes("free")) return "Intro";
//     if (name.toLowerCase().includes("day pass")) return "Experience";
//     if (name.toLowerCase().includes("stranded")) return "Essential";
//     if (name.toLowerCase().includes("premium")) return "Premium";
//     return "";
//   }
// }

// export type Plan = {
//   id: string;
//   name: string;
//   price: number;
//   currency: string;
//   perks: string[];
// };







// import { useState, useEffect } from "react";
// import { useAuth } from '../../../auth/AuthContext';
// // import { useHistory } from "react-router-dom";
// import PlanCard from "../components/PlanCard";
// import { getPlans } from "../lib/pricing";
// import ChemistryIcon from "./icons/chemistry.png";
// import PhysicsIcon from "./icons/physics.png";
// import MathIcon from "./icons/math.png";
// import BiologyIcon from "./icons/biology.png";
// import ZoologyIcon from "./icons/zoology.png";
// import LoginPanel from "../login";
// import Checkout from "./checkout_and_payment/Checkout";

// export default function Plans() {
//   const { isLoggedIn, login } = useAuth();
//   // const history = useHistory();
//   const [showLogin, setShowLogin] = useState(false);
//   const [planType, setPlanType] = useState<"stranded" | "premium">("stranded");
//   const [plans, setPlans] = useState(getPlans("IN", "stranded"));
//   const [isMobile, setIsMobile] = useState(false);
//   const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
//   const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
//   const [selectAll, setSelectAll] = useState(false);
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [selectedBoardGrade, ] = useState<string | null>("9th-cbse");
//   // const [activeTab, setActiveTab] = useState("9th-cbse");
//   const [expandedCardId, setExpandedCardId] = useState("");
//   const [showCheckout, setShowCheckout] = useState(false); 

//   // Subject to ID mapping
//   const subjectIdMap: { [key: string]: string } = {
//     "Chemistry": "16",
//     "Physics": "15", 
//     "Maths": "15", // Changed from Maths to Biology
//     "Biology": "17",
//     "Zoology": "17"
//   };

//   useEffect(() => {
//     const isDark = document.documentElement.classList.contains('dark');
//     setIsDarkMode(isDark);
//     const observer = new MutationObserver((mutations) => {
//       mutations.forEach((mutation) => {
//         if (mutation.attributeName === 'class') {
//           const isDark = document.documentElement.classList.contains('dark');
//           setIsDarkMode(isDark);
//         }
//       });
//     });

//     observer.observe(document.documentElement, { attributes: true });

//     return () => observer.disconnect();
//   }, []);

//   useEffect(() => {
//     setPlans(getPlans("IN", planType));
//   }, [planType]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       setSelectedSubjects([]);
//       setSelectAll(false);
//       setSelectedPlanId(null);
//     }
//   }, [selectedBoardGrade]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       const isJee = selectedBoardGrade.includes("jee");
//       // const isNeet = selectedBoardGrade.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//         maxSubjects = isJee ? 3 : 4; 
//       }

//       setSelectAll(selectedSubjects.length === maxSubjects);
//     }
//   }, [selectedSubjects, selectedBoardGrade]);

//   const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     checkMobile();
//     window.addEventListener("resize", checkMobile);

//     return () => {
//       window.removeEventListener("resize", checkMobile);
//     };
//   }, []);

//   const handleLoginSuccess = (userData: any) => {
//     login(userData); 
//     setShowLogin(false);
//   };

//   const handlePlanTypeChange = (type: "stranded" | "premium") => {
//     setPlanType(type);
//     setSelectedPlanId(null);
//     setSelectedSubjects([]);
//     setSelectAll(false);
//     setExpandedCardId(""); 
//   };

//   const selectedPlan = selectedPlanId
//     ? plans.find((p) => p.id === selectedPlanId)
//     : null;

//   const toggleSubject = (subject: string) => {
//     if (selectedSubjects.includes(subject)) {
//       setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
//     } else {
//       const isJee = selectedBoardGrade?.includes("jee");
//       // const isNeet = selectedBoardGrade?.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade && (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th"))) {
//         maxSubjects = isJee ? 3 : 4; 
//       }

//       if (selectedSubjects.length < maxSubjects) {
//         setSelectedSubjects([...selectedSubjects, subject]);
//       }
//     }
//   };

//   const toggleSelectAll = () => {
//     if (!selectedBoardGrade) return;

//     const isJee = selectedBoardGrade.includes("jee");
//     const isNeet = selectedBoardGrade.includes("neet");

//     let maxSubjects = 3;
//     let availableSubjects = ["Chemistry", "Physics", "Biology"]; 

//     if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//       if (isJee) {
//         maxSubjects = 3;
//         availableSubjects = ["Chemistry", "Physics", "Biology"]; 
//       } else if (isNeet) {
//         maxSubjects = 4;
//         availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//       }
//     }

//     if (selectAll) {
//       setSelectedSubjects([]);
//     } else {
//       setSelectedSubjects(availableSubjects.slice(0, maxSubjects));
//     }
//     setSelectAll(!selectAll);
//   };

//   const handleSubjectHover = (subject: string | null) => {
//     setHoveredSubject(subject);
//   };

//   const getPeriodForDisplay = (planId: string) => {
//     if (planId.includes("day")) return "day";
//     if (planId.includes("year")) return "year";
//     return "month";
//   };

//   const calculateBasePrice = () => {
//     if (!selectedPlan || !selectedBoardGrade) return 0;
//     if (selectedPlan.price === 0) return 0;

//     const subjectCount = selectedSubjects.length;
//     const planId = selectedPlan.id;
//     const period = getPeriodForDisplay(planId);

//     if (planType === "stranded") {
//       if (period === "day") {
//         if (subjectCount === 1) return 199;
//         if (subjectCount === 2) return 249;
//         if (subjectCount === 3) return 399;
//         if (subjectCount === 4) return 499;
//         return 599; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 3499;
//         if (subjectCount === 2) return 4999;
//         if (subjectCount === 3) return 7999;
//         if (subjectCount === 4) return 9999;
//         return 11999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 34999;
//         if (subjectCount === 2) return 49999;
//         if (subjectCount === 3) return 79999;
//         if (subjectCount === 4) return 99999;
//         return 119999; 
//       }
//     } 

//     else if (planType === "premium") {
//       if (period === "day") {
//         if (subjectCount === 1) return 499;
//         if (subjectCount === 2) return 799;
//         if (subjectCount === 3) return 999;
//         if (subjectCount === 4) return 1299;
//         return 1499; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 9999;
//         if (subjectCount === 2) return 16999;
//         if (subjectCount === 3) return 19999;
//         if (subjectCount === 4) return 24999;
//         return 29999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 89999;
//         if (subjectCount === 2) return 149999;
//         if (subjectCount === 3) return 210000;
//         if (subjectCount === 4) return 249999;
//         return 299999; 
//       }
//     }

//     return 0;
//   };

//   const calculateTotalPrice = () => {
//     return calculateBasePrice();
//   };

//   const getSubjectPrices = () => {
//     if (!selectedPlan || !selectedBoardGrade) return {};

//     if (selectedPlan.price === 0) {
//       const prices: { [key: string]: number } = {};
//       selectedSubjects.forEach(subject => {
//         prices[subject] = 0;
//       });
//       return prices;
//     }

//     const subjectCount = selectedSubjects.length;
//     const basePrice = calculateBasePrice();

//     if (subjectCount === 1) {
//       return { [selectedSubjects[0]]: basePrice };
//     }

//     const prices: { [key: string]: number } = {};
//     const pricePerSubject = Math.floor(basePrice / subjectCount);

//     selectedSubjects.forEach((subject, index) => {
//       if (index === subjectCount - 1) {
//         prices[subject] = basePrice - (pricePerSubject * (subjectCount - 1));
//       } else {
//         prices[subject] = pricePerSubject;
//       }
//     });

//     return prices;
//   };

//   // Function to get academic master IDs as comma separated string
//   const getAcademicMasterIds = () => {
//     const ids = selectedSubjects.map(subject => subjectIdMap[subject] || "");
//     return ids.filter(id => id).join(",");
//   };

//   const handleCheckout = () => {
//     if (!selectedPlanId || !selectedPlan || selectedSubjects.length === 0 || !selectedBoardGrade) return;

//     const checkoutData = {
//       plan: {
//         id: selectedPlan.id,
//         name: selectedPlan.name,
//         price: calculateBasePrice(),
//         currency: selectedPlan.currency,
//         period: getPeriodForDisplay(selectedPlan.id),
//       },
//       subjects: selectedSubjects,
//       subjectPrices: getSubjectPrices(),
//       totalPrice: calculateTotalPrice(),
//       boardGrade: selectedBoardGrade,
//       academicMasterIds: getAcademicMasterIds() 
//     };

//     sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData));
//     setShowCheckout(true); 
//   };

//   const handlePlanSelection = (planId: string) => {
//     if (!selectedBoardGrade) return;

//     setSelectedPlanId(planId);
//     const isJee = selectedBoardGrade.includes("jee");
//     const isNeet = selectedBoardGrade.includes("neet");

//     if (selectedBoardGrade.includes("9th") || selectedBoardGrade.includes("10th")) {
//       setSelectedSubjects(["Chemistry", "Physics", "Biology"]); 
//     } else if (isJee) {
//       setSelectedSubjects(["Chemistry", "Physics", "Biology"]); 
//     } else if (isNeet) {
//       setSelectedSubjects(["Chemistry", "Physics", "Biology", "Zoology"]);
//     }
//   };

//   const isHigherGrade = selectedBoardGrade ? (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) : false;
//   const isJee = selectedBoardGrade ? selectedBoardGrade.includes("jee") : false;
//   const isNeet = selectedBoardGrade ? selectedBoardGrade.includes("neet") : false;
//   let maxSubjects = 3; 
//   let availableSubjects = ["Chemistry", "Physics", "Biology"]; 

//   if (isHigherGrade) {
//     if (isJee) {
//       maxSubjects = 3;
//       availableSubjects = ["Chemistry", "Physics", "Biology"]; 
//     } else if (isNeet) {
//       maxSubjects = 4;
//       availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//     }
//   }

//   return (
//     <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen relative mb-20 md:mb-5 ${
//       isDarkMode 
//         ? "bg-transparent" 
//         : "bg-white"
//     }`}>

//       <div className="flex justify-center items-center mt-10 mb-10 space-x-4">
//         {(["stranded", "premium"] as const).map((type) => (
//           <button
//             key={type}
//             onClick={() => handlePlanTypeChange(type)}
//             className={`px-4 py-2 rounded-2xl font-medium text-sm transition-colors ${
//               planType === type
//                 ? "bg-[#65c7f7] text-[#01486bfc]"
//                 : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
//             }`}
//           >
//             {type === "stranded" ? "Ads Free" : "Premium Model"}
//           </button>
//         ))}
//       </div>

//       <div className="flex flex-1">
//         <div className="flex-1 transition-all duration-300">
//           <div className={`p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 justify-items-center md:mb-20 mx-auto max-w-5xl ${
//             !isLoggedIn ? "blur-sm opacity-70" : ""
//           }`}>
//             {plans.map((p, i) => (
//               <div key={p.id} className="w-full flex justify-center">
//                 <PlanCard
//                   id={p.id}
//                   name={p.name}
//                   price={`${p.currency} ${p.price}`}
//                   originalPrice={p.originalPrice}
//                   discountText={p.discountText}
//                   period={getPeriodForDisplay(p.id)}
//                   perks={p.perks}
//                   popular={i === 2}
//                   onSelect={() => handlePlanSelection(p.id)}
//                   onCardClick={() => handlePlanSelection(p.id)}
//                   isSelected={selectedPlanId === p.id}
//                   type={getPlanType(p.name)}
//                   isMobile={isMobile}
//                   expandedCardId={expandedCardId}
//                   setExpandedCardId={setExpandedCardId}
//                 />
//               </div>
//             ))}
//           </div>

//           {!isLoggedIn && (
//             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//               <div className="relative z-10 bg-white dark:bg-[#000111] p-8 rounded-lg shadow-xl max-w-md w-full mx-4 pointer-events-auto">
//                 <h2 className={`text-2xl font-semibold mb-6 text-center ${
//                   isDarkMode ? "text-white" : "text-gray-800"
//                 }`}>
//                   Please Login to Select Plans
//                 </h2>
//                 <div className="text-center">
//                   <button
//                     onClick={() => setShowLogin(true)}
//                     className="w-52 py-3 bg-[#65c7f7] text-xl text-[#01486bfc] font-medium rounded-xl hover:bg-[#5ab5e0] transition-colors"
//                   >
//                     Login
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && (
//             <div className={`mx-auto mb-5 w-full max-w-4xl px-4 ${
//               !isLoggedIn ? "blur-sm opacity-70" : ""
//             }`}>
//               <h2 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-white" : "text-[#024a6d]"
//               }`}>
//                Choose Your Subjects
//               </h2>


//               <div className={`rounded-sm p-6 ${isDarkMode ? "bg-black" : "bg-gray-100"}`}>
//                 <div className="flex justify-between items-center mb-6">
//                                <h3 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-[#024a6d]" : "text-[#024a6d]"
//               }`}>
//                 Select Your <span className="text-[14px] text-[#65c7f7]">({selectedSubjects.length}/{maxSubjects} Subjects)</span>
//               </h3>
//                   {availableSubjects.length > 1 && (
//                     <div 
//                       className="flex items-center cursor-pointer"
//                       onClick={toggleSelectAll}
//                     >
//                       <span className={`text-sm font-semibold mr-2 ${
//                         isDarkMode ? "text-white" : "text-gray-800"
//                       }`}>Select All</span>
//                       <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//                         selectAll ? 'bg-[#65c7f7] border-[#65c7f7]' : isDarkMode ? 'border-white' : 'border-gray-600'
//                       }`}>
//                         {selectAll && (
//                           <svg className="w-3 h-3 text-white stroke-[#01486bfc]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//                           </svg>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className={`grid ${availableSubjects.length > 3 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-4 max-w-${availableSubjects.length > 3 ? '4xl' : 'xl'} mx-auto`}>
//                   {availableSubjects.map((subject) => (
//                     <SubjectCard
//                       key={subject}
//                       title={subject}
//                       icon={
//                         subject === "Chemistry" ? ChemistryIcon :
//                         subject === "Physics" ? PhysicsIcon :
//                         subject === "Biology" ? BiologyIcon : 
//                         subject === "Zoology" ? ZoologyIcon :
//                         MathIcon 
//                       }
//                       isSelected={selectedSubjects.includes(subject)}
//                       onClick={() => toggleSubject(subject)}
//                       isHovered={hoveredSubject === subject}
//                       onHover={() => handleSubjectHover(subject)}
//                       onLeave={() => handleSubjectHover(null)}
//                       isDarkMode={isDarkMode}
//                     />
//                   ))}
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && selectedSubjects.length > 0 && selectedPlan && (
//             <div className={`text-center ${!isLoggedIn ? "blur-sm opacity-70" : ""}`}>
//               <div className={`text-lg font-bold ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-800"
//               }`}>
//                 Total Price: {selectedPlan.currency} {calculateTotalPrice()}
//               </div>

//               <div className={`text-lg mt-1 ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-500"
//               }`}>
//                 {selectedPlan.name} × {selectedSubjects.length} subject
//                 {selectedSubjects.length > 1 ? "s" : ""} (
//                 {selectedSubjects.length === 1 && "Single subject pricing"}
//                 {selectedSubjects.length === 2 && "Dual subjects pricing"}
//                 {selectedSubjects.length === 3 && "Three subjects pricing"}
//                 {selectedSubjects.length === 4 && "Four subjects pricing"}
//                 {selectedSubjects.length === 5 && "All subjects pricing"})
//               </div>

//               <div className="mt-4 text-center mb-5">
//                 <button
//                   onClick={handleCheckout}
//                   disabled={selectedSubjects.length === 0}
//                   className={`px-8 py-3 rounded-xl font-bold text-sm transition-colors ${
//                     selectedSubjects.length === 0
//                       ? "bg-gray-400 cursor-not-allowed"
//                       : "bg-[#65c7f7] hover:bg-[#65c7f7] text-[#01486bfc]"
//                   }`}
//                 >
//                   {selectedSubjects.length > 0 && selectedPlan
//                     ? `Continue to Checkout (${
//                         selectedPlan.currency
//                       } ${calculateTotalPrice()})`
//                     : "Continue to Checkout"}
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>

//         {showLogin && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowLogin(false)}></div>
//             <div className="relative z-50">
//               <LoginPanel
//                 isOpen={showLogin}
//                 onClose={() => setShowLogin(false)}
//                 onLoginSuccess={handleLoginSuccess}
//               />
//             </div>
//           </div>
//         )}

//         {showCheckout && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCheckout(false)}></div>
//             <div className="relative z-50">
//               <Checkout
//                 isOpen={showCheckout}
//                 onClose={() => setShowCheckout(false)}
//               />
//             </div>
//           </div>
//         )}
//       </div>

//     </div>
//   );

//   function SubjectCard({
//     title,
//     icon,
//     isSelected = false,
//     onClick,
//     // isHovered = false,
//     onHover,
//     onLeave,
//     isDarkMode,
//   }: {
//     title: string;
//     icon: string;
//     isSelected?: boolean;
//     onClick: () => void;
//     isHovered?: boolean;
//     onHover: () => void;
//     onLeave: () => void;
//     isDarkMode: boolean;
//   }) {
//     return (
//       <div
//         className={`relative rounded-sm p-4 border-2 shadow-sm transition-all duration-300 cursor-pointer h-32 flex flex-col items-center justify-center ${
//           isSelected 
//             ? "bg-[#65c7f7] border-[#65c7f7]" 
//             : "bg-[#9db2c7] border-gray-200"
//         }`}
//         onClick={onClick}
//         onMouseEnter={onHover}
//         onMouseLeave={onLeave}
//       >
//         <div className="absolute top-3 right-3">
//           <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//             isSelected 
//               ? 'bg-white border-white' 
//               : isDarkMode 
//                 ? 'border-gray-400' 
//                 : 'border-gray-500'
//           }`}>
//             {isSelected && (
//               <svg className="w-3 h-3 text-[#65c7f7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//               </svg>
//             )}
//           </div>
//         </div>

//         <div className="w-12 h-12 mb-2 transition-transform duration-300 transform hover:scale-110 flex items-center justify-center">
//           <img
//             src={icon}
//             alt={title}
//             className="w-full h-full object-contain"
//           />
//         </div>
//         <h3 className={`text-sm font-semibold text-center ${
//           isSelected ? "text-white" : "text-[#024a6d]"
//         }`}>
//           {title}
//         </h3>
//       </div>
//     );
//   }

//   function getPlanType(name: string): string {
//     if (name.toLowerCase().includes("free")) return "Intro";
//     if (name.toLowerCase().includes("day pass")) return "Experience";
//     if (name.toLowerCase().includes("stranded")) return "Essential";
//     if (name.toLowerCase().includes("premium")) return "Premium";
//     return "";
//   }
// }

// export type Plan = {
//   id: string;
//   name: string;
//   price: number;
//   currency: string;
//   perks: string[];
// };






// import { useState, useEffect } from "react";
// import { useAuth } from '../../../auth/AuthContext';
// // import { useHistory } from "react-router-dom";
// import PlanCard from "../components/PlanCard";
// import { getPlans } from "../lib/pricing";
// import ChemistryIcon from "./icons/chemistry.png";
// import PhysicsIcon from "./icons/physics.png";
// import MathIcon from "./icons/math.png";
// import BiologyIcon from "./icons/biology.png";
// import ZoologyIcon from "./icons/zoology.png";
// import LoginPanel from "../login";
// import Checkout from "./checkout_and_payment/Checkout";

// export default function Plans() {
//   const { isLoggedIn, login } = useAuth();
//   // const history = useHistory();
//   const [showLogin, setShowLogin] = useState(false);
//   const [planType, setPlanType] = useState<"stranded" | "premium">("stranded");
//   const [plans, setPlans] = useState(getPlans("IN", "stranded"));
//   const [isMobile, setIsMobile] = useState(false);
//   const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
//   const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
//   const [selectAll, setSelectAll] = useState(true); // Default to true
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const [selectedBoardGrade, ] = useState<string | null>("11th-cbse"); // Default to 11th-cbse
//   // const [activeTab, setActiveTab] = useState("11th-cbse");
//   const [expandedCardId, setExpandedCardId] = useState("");
//   const [showCheckout, setShowCheckout] = useState(false); 

//   // Subject to ID mapping
//   const subjectIdMap: { [key: string]: string } = {
//     "Chemistry": "16",
//     "Physics": "15", 
//     "Maths": "15", // Changed from Maths to Biology
//     "Biology": "17",
//     "Zoology": "17"
//   };

//   useEffect(() => {
//     const isDark = document.documentElement.classList.contains('dark');
//     setIsDarkMode(isDark);
//     const observer = new MutationObserver((mutations) => {
//       mutations.forEach((mutation) => {
//         if (mutation.attributeName === 'class') {
//           const isDark = document.documentElement.classList.contains('dark');
//           setIsDarkMode(isDark);
//         }
//       });
//     });

//     observer.observe(document.documentElement, { attributes: true });

//     return () => observer.disconnect();
//   }, []);

//   useEffect(() => {
//     setPlans(getPlans("IN", planType));
//   }, [planType]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       // Set default subjects for 11th CBSE
//       const defaultSubjects = ["Chemistry", "Physics", "Biology"];
//       setSelectedSubjects(defaultSubjects);
//       setSelectAll(true);
//       setSelectedPlanId(null);
//     }
//   }, [selectedBoardGrade]);

//   useEffect(() => {
//     if (selectedBoardGrade) {
//       const isJee = selectedBoardGrade.includes("jee");
//       // const isNeet = selectedBoardGrade.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//         maxSubjects = isJee ? 3 : 4; 
//         console.log(maxSubjects)

//       }

//       let availableSubjects = ["Chemistry", "Physics", "Biology"];
//       if (selectedBoardGrade.includes("neet")) {
//         availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//       }

//       const allSelected = availableSubjects.every(subject => 
//         selectedSubjects.includes(subject)
//       );
//       setSelectAll(allSelected);
//     }
//   }, [selectedSubjects, selectedBoardGrade]);

//   const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };

//     checkMobile();
//     window.addEventListener("resize", checkMobile);

//     return () => {
//       window.removeEventListener("resize", checkMobile);
//     };
//   }, []);

//   const handleLoginSuccess = (userData: any) => {
//     login(userData); 
//     setShowLogin(false);
//   };

//   const handlePlanTypeChange = (type: "stranded" | "premium") => {
//     setPlanType(type);
//     setSelectedPlanId(null);
//     // Keep default subjects for 11th CBSE
//     setSelectedSubjects(["Chemistry", "Physics", "Biology"]);
//     setSelectAll(true);
//     setExpandedCardId(""); 
//   };

//   const selectedPlan = selectedPlanId
//     ? plans.find((p) => p.id === selectedPlanId)
//     : null;

//   const toggleSubject = (subject: string) => {
//     if (selectedSubjects.includes(subject)) {
//       setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
//     } else {
//       const isJee = selectedBoardGrade?.includes("jee");
//       // const isNeet = selectedBoardGrade?.includes("neet");

//       let maxSubjects = 3; 
//       if (selectedBoardGrade && (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th"))) {
//         maxSubjects = isJee ? 3 : 4; 
//       }

//       if (selectedSubjects.length < maxSubjects) {
//         setSelectedSubjects([...selectedSubjects, subject]);
//       }
//     }
//   };

//   const toggleSelectAll = () => {
//     if (!selectedBoardGrade) return;

//     const isJee = selectedBoardGrade.includes("jee");
//     const isNeet = selectedBoardGrade.includes("neet");

//     let maxSubjects = 3;
//     let availableSubjects = ["Chemistry", "Physics", "Biology"]; 

//     if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
//       if (isJee) {
//         maxSubjects = 3;
//         availableSubjects = ["Chemistry", "Physics", "Biology"]; 
//       } else if (isNeet) {
//         maxSubjects = 4;
//         availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//       }
//     }

//     if (selectAll) {
//       setSelectedSubjects([]);
//     } else {
//       setSelectedSubjects(availableSubjects.slice(0, maxSubjects));
//     }
//   };

//   const handleSubjectHover = (subject: string | null) => {
//     setHoveredSubject(subject);
//   };

//   const getPeriodForDisplay = (planId: string) => {
//     if (planId.includes("day")) return "day";
//     if (planId.includes("year")) return "year";
//     return "month";
//   };

//   const calculateBasePrice = () => {
//     if (!selectedPlan || !selectedBoardGrade) return 0;
//     if (selectedPlan.price === 0) return 0;

//     const subjectCount = selectedSubjects.length;
//     const planId = selectedPlan.id;
//     const period = getPeriodForDisplay(planId);

//     if (planType === "stranded") {
//       if (period === "day") {
//         if (subjectCount === 1) return 199;
//         if (subjectCount === 2) return 249;
//         if (subjectCount === 3) return 399;
//         if (subjectCount === 4) return 499;
//         return 599; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 3499;
//         if (subjectCount === 2) return 4999;
//         if (subjectCount === 3) return 7999;
//         if (subjectCount === 4) return 9999;
//         return 11999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 34999;
//         if (subjectCount === 2) return 49999;
//         if (subjectCount === 3) return 79999;
//         if (subjectCount === 4) return 99999;
//         return 119999; 
//       }
//     } 

//     else if (planType === "premium") {
//       if (period === "day") {
//         if (subjectCount === 1) return 499;
//         if (subjectCount === 2) return 799;
//         if (subjectCount === 3) return 999;
//         if (subjectCount === 4) return 1299;
//         return 1499; 
//       } else if (period === "month") {
//         if (subjectCount === 1) return 9999;
//         if (subjectCount === 2) return 16999;
//         if (subjectCount === 3) return 19999;
//         if (subjectCount === 4) return 24999;
//         return 29999; 
//       } else if (period === "year") {
//         if (subjectCount === 1) return 89999;
//         if (subjectCount === 2) return 149999;
//         if (subjectCount === 3) return 210000;
//         if (subjectCount === 4) return 249999;
//         return 299999; 
//       }
//     }

//     return 0;
//   };

//   const calculateTotalPrice = () => {
//     return calculateBasePrice();
//   };

//   const getSubjectPrices = () => {
//     if (!selectedPlan || !selectedBoardGrade) return {};

//     if (selectedPlan.price === 0) {
//       const prices: { [key: string]: number } = {};
//       selectedSubjects.forEach(subject => {
//         prices[subject] = 0;
//       });
//       return prices;
//     }

//     const subjectCount = selectedSubjects.length;
//     const basePrice = calculateBasePrice();

//     if (subjectCount === 1) {
//       return { [selectedSubjects[0]]: basePrice };
//     }

//     const prices: { [key: string]: number } = {};
//     const pricePerSubject = Math.floor(basePrice / subjectCount);

//     selectedSubjects.forEach((subject, index) => {
//       if (index === subjectCount - 1) {
//         prices[subject] = basePrice - (pricePerSubject * (subjectCount - 1));
//       } else {
//         prices[subject] = pricePerSubject;
//       }
//     });

//     return prices;
//   };

//   const getAcademicMasterIds = () => {
//     const ids = selectedSubjects.map(subject => subjectIdMap[subject] || "");
//     return ids.filter(id => id).join(",");
//   };

//   const handleCheckout = () => {
//     if (!selectedPlanId || !selectedPlan || selectedSubjects.length === 0 || !selectedBoardGrade) return;

//     const checkoutData = {
//       plan: {
//         id: selectedPlan.id,
//         name: selectedPlan.name,
//         price: calculateBasePrice(),
//         currency: selectedPlan.currency,
//         period: getPeriodForDisplay(selectedPlan.id),
//       },
//       subjects: selectedSubjects,
//       subjectPrices: getSubjectPrices(),
//       totalPrice: calculateTotalPrice(),
//       boardGrade: selectedBoardGrade,
//       academicMasterIds: getAcademicMasterIds() 
//     };

//     sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData));
//     setShowCheckout(true); 
//   };

//   const handlePlanSelection = (planId: string) => {
//     if (!selectedBoardGrade) return;

//     setSelectedPlanId(planId);
//     const defaultSubjects = ["Chemistry", "Physics", "Biology"];
//     setSelectedSubjects(defaultSubjects);
//     setSelectAll(true);
//   };

//   const isHigherGrade = selectedBoardGrade ? (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) : false;
//   const isJee = selectedBoardGrade ? selectedBoardGrade.includes("jee") : false;
//   const isNeet = selectedBoardGrade ? selectedBoardGrade.includes("neet") : false;
//   let maxSubjects = 3; 
//   let availableSubjects = ["Chemistry", "Physics", "Biology"]; 

//   if (isHigherGrade) {
//     if (isJee) {
//       maxSubjects = 3;
//       availableSubjects = ["Chemistry", "Physics", "Biology"]; 
//       console.log(maxSubjects);
//     } else if (isNeet) {
//       maxSubjects = 4;
//       availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
//     }
//   }

//   return (
//     <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen relative mb-20 md:mb-5 ${
//       isDarkMode 
//         ? "bg-transparent" 
//         : "bg-white"
//     }`}>

//       <div className="flex justify-center items-center mt-10 mb-10 space-x-4">
//         {(["stranded", "premium"] as const).map((type) => (
//           <button
//             key={type}
//             onClick={() => handlePlanTypeChange(type)}
//             className={`px-4 py-2 rounded-2xl font-medium text-sm transition-colors ${
//               planType === type
//                 ? "bg-[#65c7f7] text-[#01486bfc]"
//                 : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
//             }`}
//           >
//             {type === "stranded" ? "Ads Free" : "Premium Model"}
//           </button>
//         ))}
//       </div>

//       <div className="flex flex-1">
//         <div className="flex-1 transition-all duration-300">
//           <div className={`p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 justify-items-center md:mb-20 mx-auto max-w-5xl ${
//             !isLoggedIn ? "blur-sm opacity-70" : ""
//           }`}>
//             {plans.map((p, i) => (
//               <div key={p.id} className="w-full flex justify-center">
//                 <PlanCard
//                   id={p.id}
//                   name={p.name}
//                   price={`${p.currency} ${p.price}`}
//                   originalPrice={p.originalPrice}
//                   discountText={p.discountText}
//                   period={getPeriodForDisplay(p.id)}
//                   perks={p.perks}
//                   popular={i === 2}
//                   onSelect={() => handlePlanSelection(p.id)}
//                   onCardClick={() => handlePlanSelection(p.id)}
//                   isSelected={selectedPlanId === p.id}
//                   type={getPlanType(p.name)}
//                   isMobile={isMobile}
//                   expandedCardId={expandedCardId}
//                   setExpandedCardId={setExpandedCardId}
//                 />
//               </div>
//             ))}
//           </div>

//           {!isLoggedIn && (
//             <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//               <div className="relative z-10 bg-white dark:bg-[#000111] p-8 rounded-lg shadow-xl max-w-md w-full mx-4 pointer-events-auto">
//                 <h2 className={`text-2xl font-semibold mb-6 text-center ${
//                   isDarkMode ? "text-white" : "text-gray-800"
//                 }`}>
//                   Please Login to Select Plans
//                 </h2>
//                 <div className="text-center">
//                   <button
//                     onClick={() => setShowLogin(true)}
//                     className="w-52 py-3 bg-[#65c7f7] text-xl text-[#01486bfc] font-medium rounded-xl hover:bg-[#5ab5e0] transition-colors"
//                   >
//                     Login
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && (
//             <div className={`mx-auto mb-5 w-full max-w-4xl px-4 ${
//               !isLoggedIn ? "blur-sm opacity-70" : ""
//             }`}>
//               <h2 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-white" : "text-[#024a6d]"
//               }`}>
//                Choose Your Subjects
//               </h2>


//               <div className={`rounded-sm p-6 ${isDarkMode ? "bg-black" : "bg-gray-100"}`}>
//                 <div className="flex justify-between items-center mb-6">
//                                <h3 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${
//                 isDarkMode ? "text-[#024a6d]" : "text-[#024a6d]"
//               }`}>
//                 Select Your <span className="text-[14px] text-[#65c7f7]">({selectedSubjects.length}/{maxSubjects} Subjects)</span>
//               </h3>
//                   {availableSubjects.length > 1 && (
//                     <div 
//                       className="flex items-center cursor-pointer"
//                       onClick={toggleSelectAll}
//                     >
//                       <span className={`text-sm font-semibold mr-2 ${
//                         isDarkMode ? "text-white" : "text-gray-800"
//                       }`}>Select All</span>
//                       <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//                         selectAll ? 'bg-[#65c7f7] border-[#65c7f7]' : isDarkMode ? 'border-white' : 'border-gray-600'
//                       }`}>
//                         {selectAll && (
//                           <svg className="w-3 h-3 text-white stroke-[#01486bfc]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//                           </svg>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                 </div>

//                 <div className={`grid ${availableSubjects.length > 3 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-4 max-w-${availableSubjects.length > 3 ? '4xl' : 'xl'} mx-auto`}>
//                   {availableSubjects.map((subject) => (
//                     <SubjectCard
//                       key={subject}
//                       title={subject}
//                       icon={
//                         subject === "Chemistry" ? ChemistryIcon :
//                         subject === "Physics" ? PhysicsIcon :
//                         subject === "Biology" ? BiologyIcon : 
//                         subject === "Zoology" ? ZoologyIcon :
//                         MathIcon 
//                       }
//                       isSelected={selectedSubjects.includes(subject)}
//                       onClick={() => toggleSubject(subject)}
//                       isHovered={hoveredSubject === subject}
//                       onHover={() => handleSubjectHover(subject)}
//                       onLeave={() => handleSubjectHover(null)}
//                       isDarkMode={isDarkMode}
//                     />
//                   ))}
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedPlanId && selectedSubjects.length > 0 && selectedPlan && (
//             <div className={`text-center ${!isLoggedIn ? "blur-sm opacity-70" : ""}`}>
//               <div className={`text-lg font-bold ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-800"
//               }`}>
//                 Total Price: {selectedPlan.currency} {calculateTotalPrice()}
//               </div>

//               <div className={`text-lg mt-1 ${
//                 isDarkMode ? "text-[#65c7f7]" : "text-gray-500"
//               }`}>
//                 {selectedPlan.name} × {selectedSubjects.length} subject
//                 {selectedSubjects.length > 1 ? "s" : ""} (
//                 {selectedSubjects.length === 1 && "Single subject pricing"}
//                 {selectedSubjects.length === 2 && "Dual subjects pricing"}
//                 {selectedSubjects.length === 3 && "Three subjects pricing"}
//                 {selectedSubjects.length === 4 && "Four subjects pricing"}
//                 {selectedSubjects.length === 5 && "All subjects pricing"})
//               </div>

//               <div className="mt-4 text-center mb-5">
//                 <button
//                   onClick={handleCheckout}
//                   disabled={selectedSubjects.length === 0}
//                   className={`px-8 py-3 rounded-xl font-bold text-sm transition-colors ${
//                     selectedSubjects.length === 0
//                       ? "bg-gray-400 cursor-not-allowed"
//                       : "bg-[#65c7f7] hover:bg-[#65c7f7] text-[#01486bfc]"
//                   }`}
//                 >
//                   {selectedSubjects.length > 0 && selectedPlan
//                     ? `Continue to Checkout (${
//                         selectedPlan.currency
//                       } ${calculateTotalPrice()})`
//                     : "Continue to Checkout"}
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>

//         {showLogin && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowLogin(false)}></div>
//             <div className="relative z-50">
//               <LoginPanel
//                 isOpen={showLogin}
//                 onClose={() => setShowLogin(false)}
//                 onLoginSuccess={handleLoginSuccess}
//               />
//             </div>
//           </div>
//         )}

//         {showCheckout && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center">
//             <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCheckout(false)}></div>
//             <div className="relative z-50">
//               <Checkout
//                 isOpen={showCheckout}
//                 onClose={() => setShowCheckout(false)}
//               />
//             </div>
//           </div>
//         )}
//       </div>

//     </div>
//   );

//   function SubjectCard({
//     title,
//     icon,
//     isSelected = false,
//     onClick,
//     // isHovered = false,
//     onHover,
//     onLeave,
//     isDarkMode,
//   }: {
//     title: string;
//     icon: string;
//     isSelected?: boolean;
//     onClick: () => void;
//     isHovered?: boolean;
//     onHover: () => void;
//     onLeave: () => void;
//     isDarkMode: boolean;
//   }) {
//     return (
//       <div
//         className={`relative rounded-sm p-4 border-2 shadow-sm transition-all duration-300 cursor-pointer h-32 flex flex-col items-center justify-center ${
//           isSelected 
//             ? "bg-[#65c7f7] border-[#65c7f7]" 
//             : "bg-[#9db2c7] border-gray-200"
//         }`}
//         onClick={onClick}
//         onMouseEnter={onHover}
//         onMouseLeave={onLeave}
//       >
//         <div className="absolute top-3 right-3">
//           <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//             isSelected 
//               ? 'bg-white border-white' 
//               : isDarkMode 
//                 ? 'border-gray-400' 
//                 : 'border-gray-500'
//           }`}>
//             {isSelected && (
//               <svg className="w-3 h-3 text-[#65c7f7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
//               </svg>
//             )}
//           </div>
//         </div>

//         <div className="w-12 h-12 mb-2 transition-transform duration-300 transform hover:scale-110 flex items-center justify-center">
//           <img
//             src={icon}
//             alt={title}
//             className="w-full h-full object-contain"
//           />
//         </div>
//         <h3 className={`text-sm font-semibold text-center ${
//           isSelected ? "text-white" : "text-[#024a6d]"
//         }`}>
//           {title}
//         </h3>
//       </div>
//     );
//   }

//   function getPlanType(name: string): string {
//     if (name.toLowerCase().includes("free")) return "Intro";
//     if (name.toLowerCase().includes("day pass")) return "Experience";
//     if (name.toLowerCase().includes("stranded")) return "Essential";
//     if (name.toLowerCase().includes("premium")) return "Premium";
//     return "";
//   }
// }

// export type Plan = {
//   id: string;
//   name: string;
//   price: number;
//   currency: string;
//   perks: string[];
// };



import { useState, useEffect } from "react";
import { useAuth } from '../../../auth/AuthContext';
import { useHistory } from "react-router-dom";
import PlanCard from "../components/PlanCard";
// import { getPlans } from "../lib/pricing";
import ChemistryIcon from "./icons/chemistry.png";
import PhysicsIcon from "./icons/physics.png";
import MathIcon from "./icons/math.png";
import BiologyIcon from "./icons/biology.png";
import ZoologyIcon from "./icons/zoology.png";
// import LoginPanel from "../login";
import Checkout from "./checkout_and_payment/Checkout";
import axios from "axios";

export default function Plans() {
  const { isLoggedIn, user } = useAuth();
  const history = useHistory();
  // const [showLogin, setShowLogin] = useState(false);
  const [planType, setPlanType] = useState<"stranded" | "premium">("stranded");
  const [plans, setPlans] = useState<any[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);
  const [selectAll, setSelectAll] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedBoardGrade,] = useState<string | null>("11th-cbse");
  // const [activeTab, setActiveTab] = useState("11th-cbse");
  const [expandedCardId, setExpandedCardId] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [hasActivePlan, setHasActivePlan] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiPlans, setApiPlans] = useState<any[]>([]);

  const subjectIdMap: { [key: string]: string } = {
    "Chemistry": "16",
    "Physics": "15",
    "Maths": "15",
    "Biology": "17",
    "Zoology": "17"
  };

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          setIsDarkMode(isDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const checkUserPlan = async () => {
      setLoading(true);
      console.log("Checking user plan... LoggedIn:", isLoggedIn);

      const fetchPublicPlans = async () => {
        try {
          console.log("Fetching public plans from https://lms.hawc.in/api/allplans");
          const publicResponse = await axios.get(`${import.meta.env.VITE_API_URL}/api/allplans`);
          console.log("Public plans response:", publicResponse.data);
          if (publicResponse.data.success && publicResponse.data.data.subscription_plans) {
            console.log("Setting API plans:", publicResponse.data.data.subscription_plans);
            setApiPlans(publicResponse.data.data.subscription_plans);
          }
        } catch (error) {
          console.error("Error fetching public plans:", error);
          // Fallback to HTTP if HTTPS fails
          try {
            console.log("Retrying with HTTP...");
            const publicResponseHTTP = await axios.get("http://lms.hawc.in/api/allplans");
            if (publicResponseHTTP.data.success && publicResponseHTTP.data.data.subscription_plans) {
              setApiPlans(publicResponseHTTP.data.data.subscription_plans);
            }
          } catch (retryError) {
            console.error("HTTP retry failed:", retryError);
          }
        }
      };

      if (!isLoggedIn || !user) {
        await fetchPublicPlans();
        setLoading(false);
        return;
      }

      try {
        const bearerToken = user.token;
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/student/allplans`,
          {
            headers: { Authorization: `Bearer ${bearerToken}` },
          }
        );

        if (response.data.success) {
          const apiData = response.data.data;
          const activeSub = apiData.active_subscription;
          const hasActive = activeSub && activeSub.is_active;

          if (hasActive) {
            setHasActivePlan(activeSub);
          } else {
            setHasActivePlan(null);
          }

          if (!hasActive) {
            if (apiData.subscription_plans && apiData.subscription_plans.length > 0) {
              setApiPlans(apiData.subscription_plans);
            } else {
              console.log("Logged in but no student specific plans found, falling back to public plans");
              await fetchPublicPlans();
            }
          }
        } else {
          setHasActivePlan(false);
          console.log("Student plans API success=false, falling back to public plans");
          await fetchPublicPlans();
        }
      } catch (error) {
        console.error("Error checking user plan:", error);
        setHasActivePlan(false);
        console.log("Error checking user plan, falling back to public plans");
        await fetchPublicPlans();
      } finally {
        setLoading(false);
      }
    };

    checkUserPlan();
  }, [isLoggedIn, user]);

  useEffect(() => {
    if (apiPlans.length > 0) {
      const subjectCount = selectedSubjects.length;
      const uiPlans = apiPlans.map((p: any) => {
        let priceStr = "0";
        let originalPriceStr = "0";

        if (subjectCount === 1) {
          priceStr = planType === 'stranded' ? p.amount_single_subjects_with_ad : p.amount_single_subjects_without_ad;
          originalPriceStr = p.amount_single_subjects_without_ad;
        } else if (subjectCount === 2) {
          priceStr = planType === 'stranded' ? p.amount_dual_subjects_with_ad : p.amount_dual_subjects_without_ad;
          originalPriceStr = p.amount_dual_subjects_without_ad;
        } else {
          // 3 or more subjects
          priceStr = planType === 'stranded' ? p.amount_all_subjects_with_ad : p.amount_all_subjects_without_ad;
          originalPriceStr = p.amount_all_subjects_without_ad;
        }

        return {
          id: String(p.id),
          name: p.title,
          price: parseFloat(priceStr),
          currency: p.currency === "INR" ? "₹" : p.currency,
          originalPrice: parseFloat(originalPriceStr),
          discountText: "",
          perks: [p.description, "Access to all subjects", "Live classes"],
          raw: p
        };
      });
      setPlans(uiPlans);

    }
  }, [planType, isLoggedIn, apiPlans, selectedSubjects]);

  useEffect(() => {
    if (selectedBoardGrade) {
      const defaultSubjects = ["Chemistry", "Physics", "Biology"];
      setSelectedSubjects(defaultSubjects);
      setSelectAll(true);
      setSelectedPlanId(null);
    }
  }, [selectedBoardGrade]);

  useEffect(() => {
    if (selectedBoardGrade) {
      // const isJee = selectedBoardGrade.includes("jee");
      // const isNeet = selectedBoardGrade.includes("neet");

      // const maxSubjects = 3; 
      // if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
      //   // maxSubjects = isJee ? 3 : 4;

      // }

      let availableSubjects = ["Chemistry", "Physics", "Biology"];
      if (selectedBoardGrade.includes("neet")) {
        availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
      }

      const allSelected = availableSubjects.every(subject =>
        selectedSubjects.includes(subject)
      );
      setSelectAll(allSelected);
    }
  }, [selectedSubjects, selectedBoardGrade]);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // const handleLoginSuccess = (userData: any) => {
  //   login(userData); 
  //   setShowLogin(false);
  // };

  const handlePlanTypeChange = (type: "stranded" | "premium") => {
    setPlanType(type);
    setSelectedPlanId(null);
    setSelectedSubjects(["Chemistry", "Physics", "Biology"]);
    setSelectAll(true);
    setExpandedCardId("");
  };

  const selectedPlan = selectedPlanId
    ? plans.find((p) => p.id === selectedPlanId)
    : null;

  const toggleSubject = (subject: string) => {
    if (selectedSubjects.includes(subject)) {
      setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
    } else {
      const isJee = selectedBoardGrade?.includes("jee");
      // const isNeet = selectedBoardGrade?.includes("neet");

      let maxSubjects = 3;
      if (selectedBoardGrade && (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th"))) {
        maxSubjects = isJee ? 3 : 4;
      }

      if (selectedSubjects.length < maxSubjects) {
        setSelectedSubjects([...selectedSubjects, subject]);
      }
    }
  };

  const toggleSelectAll = () => {
    if (!selectedBoardGrade) return;

    const isJee = selectedBoardGrade.includes("jee");
    const isNeet = selectedBoardGrade.includes("neet");

    let maxSubjects = 3;
    let availableSubjects = ["Chemistry", "Physics", "Biology"];

    if (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) {
      if (isJee) {
        maxSubjects = 3;
        availableSubjects = ["Chemistry", "Physics", "Biology"];
      } else if (isNeet) {
        maxSubjects = 4;
        availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
      }
    }

    if (selectAll) {
      setSelectedSubjects([]);
    } else {
      setSelectedSubjects(availableSubjects.slice(0, maxSubjects));
    }
  };

  const handleSubjectHover = (subject: string | null) => {
    setHoveredSubject(subject);
  };

  const getPeriodForDisplay = (planId: string) => {
    if (planId.includes("day")) return "day";
    if (planId.includes("year")) return "year";
    return "month";
  };

  const calculateBasePrice = () => {
    if (!selectedPlan || !selectedBoardGrade) return 0;
    if (selectedPlan.price === 0) return 0;
    if ((selectedPlan as any).raw) {
      const p = (selectedPlan as any).raw;
      const subjectCount = selectedSubjects.length;
      let priceStr = "0";

      if (planType === "stranded") {
        if (subjectCount === 1) priceStr = p.amount_single_subjects_with_ad;
        else if (subjectCount === 2) priceStr = p.amount_dual_subjects_with_ad;
        else priceStr = p.amount_all_subjects_with_ad;
      } else {
        if (subjectCount === 1) priceStr = p.amount_single_subjects_without_ad;
        else if (subjectCount === 2) priceStr = p.amount_dual_subjects_without_ad;
        else priceStr = p.amount_all_subjects_without_ad;
      }
      return parseFloat(priceStr);
    }



    return 0;
  };

  const calculateTotalPrice = () => {
    return calculateBasePrice();
  };


  const getAcademicMasterIds = () => {
    const ids = selectedSubjects.map(subject => subjectIdMap[subject] || "");
    return ids.filter(id => id).join(",");
  };

  const handleCheckout = () => {
    if (!selectedPlanId || !selectedPlan || selectedSubjects.length === 0 || !selectedBoardGrade) return;

    const checkoutData = {
      plan: {
        id: selectedPlan.id,
        name: selectedPlan.name,
        price: calculateBasePrice(),
        currency: selectedPlan.currency,
        period: getPeriodForDisplay(selectedPlan.id),
      },
      subjects: selectedSubjects,
      subjectPrices: {},
      totalPrice: calculateTotalPrice(),
      boardGrade: selectedBoardGrade,
      academicMasterIds: getAcademicMasterIds()
    };

    sessionStorage.setItem("checkoutData", JSON.stringify(checkoutData));
    setShowCheckout(true);
  };

  const handlePlanSelection = (planId: string) => {
    if (!selectedBoardGrade) return;

    setSelectedPlanId(planId);
    const defaultSubjects = ["Chemistry", "Physics", "Biology"];
    setSelectedSubjects(defaultSubjects);
    setSelectAll(true);
  };

  const isHigherGrade = selectedBoardGrade ? (selectedBoardGrade.includes("11th") || selectedBoardGrade.includes("12th")) : false;
  const isJee = selectedBoardGrade ? selectedBoardGrade.includes("jee") : false;
  const isNeet = selectedBoardGrade ? selectedBoardGrade.includes("neet") : false;
  let maxSubjects = 3;
  let availableSubjects = ["Chemistry", "Physics", "Biology"];

  if (isHigherGrade) {
    if (isJee) {
      maxSubjects = 3;
      availableSubjects = ["Chemistry", "Physics", "Biology"];
    } else if (isNeet) {
      maxSubjects = 4;
      availableSubjects = ["Chemistry", "Physics", "Biology", "Zoology"];
    }
  }

  if (loading) {
    return (
      <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen items-center justify-center ${isDarkMode ? "bg-transparent" : "bg-white"
        }`}>
        <div className={`text-xl ${isDarkMode ? "text-white" : "text-gray-800"}`}>
          Checking your subscription status...
        </div>
      </div>
    );
  }

  if (hasActivePlan) {
    const activeSub = hasActivePlan as any;

    return (
      <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen items-center justify-center ${isDarkMode ? "bg-transparent" : "bg-white"}`}>
        <div className="flex flex-col items-center w-full max-w-md">
          {/* <div className="mb-8 relative">
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative w-20 h-20 bg-gradient-to-r from-[#65c7f7] to-[#024a6d] rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 a9 9 0 0118 0z" />
              </svg>
            </div>
          </div> */}

          <h2 className={`text-3xl md:text-4xl font-extrabold mb-8 text-center ${isDarkMode ? "text-white" : "text-gray-900"}`}>
            Welcome Back!
          </h2>

          {/* Premium Card Design */}
          <div className="w-full relative overflow-hidden rounded-3xl shadow-2xl transition-all hover:scale-[1.02] duration-300">

            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#024a6d] via-[#035d87] to-[#65c7f7]"></div>

            {/* Decorative Circles */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#65c7f7] opacity-20 rounded-full blur-3xl"></div>

            <div className="relative p-8 flex flex-col items-center text-white">

              <div className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-xs font-bold tracking-widest uppercase mb-6 shadow-sm">
                Active Subscription
              </div>

              <h3 className="text-3xl font-bold text-center mb-2 leading-tight">
                {activeSub.subscription_type?.title || "Premium Member"}
              </h3>

              <p className="text-blue-100 text-sm mb-8 font-medium">
                Unlock your potential with full access
              </p>

              <div className="w-full border-t border-white/20 my-2"></div>

              <div className="w-full flex justify-between items-center mt-6">
                <div className="flex flex-col">
                  <span className="text-blue-200 text-xs uppercase tracking-wider font-semibold">Valid Until</span>
                  <span className="text-lg font-bold">
                    {new Date(activeSub.subscription_expiry_date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </span>
                </div>
                <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => window.location.href = "/"}
            className="mt-10 w-full max-w-xs px-8 py-4 bg-[#65c7f7] text-[#024a6d] text-lg font-bold rounded-2xl hover:bg-[#5bc0f0] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span>Continue Learning</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col md:px-4 sm:px-8 xl:px-20 min-h-screen relative mb-20 md:mb-5 ${isDarkMode
      ? "bg-transparent"
      : "bg-white"
      }`}>

      <div className="flex justify-center items-center mt-10 mb-10 space-x-4">
        {(["stranded", "premium"] as const).map((type) => (
          <button
            key={type}
            onClick={() => handlePlanTypeChange(type)}
            className={`px-4 py-2 rounded-2xl font-medium text-sm transition-colors ${planType === type
              ? "bg-[#65c7f7] text-[#01486bfc]"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              }`}
          >
            {type === "stranded" ? "Ads" : "Premium Model"}
          </button>
        ))}
      </div>

      <div className="flex flex-1">
        <div className="flex-1 transition-all duration-300">
          <div className={`p-4 grid grid-cols-1 md:flex md:flex-wrap md:justify-center gap-6 md:mb-20 mx-auto max-w-6xl ${!isLoggedIn ? "blur-sm opacity-70" : ""
            }`}>
            {plans.length === 0 && apiPlans.length === 0 && !loading ? (
              <div className="w-full text-center py-10">
                <p className={`text-xl font-semibold ${isDarkMode ? "text-red-400" : "text-red-600"}`}>
                  Network Issue: Unable to load plans. Please check your connection.
                </p>
              </div>
            ) : (
              plans.map((p, i) => (
                <div key={p.id} className="flex justify-center">
                  <PlanCard
                    id={p.id}
                    name={p.name}
                    price={`${p.currency} ${p.price}`}
                    originalPrice={p.originalPrice}
                    discountText={p.discountText}
                    period={getPeriodForDisplay(p.id)}
                    perks={p.perks}
                    popular={i === 2}
                    onSelect={() => handlePlanSelection(p.id)}
                    onCardClick={() => handlePlanSelection(p.id)}
                    isSelected={selectedPlanId === p.id}
                    type={getPlanType(p.name)}
                    isMobile={isMobile}
                    expandedCardId={expandedCardId}
                    setExpandedCardId={setExpandedCardId}
                  />
                </div>
              ))
            )}
          </div>

          {!isLoggedIn && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative z-10 bg-white dark:bg-[#000111] p-8 rounded-lg shadow-xl max-w-md w-full mx-4 pointer-events-auto">
                <h2 className={`text-2xl font-semibold mb-6 text-center ${isDarkMode ? "text-white" : "text-gray-800"
                  }`}>
                  Please Login to Select Plans
                </h2>
                <div className="text-center">
                  <button
                    onClick={() => history.push('/login')}
                    className="w-52 py-3 bg-[#65c7f7] text-xl text-[#01486bfc] font-medium rounded-xl hover:bg-[#5ab5e0] transition-colors"
                  >
                    Login
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedPlanId && (
            <div className={`mx-auto mb-5 w-full max-w-4xl px-4 ${!isLoggedIn ? "blur-sm opacity-70" : ""
              }`}>
              <h2 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${isDarkMode ? "text-white" : "text-[#024a6d]"
                }`}>
                Choose Your Subjects
              </h2>


              <div className={`rounded-sm p-6 ${isDarkMode ? "bg-black" : "bg-gray-100"}`}>
                <div className="flex justify-between items-center mb-6">
                  <h3 className={`text-xl font-bold text-center mb-6 text-[#024a6d] ${isDarkMode ? "text-[#024a6d]" : "text-[#024a6d]"
                    }`}>
                    Select Your <span className="text-[14px] text-[#65c7f7]">({selectedSubjects.length}/{maxSubjects} Subjects)</span>
                  </h3>
                  {availableSubjects.length > 1 && (
                    <div
                      className="flex items-center cursor-pointer"
                      onClick={toggleSelectAll}
                    >
                      <span className={`text-sm font-semibold mr-2 ${isDarkMode ? "text-white" : "text-gray-800"
                        }`}>Select All</span>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectAll ? 'bg-[#65c7f7] border-[#65c7f7]' : isDarkMode ? 'border-white' : 'border-gray-600'
                        }`}>
                        {selectAll && (
                          <svg className="w-3 h-3 text-white stroke-[#01486bfc]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className={`grid ${availableSubjects.length > 3 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3'} gap-4 max-w-${availableSubjects.length > 3 ? '4xl' : 'xl'} mx-auto`}>
                  {availableSubjects.map((subject) => (
                    <SubjectCard
                      key={subject}
                      title={subject}
                      icon={
                        subject === "Chemistry" ? ChemistryIcon :
                          subject === "Physics" ? PhysicsIcon :
                            subject === "Biology" ? BiologyIcon :
                              subject === "Zoology" ? ZoologyIcon :
                                MathIcon
                      }
                      isSelected={selectedSubjects.includes(subject)}
                      onClick={() => toggleSubject(subject)}
                      isHovered={hoveredSubject === subject}
                      onHover={() => handleSubjectHover(subject)}
                      onLeave={() => handleSubjectHover(null)}
                      isDarkMode={isDarkMode}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedPlanId && selectedSubjects.length > 0 && selectedPlan && (
            <div className={`text-center ${!isLoggedIn ? "blur-sm opacity-70" : ""}`}>
              <div className={`text-lg font-bold ${isDarkMode ? "text-[#65c7f7]" : "text-gray-800"
                }`}>
                Total Price: {selectedPlan.currency} {calculateTotalPrice()}
              </div>

              <div className={`text-lg mt-1 ${isDarkMode ? "text-[#65c7f7]" : "text-gray-500"
                }`}>
                {selectedPlan.name} × {selectedSubjects.length} subject
                {selectedSubjects.length > 1 ? "s" : ""} (
                {selectedSubjects.length === 1 && "Single subject pricing"}
                {selectedSubjects.length === 2 && "Dual subjects pricing"}
                {selectedSubjects.length === 3 && "Three subjects pricing"}
                {selectedSubjects.length === 4 && "Four subjects pricing"}
                {selectedSubjects.length === 5 && "All subjects pricing"})
              </div>

              <div className="mt-4 text-center mb-5">
                <button
                  onClick={handleCheckout}
                  disabled={selectedSubjects.length === 0}
                  className={`px-8 py-3 rounded-xl font-bold text-sm transition-colors ${selectedSubjects.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-[#65c7f7] hover:bg-[#65c7f7] text-[#01486bfc]"
                    }`}
                >
                  {selectedSubjects.length > 0 && selectedPlan
                    ? `Continue to Checkout (${selectedPlan.currency
                    } ${calculateTotalPrice()})`
                    : "Continue to Checkout"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* {showLogin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowLogin(false)}></div>
            <div className="relative z-50">
              <LoginPanel
                isOpen={showLogin}
                onClose={() => setShowLogin(false)}
                onLoginSuccess={handleLoginSuccess}
              />
            </div>
          </div>
        )} */}

        {showCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCheckout(false)}></div>
            <div className="relative z-50">
              <Checkout
                isOpen={showCheckout}
                onClose={() => setShowCheckout(false)}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );

  function SubjectCard({
    title,
    icon,
    isSelected = false,
    onClick,
    // isHovered = false,
    onHover,
    onLeave,
    isDarkMode,
  }: {
    title: string;
    icon: string;
    isSelected?: boolean;
    onClick: () => void;
    isHovered?: boolean;
    onHover: () => void;
    onLeave: () => void;
    isDarkMode: boolean;
  }) {
    return (
      <div
        className={`relative rounded-sm p-4 border-2 shadow-sm transition-all duration-300 cursor-pointer h-32 flex flex-col items-center justify-center ${isSelected
          ? "bg-[#65c7f7] border-[#65c7f7]"
          : "bg-[#9db2c7] border-gray-200"
          }`}
        onClick={onClick}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
      >
        <div className="absolute top-3 right-3">
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected
            ? 'bg-white border-white'
            : isDarkMode
              ? 'border-gray-400'
              : 'border-gray-500'
            }`}>
            {isSelected && (
              <svg className="w-3 h-3 text-[#65c7f7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
        </div>

        <div className="w-12 h-12 mb-2 transition-transform duration-300 transform hover:scale-110 flex items-center justify-center">
          <img
            src={icon}
            alt={title}
            className="w-full h-full object-contain"
          />
        </div>
        <h3 className={`text-sm font-semibold text-center ${isSelected ? "text-white" : "text-[#024a6d]"
          }`}>
          {title}
        </h3>
      </div>
    );
  }

  function getPlanType(name: string): string {
    if (name.toLowerCase().includes("free")) return "Intro";
    if (name.toLowerCase().includes("day pass")) return "Experience";
    if (name.toLowerCase().includes("stranded")) return "Essential";
    if (name.toLowerCase().includes("premium")) return "Premium";
    return "";
  }
}

export type Plan = {
  id: string;
  name: string;
  price: number;
  currency: string;
  perks: string[];
};