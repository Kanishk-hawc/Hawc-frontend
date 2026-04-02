
// import React, { useState, useEffect, useRef } from "react";
// import { useHistory } from "react-router-dom";
// import biology from "../assets/images/biology.jpg";
// import zoology1 from "../assets/images/zoology.jpg";
// import physics from "../assets/images/physics.jpg";
// import maths from "../assets/images/maths.jpg";
// import chemistry1 from "../assets/images/chemistry.jpg";
// import {
//   FaChevronUp,
//   FaChevronDown,
//   FaPlay,
//   FaSearch,
//   FaCalendarAlt,
//   FaVolumeMute,
//   FaVolumeUp,
//   FaClock,
//   FaGlobe
// } from "react-icons/fa";
// import { useAuth } from "../../auth/AuthContext"; 
// import axios from "axios";

// interface LiveClassProps {
//   isDarkMode: boolean;
//   selectedSubjectId: number | null;
//   onSubjectSelect: (subjectId: number) => void;
// }

// interface ClassInfo {
//   id: number;
//   src: string;
//   alt: string;
//   subject: string;
//   time: string;
//   topic: string;
//   date: string;
//   genres: string[];
//   description: string;
//   videoUrl: string;
//   language: string;
//   isLive: boolean;
//   meetingId?: string;
//   token?: string[];
//   startDate?: string;
//   endDate?: string;
// }

// interface ApiLiveClass {
//   id: number;
//   topic_id: number;
//   staff_user_id: number;
//   short_name: string;
//   long_name: string;
//   description: string;
//   image_url: string | null;
//   live_lecture_url: string | null;
//   start_date: string;
//   end_date: string;
//   duration: number;
//   lecture_type: string | null;
//   tags: string | null;
//   is_active: boolean;
//   created_by: number;
//   created_at: string;
//   updated_at: string;
//   meeting_id: string;
//   token: string[];
//   topic_short_name: string;
//   topic_long_name: string;
// }

// interface ApiResponse {
//   success: boolean;
//   data: {
//     liveClasses: ApiLiveClass[];
//   };
//   message: string;
// }
// interface TouchPosition {
//   x: number;
//   y: number;
//   time: number;
// }

// const LiveClass: React.FC<LiveClassProps> = ({
//   isDarkMode,
//   selectedSubjectId,
//   onSubjectSelect,
// }) => {
//   const history = useHistory();
//   const { isLoggedIn } = useAuth(); 
//   const [isMobile, setIsMobile] = useState(false);
//   const [isTablet, setIsTablet] = useState(false);
//   const videoRef = useRef<HTMLVideoElement>(null);
//   const [touchStart, setTouchStart] = useState<TouchPosition | null>(null);
//   const [touchEnd, setTouchEnd] = useState<TouchPosition | null>(null);
//   const [isMuted, setIsMuted] = useState(true);
//   const [notification, setNotification] = useState("");
//   const [apiClasses, setApiClasses] = useState<ClassInfo[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const checkDevice = () => {
//       const width = window.innerWidth;
//       setIsMobile(width <= 768);
//       setIsTablet(width > 768 && width <= 1024);
//     };

//     checkDevice();
//     window.addEventListener('resize', checkDevice);
    
//     return () => {
//       window.removeEventListener('resize', checkDevice);
//     };
//   }, []);
  
//   const videoUrls = [
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Capacitor.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+_+HUP.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/SN+Reactions+PTS.mp4",
//     "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Solutions+3.mp4"
//   ];

//   const defaultImages = [
//     {
//       id: 4,
//       src: physics,
//       alt: "Physics",
//       subject: "Physics",
//       time: "6:00AM",
//       language: "English",
//       topic: "Quantum Mechanics",
//       date: "Dec 22, 2024",
//       genres: ["Science", "Quantum", "Theory"],
//       description:
//         "Fundamental theory in physics describing nature at small scales. We'll discuss wave-particle duality, quantum states, and real-world applications.",
//       videoUrl: videoUrls[0], 
//       isLive: true, 
//     },
//     {
//       id: 1,
//       src: biology,
//       alt: "Biology",
//       subject: "Biology",
//       time: "10:20AM",
//       language: "English",
//       topic: "Cell Biology",
//       date: "Dec 15, 2024",
//       genres: ["Science", "Life", "Molecular"],
//       description:
//         "Exploring the fundamental unit of life - the cell. In this session, we will dive into cell structure, organelles, and their functions, along with an overview of cell communication and division.",
//       videoUrl: videoUrls[2], 
//       isLive: false,
//     },
//     {
//       id: 2,
//       src: zoology1,
//       alt: "Zoology",
//       subject: "Zoology",
//       time: "11:15AM",
//       topic: "Animal Behavior",
//       language: "English",
//       date: "Dec 18, 2024",
//       genres: ["Science", "Animal", "Behavior"],
//       description:
//         "Understanding patterns and reasons behind animal actions. We'll explore instinctive behaviors, learned responses, and how environment shapes animal life.",
//       videoUrl: videoUrls[1], 
//       isLive: false,
//     },
//     {
//       id: 3,
//       src: chemistry1,
//       alt: "Chemistry",
//       subject: "Chemistry",
//       time: "12:30PM",
//       topic: "Organic Chemistry",
//       language: "Hindi",
//       date: "Dec 20, 2024",
//       genres: ["Science", "Molecular", "Reactions"],
//       description:
//         "Study of carbon-containing compounds and their reactions. This class covers hydrocarbons, functional groups, and reaction mechanisms.",
//       videoUrl: videoUrls[5], 
//       isLive: false,
//     },
//     {
//       id: 5,
//       src: maths,
//       alt: "Maths",
//       subject: "Maths",
//       time: "3:15PM",
//       language: "Hindi",
//       topic: "Calculus",
//       date: "Dec 25, 2024",
//       genres: ["Mathematics", "Analysis", "Applications"],
//       description:
//         "Mathematical study of continuous change. Learn limits, derivatives, integrals, and their applications in science and engineering.",
//       videoUrl: videoUrls[4], 
//       isLive: false,
//     },
//   ];

//   const getSubjectImage = (index: number): string => {
//     const images = [biology, zoology1, physics, maths, chemistry1];
//     return images[index % images.length];
//   };

//   const getSubjectFromTopic = (topic: string): string => {
//     const lowerTopic = topic.toLowerCase();
//     if (lowerTopic.includes('physics') || lowerTopic.includes('electrostatic') || lowerTopic.includes('units') || lowerTopic.includes('measurement')) {
//       return "Physics";
//     } else if (lowerTopic.includes('biology') || lowerTopic.includes('cell')) {
//       return "Biology";
//     } else if (lowerTopic.includes('zoology') || lowerTopic.includes('animal')) {
//       return "Zoology";
//     } else if (lowerTopic.includes('chemistry') || lowerTopic.includes('organic')) {
//       return "Chemistry";
//     } else if (lowerTopic.includes('math') || lowerTopic.includes('calculus')) {
//       return "Maths";
//     }
//     return "Physics"; 
//   };

//   const formatDate = (dateString: string): string => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', { 
//       month: 'short', 
//       day: 'numeric', 
//       year: 'numeric' 
//     });
//   };

//   const formatTime = (dateString: string): string => {
//     const date = new Date(dateString);
//     return date.toLocaleTimeString('en-US', { 
//       hour: 'numeric', 
//       minute: '2-digit',
//       hour12: true 
//     });
//   };

//   const shouldShowLive = (startDate: string, endDate: string): boolean => {
//     const now = new Date();
//     const classStartTime = new Date(startDate);
//     const classEndTime = new Date(endDate);
//     const oneHourBefore = new Date(classStartTime.getTime() - (60 * 60 * 1000)); 
    
//     return now >= oneHourBefore && now <= classEndTime;
//   };

//   const isClassExpired = (endDate: string): boolean => {
//     const now = new Date();
//     const classEndTime = new Date(endDate);
//     return now > classEndTime;
//   };

//   const hasUpcomingClasses = (classes: ApiLiveClass[]): boolean => {
//     const now = new Date();
//     return classes.some(apiClass => {
//       const classEndTime = new Date(apiClass.end_date);
//       return now <= classEndTime;
//     });
//   };

//   useEffect(() => {
//     const fetchLiveClasses = async () => {
//       if (!isLoggedIn) {
//         setApiClasses([]);
//         setLoading(false);
//         return;
//       }

//       try {
//         const userData = localStorage.getItem("user");
//         let bearerToken = "";

//         if (userData) {
//           try {
//             const parsedUserData = JSON.parse(userData);
//             bearerToken = parsedUserData.token || "";
//           } catch (error) {
//             console.error("Error parsing user data:", error);
//           }
//         }

//         if (!bearerToken) {
//           console.error("No bearer token found in localStorage");
//           setApiClasses([]);
//           setLoading(false);
//           return;
//         }

//         const response = await axios.get<ApiResponse>(
//           "https://lms-backend.hawc.in/api/staff/myclasses",
//           {
//             headers: { Authorization: `Bearer ${bearerToken}` },
//           }
//         );

//         // console.log("API Response:", response.data);

//         if (response.data.success && response.data.data.liveClasses) {
//           // Check if there are any upcoming (non-expired) classes
//           if (!hasUpcomingClasses(response.data.data.liveClasses)) {
//             setApiClasses([]);
//             setLoading(false);
//             return;
//           }

//           const validClasses = response.data.data.liveClasses
//             .filter(apiClass => !isClassExpired(apiClass.end_date))
//             .slice(0, 5); 

//           const formattedClasses: ClassInfo[] = validClasses.map((apiClass, index) => {
//             const subject = getSubjectFromTopic(apiClass.short_name);
//             const shouldBeLive = shouldShowLive(apiClass.start_date, apiClass.end_date);
            
//             return {
//               id: apiClass.id,
//               src: getSubjectImage(index), 
//               alt: apiClass.short_name,
//               subject: apiClass.short_name,
//               time: formatTime(apiClass.start_date),
//               topic: apiClass.long_name,
//               date: formatDate(apiClass.start_date),
//               genres: ["Live", subject, "Interactive"],
//               description: apiClass.description || apiClass.long_name || "Live class session",
//               videoUrl: videoUrls[index % videoUrls.length],
//               language: "English",
//               isLive: shouldBeLive, 
//               meetingId: apiClass.meeting_id,
//               token: apiClass.token,
//               startDate: apiClass.start_date,
//               endDate: apiClass.end_date
//             };
//           });
//           setApiClasses(formattedClasses);
//         } else {
//           setApiClasses([]);
//         }
//       } catch (error) {
//         console.error("Error fetching live classes:", error);
//         setApiClasses([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchLiveClasses();
//   }, [isLoggedIn]);

//   const [centerIndex, setCenterIndex] = useState(0);
//   const [searchActive, setSearchActive] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [animateKey, setAnimateKey] = useState(0);
//   const [showVideo, setShowVideo] = useState(false);
//   const [videoTimer, setVideoTimer] = useState<any>(null);
//   const [isAnimating, setIsAnimating] = useState(false);
//   const [contentOpacity, setContentOpacity] = useState(1);
//   const [cardSize, setCardSize] = useState({ width: 256, height: 160 });
//   const images = isLoggedIn && apiClasses.length > 0 ? apiClasses : defaultImages;

//   useEffect(() => {
//     if (!selectedSubjectId && images.length > 0) {
//       onSubjectSelect(images[0].id);
//     }
//   }, [selectedSubjectId, images, onSubjectSelect]);

//   useEffect(() => {
//     if (videoRef.current) {
//       videoRef.current.muted = isMuted;
//     }
//   }, [isMuted, showVideo]);
  
//   useEffect(() => {
//     const handleResize = () => {
//       const vh = window.innerHeight;
//       if (vh < 600) {
//         setCardSize({ width: 200, height: 120 });
//       } else if (vh < 700) {
//         setCardSize({ width: 220, height: 140 });
//       } else {
//         setCardSize({ width: 256, height: 160 });
//       }
//     };

//     handleResize();
//     window.addEventListener('resize', handleResize);
    
//     return () => {
//       window.removeEventListener('resize', handleResize);
//     };
//   }, []);

//   useEffect(() => {
//     if (!isMobile) {
//       if (videoTimer) clearTimeout(videoTimer);
//       setShowVideo(false);

//       const timer = setTimeout(() => setShowVideo(true), 3000);
//       setVideoTimer(timer);

//       return () => clearTimeout(timer);
//     }
//   }, [centerIndex, isMobile]);

//   const showNotification = (message: string) => {
//     setNotification(message);
//     setTimeout(() => {
//       setNotification("");
//     }, 3000);
//   };

//   const moveUp = () => {
//     if (isAnimating || images.length === 0) return;
//     setIsAnimating(true);
//     setContentOpacity(0);
//     setTimeout(() => {
//       setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
//       setAnimateKey((prev) => prev + 1);
//       setTimeout(() => {
//         setContentOpacity(1);
//         setIsAnimating(false);
//       }, 300);
//     }, 300);
//   };

//   const moveDown = () => {
//     if (isAnimating || images.length === 0) return;
//     setIsAnimating(true);
//     setContentOpacity(0);
//     setTimeout(() => {
//       setCenterIndex((prev) => (prev + 1) % images.length);
//       setAnimateKey((prev) => prev + 1);
//       setTimeout(() => {
//         setContentOpacity(1);
//         setIsAnimating(false);
//       }, 300);
//     }, 300);
//   };

//   const handleClick = (index: number) => {
//     if (isAnimating || images.length === 0 || index === centerIndex) return;
//     setIsAnimating(true);
//     setContentOpacity(0);
//     setTimeout(() => {
//       setCenterIndex(index);
//       setAnimateKey((prev) => prev + 1);
//       setTimeout(() => {
//         setContentOpacity(1);
//         setIsAnimating(false);
//       }, 300);
//     }, 300);
//   };

//   const getDisplayImages = () => {
//     if (images.length === 0) return [];
//     if (images.length === 1) return [images[0]];
//     if (images.length === 2) {
//       const prevIndex = (centerIndex - 1 + images.length) % images.length;
//       const nextIndex = (centerIndex + 1) % images.length;
//       return [images[prevIndex], images[centerIndex], images[nextIndex]];
//     }
//     const prevIndex = (centerIndex - 1 + images.length) % images.length;
//     const nextIndex = (centerIndex + 1) % images.length;
//     return [images[prevIndex], images[centerIndex], images[nextIndex]];
//   };

//   const currentImage = images.length > 0 ? images[centerIndex] : null;

//   // const handleTouchStart = (e: React.TouchEvent) => {
//   //   setTouchStart(e.targetTouches[0].clientX);
//   // };

//   // const handleTouchMove = (e: React.TouchEvent) => {
//   //   setTouchEnd(e.targetTouches[0].clientX);
//   // };

//   // const handleTouchEnd = () => {
//   //   if (images.length === 0) return;

//   //   if (touchStart - touchEnd > 50) {
//   //     setCenterIndex((prev) => (prev + 1) % images.length);
//   //   }

//   //   if (touchStart - touchEnd < -50) {
//   //     setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
//   //   }
//   // };


  

//   const toggleMute = () => {
//     if (!isLoggedIn) {
//       showNotification("Please login to view live classes");
//       return;
//     }
//     setIsMuted(!isMuted);
//   };

//   const handleJoinClass = (classInfo: ClassInfo) => {
//     if (!isLoggedIn) {
//       showNotification("Please login to join live classes");
//       return;
//     }
//     // console.log("Token for class:", classInfo.token);
//     // if (classInfo.token && classInfo.token.length > 0) {
//     //   console.log("Token array:", classInfo.token);
//     //   classInfo.token.forEach((token, index) => {
//     //     console.log(`Token ${index + 1}:`, token);
//     //   });
//     // } else {
//     //   // console.log("No token available for this class");
//     // }
    
//     history.push("/live-class", { 
//       classInfo: {
//         id: classInfo.id,
//         subject: classInfo.subject,
//         topic: classInfo.topic,
//         time: classInfo.time,
//         date: classInfo.date,
//         description: classInfo.description,
//         image: classInfo.src,
//         videoUrl: classInfo.videoUrl,
//         language: classInfo.language,
//         meetingId: classInfo.meetingId,
//         token: classInfo.token
//       }
//     });
//   };

//   if (loading) {
//     return (
//       <div className={`flex items-center justify-center w-full h-64 ${isDarkMode ? "bg-transparent" : "bg-gray-100"}`}>
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
//           <p className={`mt-4 ${isDarkMode ? "text-white" : "text-gray-700"}`}>Loading live classes...</p>
//         </div>
//       </div>
//     );
//   }

//   if (isLoggedIn && apiClasses.length === 0) {
//     return (
//       <div className={`flex flex-col items-center justify-center w-full h-64 ${isDarkMode ? "bg-transparent" : "bg-gray-100"}`}>
//         <div className="text-center">
//           <p className={`text-xl font-semibold mb-2 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
//             No Live Classes Available
//           </p>
//           <p className={`${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
//             You have no live classes scheduled for today. Check back later for upcoming sessions.
//           </p>
//         </div>
//       </div>
//     );
    
//   }if (isMobile) {
//   return (
//     <div className={`relative w-full overflow-hidden mb-20 ${isDarkMode ? "bg-[#091E37]" : "bg-gray-100"}`}>
//       {notification && (
//         <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
//           {notification}
//         </div>
//       )}
//       <div className="h-full flex flex-col"> 
//         {currentImage && (
//           <>
//             <div 
//               className="relative w-full rounded-xl overflow-hidden mx-auto"
//               onTouchStart={(e) => {
//                 setTouchStart({
//                   x: e.targetTouches[0].clientX,
//                   y: e.targetTouches[0].clientY,
//                   time: Date.now()
//                 });
//                 setTouchEnd({
//                   x: e.targetTouches[0].clientX,
//                   y: e.targetTouches[0].clientY,
//                   time: Date.now()
//                 });
//               }}
//               onTouchMove={(e) => {
//                 setTouchEnd({
//                   x: e.targetTouches[0].clientX,
//                   y: e.targetTouches[0].clientY,
//                   time: Date.now()
//                 });
//               }}
//               onTouchEnd={(e) => {
//                 if (images.length === 0 || isAnimating) return;

//                 const touchStartObj = touchStart;
//                 const touchEndObj = touchEnd;
                
//                 if (!touchStartObj || !touchEndObj) return;
//                 const swipeDistanceX = touchStartObj.x - touchEndObj.x;
//                 const swipeDistanceY = touchStartObj.y - touchEndObj.y;
//                 const swipeTime = touchEndObj.time - touchStartObj.time;
//                 const swipeThreshold = 50;
//                 const maxSwipeTime = 300; 
//                 if (
//                   Math.abs(swipeDistanceX) > swipeThreshold &&
//                   Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY) &&
//                   swipeTime < maxSwipeTime
//                 ) {
//                   e.preventDefault();
                  
//                   if (swipeDistanceX > swipeThreshold) {
//                     setCenterIndex((prev) => (prev + 1) % images.length);
//                   } else if (swipeDistanceX < -swipeThreshold) {
//                     setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
//                   }
//                 }
//               }}
//             >
//               <div
//                 className="cursor-pointer w-full h-full active:scale-95 transition-transform duration-150"
//                 onClick={() => {
//                   handleJoinClass(currentImage);
//                 }}
//               >
//                 <img
//                   src={currentImage.src}
//                   alt={currentImage.alt}
//                   className="w-full h-60 object-contain bg-black"
//                 />
//                 {currentImage.isLive && (
//                   <div className="absolute top-4 right-4 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
//                     <span className="text-red-400">●</span> LIVE
//                   </div>
//                 )}
//                 <div className={`absolute bottom-4 left-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
//                   <h3 className="font-bold text-lg">{currentImage.subject}</h3>
//                   <p className="text-sm">{currentImage.topic}</p>
//                 </div>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     handleJoinClass(currentImage);
//                   }}
//                   className={`absolute bottom-4 right-4 text-white p-2 rounded-full flex items-center justify-center transition-all duration-300 bg-red-600 hover:bg-red-700 active:scale-95`}
//                 >
//                   <FaPlay className="text-sm" />
//                 </button>
//               </div>
//             </div>
            
//             {/* Indicator Dots */}
//             <div className="flex justify-center space-x-2 my-4">
//               {images.map((_, index) => (
//                 <button
//                   key={index}
//                   onClick={() => {
//                     if (!isAnimating) {
//                       handleClick(index);
//                     }
//                   }}
//                   className={`w-2 h-2 rounded-full transition-all duration-300 ${
//                     index === centerIndex 
//                       ? 'bg-red-600 w-4' 
//                       : isDarkMode 
//                         ? 'bg-white/50' 
//                         : 'bg-black/50'
//                   }`}
//                 />
//               ))}
//             </div>
//             <div className={`flex-1 p-4 overflow-y-auto ${isDarkMode ? "bg-[#091E37]" : "bg-gray-100"}`}>
//               <div className="mb-4">
//                 <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
//                   {currentImage.topic}
//                 </h2>
//                 <div className="flex flex-wrap items-center gap-2 mb-2">
//                   <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
//                     <FaCalendarAlt className={isDarkMode ? "text-white" : "text-gray-700"} />
//                     <span className="ml-1">{currentImage.date}</span>
//                   </div>
//                   <div className={isDarkMode ? "text-white" : "text-gray-700"}>●</div>
//                   <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
//                     <FaClock className={isDarkMode ? "text-white" : "text-gray-700"} />
//                     <span className="ml-1">{currentImage.time}</span>
//                   </div>
//                   <div className={isDarkMode ? "text-white" : "text-gray-700"}>●</div>
//                   <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
//                     <FaGlobe className={isDarkMode ? "text-white" : "text-gray-700"} />
//                     <span className="ml-1">{currentImage.language}</span>
//                   </div>
//                 </div>
//                 <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
//                   {currentImage.description}
//                 </p>
//               </div>
          
//               <div className="mb-6">
//                 <h3 className={`text-lg font-semibold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
//                   Select Subject:
//                 </h3>
//                 <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-hide">
//                   {defaultImages.map((subj) => {
//                     const isSelected = selectedSubjectId === subj.id;
//                     return (
//                       <button
//                         key={subj.id}
//                         onClick={() => {
//                           if (!isAnimating) {
//                             onSubjectSelect(subj.id);
//                           }
//                         }}
//                         className={`px-4 py-2 text-sm rounded-full font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
//                           isSelected 
//                             ? isDarkMode 
//                               ? "bg-white text-black" 
//                               : "bg-[#091E37] text-white"
//                             : isDarkMode 
//                               ? "text-white bg-white/20" 
//                               : "text-gray-900 bg-gray-200"
//                         }`}
//                       >
//                         {subj.subject}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>
//           </>
//         )}
//       </div>
//       <style>{`
//         .scrollbar-hide {
//           -ms-overflow-style: none;
//           scrollbar-width: none;
//         }
//         .scrollbar-hide::-webkit-scrollbar {
//           display: none;
//         }
//       `}</style>
//     </div>
//   );
// }
  
//   if (isTablet) {
//     return (
//       <div className="flex flex-col w-full h-full relative overflow-hidden">
//         {notification && (
//           <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
//             {notification}
//           </div>
//         )}
//         {currentImage && (
//           <>
//             <div
//               className="relative w-full h-1/2 bg-cover bg-center bg-no-repeat"
//               style={{ backgroundImage: showVideo ? "none" : `url(${currentImage.src})` }}
//             >
//               {showVideo && (
//                 <video
//                   ref={videoRef}
//                   key={currentImage.videoUrl}
//                   src={currentImage.videoUrl}
//                   autoPlay
//                   loop
//                   muted={isMuted}
//                   className="w-full h-full object-cover"
//                   onError={() => setShowVideo(false)}
//                 />
//               )}
//               <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>
//               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70"></div>
//               <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent w-1/2"></div>
            
//               {showVideo && isLoggedIn && (
//                 <button
//                   onClick={toggleMute}
//                   className="absolute top-4 right-4 z-30 p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg"
//                 >
//                   {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
//                 </button>
//               )}
//             </div>

//             <div className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-black/80 to-black">
//               <div className="flex gap-2 mb-4">
//                 {currentImage.genres.map((genre, index) => (
//                   <React.Fragment key={genre}>
//                     <span className="text-white text-sm font-medium">{genre}</span>
//                     {index < currentImage.genres.length - 1 && (
//                       <span className="text-red-500 text-sm">●</span>
//                     )}
//                   </React.Fragment>
//                 ))}
//               </div>
//               <h1 className="text-3xl font-bold text-white mb-4">{currentImage.topic}</h1>
//               <div className="flex flex-wrap items-center gap-4 mb-6">
//                 <div className="flex items-center gap-1 text-white">
//                   <FaCalendarAlt className="text-xs" />
//                   <span className="ml-1 text-sm">{currentImage.date}</span>
//                 </div>
//                 <div className="text-white">●</div>
//                 <div className="text-white flex items-center gap-1">
//                   <FaClock className="text-xs mr-1" />
//                   <span className="text-sm">{currentImage.time}</span>
//                 </div>
//                 <div className="text-white">●</div>
//                 <div className="flex items-center gap-1 text-white">
//                   <FaGlobe className="text-xs mr-1" />
//                   <span className="text-sm">{currentImage.language}</span>
//                 </div>
//               </div>
//               <p className="text-white text-sm max-w-2xl mb-8 leading-relaxed">
//                 {currentImage.description}
//               </p>
              
//               <div className="flex flex-wrap gap-4 mb-8">
//                 {defaultImages.map((subj) => {
//                   const isSelected = selectedSubjectId === subj.id;
//                   return (
//                     <button
//                       key={subj.id}
//                       onClick={() => onSubjectSelect(subj.id)}
//                       className={`px-4 py-2 text-xs rounded-full font-medium transition-all duration-300 ${
//                         isSelected ? "bg-white text-black shadow-lg" : "text-white hover:bg-white/20"
//                       }`}
//                     >
//                       {subj.subject}
//                     </button>
//                   );
//                 })}
//               </div>

//               <div className={`p-4 rounded-lg mb-6 ${isDarkMode ? "bg-white/10" : "bg-gray-200/20"}`}>
//                 <div className="flex items-center">
//                   {searchActive ? (
//                     <input
//                       type="text"
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       placeholder="Search courses..."
//                       autoFocus
//                       className="flex-1 px-4 py-2 text-sm rounded-full outline-none bg-white/20 text-white placeholder-white/70 backdrop-blur-sm"
//                       onBlur={() => setSearchActive(false)}
//                     />
//                   ) : (
//                     <button
//                       onClick={() => setSearchActive(true)}
//                       className="flex items-center gap-3 p-3 rounded-full text-white hover:bg-white/20 transition-all duration-300 w-full"
//                     >
//                       <FaSearch className="text-sm" />
//                       <span className="text-sm">Search courses...</span>
//                     </button>
//                   )}
//                 </div>
//               </div>
              
//               <button
//                 onClick={() => handleJoinClass(currentImage)}
//                 className={`py-3 px-6 rounded-lg flex items-center text-sm font-semibold transition-all duration-300 bg-[#123a66] hover:bg-[#0f2e52] text-white hover:scale-105`}
//               >
//                 <FaPlay className="mr-3 text-xs" /> Join Class
//               </button>
//             </div>
//             {images.length > 1 && (
//               <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
//                 <button
//                   onClick={moveUp}
//                   className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 mb-4"
//                 >
//                   <FaChevronUp className="text-sm" />
//                 </button>
//                 <button
//                   onClick={moveDown}
//                   className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95"
//                 >
//                   <FaChevronDown className="text-sm" />
//                 </button>
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     );
//   }
  
//   return (
//     <div className="flex w-full relative overflow-hidden h-[88vh] top-2 ">
//       {notification && (
//         <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
//           {notification}
//         </div>
//       )}
//       {currentImage && (
//         <>
//           <div
//             className="absolute inset-0 bg-cover bg-center bg-no-repeat"
//             style={{ backgroundImage: showVideo ? "none" : `url(${currentImage.src})` }}
//           >
//             {showVideo && (
//               <video
//                 ref={videoRef}
//                 key={currentImage.videoUrl}
//                 src={currentImage.videoUrl}
//                 autoPlay
//                 loop
//                 muted={isMuted}
//                 className="w-full h-full object-cover"
//                 onError={() => setShowVideo(false)}
//               />
//             )}
//             <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>
//             <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70"></div>
//             <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent w-1/2"></div>
          
//             {showVideo && isLoggedIn && (
//               <button
//                 onClick={toggleMute}
//                 className="absolute top-4 right-4 z-30 p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg"
//               >
//                 {isMuted ? <FaVolumeMute className="text-sm" /> : <FaVolumeUp className="text-sm" />}
//               </button>
//             )}
//           </div>
          
//           <div className="relative z-10 flex flex-col justify-center items-center pl-16 w-80 gap-2" style={{ minHeight: `${cardSize.height * 3 + 80}px` }}>
//             {images.length > 1 && (
//               <>
//                 <div className="flex justify-center mb-2">
//                   <div 
//                     onClick={moveUp}
//                     className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 cursor-pointer"
//                   >
//                     <FaChevronUp className="text-sm" />
//                   </div>
//                 </div>
//               </>
//             )}
            
//             {getDisplayImages().map((img, index) => {
//               let animationClass = "";
//               if (images.length > 1) {
//                 animationClass =
//                   index === 0
//                     ? "animate-slide-up-from-bottom"
//                     : index === 2
//                     ? "animate-slide-down-from-top"
//                     : "animate-fade-in-scale";
//               } else {
//                 animationClass = "animate-fade-in-scale";
//               }

//               return (
//                 <div
//                   key={`${img.id}-${animateKey}-${index}`}
//                   className={`relative cursor-pointer transition-all duration-500 transform ${
//                     images.length === 1 
//                       ? "z-20 brightness-90 shadow-2xl"
//                       : index === 1
//                       ? "z-20 brightness-90 shadow-2xl"
//                       : "z-10 hover:brightness-110 opacity-90"
//                   } ${animationClass}`}
//                   style={{ animationDuration: "500ms", animationFillMode: "both" }}
//                   onClick={() => {
//                     if (images.length === 1) return;
//                     const targetIndex = (centerIndex - 1 + index + images.length) % images.length;
//                     if (targetIndex !== centerIndex) {
//                       handleClick(targetIndex);
//                     }
//                   }}
//                 >
//                   <div 
//                     className="relative rounded-xl overflow-hidden shadow-xl bg-black/10 backdrop-blur-sm border border-white/20"
//                     style={{ width: `${cardSize.width}px`, height: `${cardSize.height}px` }}
//                   >
//                     <img
//                       src={img.src}
//                       alt={img.alt}
//                       className="w-full h-full object-cover transition-transform duration-500"
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
//                     {img.isLive && (
//                       <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
//                         <span className="text-red-400">●</span> LIVE
//                       </div>
//                     )}
//                     <div className="absolute bottom-3 left-3 text-white">
//                       <h3 className="font-bold text-sm mb-1 drop-shadow-lg">{img.subject}</h3>
//                       <p className="text-xs opacity-95 flex items-center gap-1 drop-shadow-md">
//                         <FaCalendarAlt className="text-xs" />
//                         {img.date}
//                       </p>
//                       <p className="text-xs opacity-85 flex items-center gap-1 drop-shadow-md">
//                         <FaClock className="text-xs" />
//                         {img.time}
//                       </p>
//                     </div>
//                     {index === 1 && images.length > 1 && (
//                       <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 animate-pulse shadow-lg"></div>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
            
//             {images.length > 1 && (
//               <div className="flex justify-center mt-2">
//                 <div 
//                   onClick={moveDown}
//                   className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 cursor-pointer"
//                 >
//                   <FaChevronDown className="text-sm" />
//                 </div>
//               </div>
//             )}
//           </div>
          
//           <div
//             className="flex-1 flex flex-col justify-center items-start pl-20 pr-8 relative z-10"
//             style={{ opacity: contentOpacity, transition: "opacity 300ms ease-in-out" }}
//           >
//             {/* {isLoggedIn && apiClasses.length > 0 && (
//               <div className="absolute top-4 right-8 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold animate-fade-in">
//                 {apiClasses.length} {apiClasses.length === 1 ? 'Class' : 'Classes'}
//               </div>
//             )} */}
            
//             <div className="flex gap-2 mb-4 animate-fade-in">
//               {currentImage.genres.map((genre, index) => (
//                 <React.Fragment key={genre}>
//                   <span className="text-white text-xs font-medium">{genre}</span>
//                   {index < currentImage.genres.length - 1 && (
//                     <span className="text-red-500 text-xs">●</span>
//                   )}
//                 </React.Fragment>
//               ))}
//             </div>
//             <h1 className="text-4xl font-bold text-white mb-4 animate-fade-in">{currentImage.topic}</h1>
//             <div className="flex items-center gap-4 mb-6 animate-fade-in">
//               <div className="flex items-center gap-1 text-white">
//                 <FaCalendarAlt className="text-xs" />
//                 <span className="ml-1 text-sm">{currentImage.date}</span>
//               </div>
//               <div className="text-white">●</div>
//               <div className="text-white flex items-center gap-1">
//                 <FaClock className="text-xs mr-1" />
//                 <span className="text-sm">{currentImage.time}</span>
//               </div>
//               <div className="text-white">●</div>
//               <div className="flex items-center gap-1 text-white">
//                 <FaGlobe className="text-xs mr-1" />
//                 <span className="text-sm">{currentImage.language}</span>
//               </div>
//             </div>
//             <p className="text-white text-sm max-w-2xl mb-8 leading-relaxed animate-fade-in">
//               {currentImage.description}
//             </p>
//             <button
//               onClick={() => handleJoinClass(currentImage)}
//               className={`py-3 px-6 rounded-lg flex items-center text-sm font-semibold transition-all duration-300 bg-[#123a66] hover:bg-[#0f2e52] text-white hover:scale-105 animate-fade-in`}
//             >
//               <FaPlay className="mr-3 text-xs" /> Join Class
//             </button>
//           </div>
//           <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-20">
//             <div className="flex items-center gap-6 bg-black/40 backdrop-blur-sm rounded-full px-6 py-3">
//               <div className="flex gap-3">
//                 {defaultImages.map((subj) => {
//                   const isSelected = selectedSubjectId === subj.id;
//                   return (
//                     <button
//                       key={subj.id}
//                       onClick={() => onSubjectSelect(subj.id)}
//                       className={`px-4 py-2 text-xs rounded-full font-medium transition-all duration-300 ${
//                         isSelected ? "bg-white text-black shadow-lg" : "text-white hover:bg-white/20"
//                       }`}
//                     >
//                       {subj.subject}
//                     </button>
//                   );
//                 })}
//               </div>
//               <div className="border-l border-white/30 pl-4">
//                 {searchActive ? (
//                   <input
//                     type="text"
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                     placeholder="Search courses..."
//                     autoFocus
//                     className="px-3 py-1 text-xs rounded-full outline-none bg-white/20 text-white placeholder-white/70 backdrop-blur-sm w-32"
//                     onBlur={() => setSearchActive(false)}
//                   />
//                 ) : (
//                   <button
//                     onClick={() => setSearchActive(true)}
//                     className="p-1 rounded-full text-white hover:bg-white/20 transition-all duration-300"
//                   >
//                     <FaSearch className="text-xs" />
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default LiveClass;












import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import biology from "../assets/images/biology.jpg";
import zoology1 from "../assets/images/zoology.jpg";
import physics from "../assets/images/physics.jpg";
import maths from "../assets/images/maths.jpg";
import chemistry1 from "../assets/images/chemistry.jpg";
import {
  FaChevronUp,
  FaChevronDown,
  FaPlay,
  FaSearch,
  FaCalendarAlt,
  FaVolumeMute,
  FaVolumeUp,
  FaClock,
  FaGlobe
} from "react-icons/fa";
import { useAuth } from "../../auth/AuthContext";
import axios from "axios";

interface LiveClassProps {
  isDarkMode: boolean;
  selectedSubjectId: number | null;
  onSubjectSelect: (subjectId: number) => void;
}

interface ClassInfo {
  id: number;
  src: string;
  alt: string;
  subject: string;
  time: string;
  topic: string;
  date: string;
  genres: string[];
  description: string;
  videoUrl: string;
  language: string;
  isLive: boolean;
  meetingId?: string;
  token?: string[];
  startDate?: string;
  endDate?: string;
}

interface ApiLiveClass {
  id: number;
  topic_id: number;
  staff_user_id: number;
  short_name: string;
  long_name: string;
  description: string;
  image_url: string | null;
  live_lecture_url: string | null;
  start_date: string;
  end_date: string;
  duration: number;
  lecture_type: string | null;
  tags: string | null;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  meeting_id: string;
  token: string[];
  topic_short_name: string;
  topic_long_name: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    liveClasses: ApiLiveClass[];
  };
  message: string;
}
interface TouchPosition {
  x: number;
  y: number;
  time: number;
}

const LiveClass: React.FC<LiveClassProps> = ({
  isDarkMode,
  selectedSubjectId,
  onSubjectSelect,
}) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [touchStart, setTouchStart] = useState<TouchPosition | null>(null);
  const [touchEnd, setTouchEnd] = useState<TouchPosition | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [notification, setNotification] = useState("");
  const [apiClasses, setApiClasses] = useState<ClassInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      setIsTablet(width > 768 && width <= 1024);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);

    return () => {
      window.removeEventListener('resize', checkDevice);
    };
  }, []);

  const videoUrls = [
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Capacitor.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+_+HUP.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/SN+Reactions+PTS.mp4",
    "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Solutions+3.mp4"
  ];

  const defaultImages = [
    {
      id: 4,
      src: physics,
      alt: "Physics",
      subject: "Physics",
      time: "6:00AM",
      language: "English",
      topic: "Quantum Mechanics",
      date: "Dec 22, 2024",
      genres: ["Science", "Quantum", "Theory"],
      description:
        "Fundamental theory in physics describing nature at small scales. We'll discuss wave-particle duality, quantum states, and real-world applications.",
      videoUrl: videoUrls[0],
      isLive: true,
    },
    {
      id: 1,
      src: biology,
      alt: "Biology",
      subject: "Biology",
      time: "10:20AM",
      language: "English",
      topic: "Cell Biology",
      date: "Dec 15, 2024",
      genres: ["Science", "Life", "Molecular"],
      description:
        "Exploring the fundamental unit of life - the cell. In this session, we will dive into cell structure, organelles, and their functions, along with an overview of cell communication and division.",
      videoUrl: videoUrls[2],
      isLive: false,
    },
    {
      id: 2,
      src: zoology1,
      alt: "Zoology",
      subject: "Zoology",
      time: "11:15AM",
      topic: "Animal Behavior",
      language: "English",
      date: "Dec 18, 2024",
      genres: ["Science", "Animal", "Behavior"],
      description:
        "Understanding patterns and reasons behind animal actions. We'll explore instinctive behaviors, learned responses, and how environment shapes animal life.",
      videoUrl: videoUrls[1],
      isLive: false,
    },
    {
      id: 3,
      src: chemistry1,
      alt: "Chemistry",
      subject: "Chemistry",
      time: "12:30PM",
      topic: "Organic Chemistry",
      language: "Hindi",
      date: "Dec 20, 2024",
      genres: ["Science", "Molecular", "Reactions"],
      description:
        "Study of carbon-containing compounds and their reactions. This class covers hydrocarbons, functional groups, and reaction mechanisms.",
      videoUrl: videoUrls[5],
      isLive: false,
    },
    {
      id: 5,
      src: maths,
      alt: "Maths",
      subject: "Maths",
      time: "3:15PM",
      language: "Hindi",
      topic: "Calculus",
      date: "Dec 25, 2024",
      genres: ["Mathematics", "Analysis", "Applications"],
      description:
        "Mathematical study of continuous change. Learn limits, derivatives, integrals, and their applications in science and engineering.",
      videoUrl: videoUrls[4],
      isLive: false,
    },
  ];

  const getSubjectImage = (index: number): string => {
    const images = [biology, zoology1, physics, maths, chemistry1];
    return images[index % images.length];
  };

  const getSubjectFromTopic = (topic: string): string => {
    const lowerTopic = topic.toLowerCase();
    if (lowerTopic.includes('physics') || lowerTopic.includes('electrostatic') || lowerTopic.includes('units') || lowerTopic.includes('measurement')) {
      return "Physics";
    } else if (lowerTopic.includes('biology') || lowerTopic.includes('cell')) {
      return "Biology";
    } else if (lowerTopic.includes('zoology') || lowerTopic.includes('animal')) {
      return "Zoology";
    } else if (lowerTopic.includes('chemistry') || lowerTopic.includes('organic')) {
      return "Chemistry";
    } else if (lowerTopic.includes('math') || lowerTopic.includes('calculus')) {
      return "Maths";
    }
    return "Physics";
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const shouldShowLive = (startDate: string, endDate: string): boolean => {
    const now = new Date();
    const classStartTime = new Date(startDate);
    const classEndTime = new Date(endDate);
    const oneHourBefore = new Date(classStartTime.getTime() - (60 * 60 * 1000));

    return now >= oneHourBefore && now <= classEndTime;
  };

  const isClassExpired = (endDate: string): boolean => {
    const now = new Date();
    const classEndTime = new Date(endDate);
    return now > classEndTime;
  };

  const hasUpcomingClasses = (classes: ApiLiveClass[]): boolean => {
    const now = new Date();
    return classes.some(apiClass => {
      const classEndTime = new Date(apiClass.end_date);
      return now <= classEndTime;
    });
  };

  useEffect(() => {
    const fetchLiveClasses = async () => {
      if (!isLoggedIn) {
        setApiClasses([]);
        setLoading(false);
        return;
      }

      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";

        if (userData) {
          try {
            const parsedUserData = JSON.parse(userData);
            bearerToken = parsedUserData.token || "";
          } catch (error) {
            console.error("Error parsing user data:", error);
          }
        }

        if (!bearerToken) {
          console.error("No bearer token found in localStorage");
          setApiClasses([]);
          setLoading(false);
          return;
        }

        const response = await axios.get<ApiResponse>(
          `${import.meta.env.VITE_API_URL}/api/student/myclasses`,
          {
            headers: { Authorization: `Bearer ${bearerToken}` },
          }
        );

        // console.log("API Response:", response.data);

        if (response.data.success && response.data.data.liveClasses) {
          // Check if there are any upcoming (non-expired) classes
          if (!hasUpcomingClasses(response.data.data.liveClasses)) {
            setApiClasses([]);
            setLoading(false);
            return;
          }

          const validClasses = response.data.data.liveClasses
            .filter(apiClass => !isClassExpired(apiClass.end_date))
            .slice(0, 5);

          const formattedClasses: ClassInfo[] = validClasses.map((apiClass, index) => {
            const subject = getSubjectFromTopic(apiClass.short_name);
            const shouldBeLive = shouldShowLive(apiClass.start_date, apiClass.end_date);

            return {
              id: apiClass.id,
              src: getSubjectImage(index),
              alt: apiClass.short_name,
              subject: apiClass.short_name,
              time: formatTime(apiClass.start_date),
              topic: apiClass.long_name,
              date: formatDate(apiClass.start_date),
              genres: ["Live", subject, "Interactive"],
              description: apiClass.description || apiClass.long_name || "Live class session",
              videoUrl: videoUrls[index % videoUrls.length],
              language: "English",
              isLive: shouldBeLive,
              meetingId: apiClass.meeting_id,
              token: apiClass.token,
              startDate: apiClass.start_date,
              endDate: apiClass.end_date
            };
          });
          setApiClasses(formattedClasses);
        } else {
          setApiClasses([]);
        }
      } catch (error) {
        console.error("Error fetching live classes:", error);
        setApiClasses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLiveClasses();
  }, [isLoggedIn]);

  const [centerIndex, setCenterIndex] = useState(0);
  const [searchActive, setSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [animateKey, setAnimateKey] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [videoTimer, setVideoTimer] = useState<any>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [contentOpacity, setContentOpacity] = useState(1);
  const [cardSize, setCardSize] = useState({ width: 256, height: 160 });
  const hasNoLiveClasses = isLoggedIn && apiClasses.length === 0;
  const images = isLoggedIn && apiClasses.length > 0 
    ? apiClasses 
    : (hasNoLiveClasses ? [defaultImages[0]] : defaultImages);

  useEffect(() => {
    if (!selectedSubjectId && images.length > 0) {
      onSubjectSelect(images[0].id);
    }
  }, [selectedSubjectId, images, onSubjectSelect]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted, showVideo]);

  useEffect(() => {
    const handleResize = () => {
      const vh = window.innerHeight;
      if (vh < 600) {
        setCardSize({ width: 200, height: 120 });
      } else if (vh < 700) {
        setCardSize({ width: 220, height: 140 });
      } else {
        setCardSize({ width: 256, height: 160 });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!isMobile) {
      if (videoTimer) clearTimeout(videoTimer);
      setShowVideo(false);

      const timer = setTimeout(() => setShowVideo(true), 3000);
      setVideoTimer(timer);

      return () => clearTimeout(timer);
    }
  }, [centerIndex, isMobile]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification("");
    }, 3000);
  };

  const moveUp = () => {
    if (isAnimating || images.length === 0) return;
    setIsAnimating(true);
    setContentOpacity(0);
    setTimeout(() => {
      setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
      setAnimateKey((prev) => prev + 1);
      setTimeout(() => {
        setContentOpacity(1);
        setIsAnimating(false);
      }, 300);
    }, 300);
  };

  const moveDown = () => {
    if (isAnimating || images.length === 0) return;
    setIsAnimating(true);
    setContentOpacity(0);
    setTimeout(() => {
      setCenterIndex((prev) => (prev + 1) % images.length);
      setAnimateKey((prev) => prev + 1);
      setTimeout(() => {
        setContentOpacity(1);
        setIsAnimating(false);
      }, 300);
    }, 300);
  };

  const handleClick = (index: number) => {
    if (isAnimating || images.length === 0 || index === centerIndex) return;
    setIsAnimating(true);
    setContentOpacity(0);
    setTimeout(() => {
      setCenterIndex(index);
      setAnimateKey((prev) => prev + 1);
      setTimeout(() => {
        setContentOpacity(1);
        setIsAnimating(false);
      }, 300);
    }, 300);
  };

  const getDisplayImages = () => {
    if (images.length === 0) return [];
    if (images.length === 1) return [images[0]];
    if (images.length === 2) {
      const prevIndex = (centerIndex - 1 + images.length) % images.length;
      const nextIndex = (centerIndex + 1) % images.length;
      return [images[prevIndex], images[centerIndex], images[nextIndex]];
    }
    const prevIndex = (centerIndex - 1 + images.length) % images.length;
    const nextIndex = (centerIndex + 1) % images.length;
    return [images[prevIndex], images[centerIndex], images[nextIndex]];
  };

  const currentImage = images.length > 0 ? images[centerIndex] : null;

  // const handleTouchStart = (e: React.TouchEvent) => {
  //   setTouchStart(e.targetTouches[0].clientX);
  // };

  // const handleTouchMove = (e: React.TouchEvent) => {
  //   setTouchEnd(e.targetTouches[0].clientX);
  // };

  // const handleTouchEnd = () => {
  //   if (images.length === 0) return;

  //   if (touchStart - touchEnd > 50) {
  //     setCenterIndex((prev) => (prev + 1) % images.length);
  //   }

  //   if (touchStart - touchEnd < -50) {
  //     setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
  //   }
  // };




  const toggleMute = () => {
    if (!isLoggedIn) {
      showNotification("Please login to view live classes");
      return;
    }
    setIsMuted(!isMuted);
  };

  const handleJoinClass = (classInfo: ClassInfo) => {
    if (!isLoggedIn) {
      showNotification("Please login to join live classes");
      return;
    }
    // console.log("Token for class:", classInfo.token);
    // if (classInfo.token && classInfo.token.length > 0) {
    //   console.log("Token array:", classInfo.token);
    //   classInfo.token.forEach((token, index) => {
    //     console.log(`Token ${index + 1}:`, token);
    //   });
    // } else {
    //   // console.log("No token available for this class");
    // }

    history.push("/live-class", {
      classInfo: {
        id: classInfo.id,
        subject: classInfo.subject,
        topic: classInfo.topic,
        time: classInfo.time,
        date: classInfo.date,
        description: classInfo.description,
        image: classInfo.src,
        videoUrl: classInfo.videoUrl,
        language: classInfo.language,
        meetingId: classInfo.meetingId,
        token: classInfo.token
      }
    });
  };

  if (loading) {
    return (
      <div 
        className={`relative w-full overflow-hidden animate-pulse ${isDarkMode ? "bg-[#0B1221]" : "bg-gray-100"}`}
        style={{ height: isMobile || isTablet ? "85vh" : "calc(100vh - 64px)", marginBottom: isMobile ? "5rem" : "0" }}
      >
        {/* Desktop Skeleton View */}
        <div className="hidden md:flex flex-row h-full w-full">
           <div className="flex-1 flex flex-col justify-center pl-20 pr-8">
              <div className="flex gap-2 mb-4">
                 <div className={`h-4 w-12 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className={`h-4 w-12 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
              </div>
              <div className={`h-12 w-3/4 rounded mb-6 ${isDarkMode ? "bg-gray-700" : "bg-gray-400"}`} />
              <div className="flex gap-4 mb-6">
                 <div className={`h-4 w-20 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className={`h-4 w-20 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className={`h-4 w-20 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
              </div>
              <div className={`h-24 w-11/12 rounded-lg mb-8 ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
              <div className="flex flex-col gap-3">
                 <div className={`h-6 w-32 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className="flex gap-3">
                   <div className={`h-10 w-24 rounded-full ${isDarkMode ? "bg-gray-700" : "bg-gray-300"}`} />
                   <div className={`h-10 w-28 rounded-full ${isDarkMode ? "bg-gray-800" : "bg-gray-200"}`} />
                   <div className={`h-10 w-24 rounded-full ${isDarkMode ? "bg-gray-800" : "bg-gray-200"}`} />
                 </div>
              </div>
              <div className="flex gap-4 mt-8">
                 <div className={`h-12 w-36 rounded-lg ${isDarkMode ? "bg-red-900/30" : "bg-red-200"}`} />
                 <div className={`h-12 w-36 rounded-lg border ${isDarkMode ? "border-gray-700 bg-transparent" : "border-gray-300 bg-transparent"}`} />
              </div>
           </div>
           
           <div className="w-[450px] flex flex-col justify-center items-end gap-6 pr-12 relative">
              <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-l from-black/20 to-transparent"></div>
              <div className={`h-32 w-3/4 rounded-2xl ${isDarkMode ? "bg-gray-800" : "bg-gray-300"} opacity-40 shadow-xl`} />
              <div className={`h-48 w-full rounded-2xl ${isDarkMode ? "bg-gray-700" : "bg-gray-400"} shadow-2xl relative`}>
                 <div className={`absolute bottom-4 left-4 h-4 w-32 rounded ${isDarkMode ? "bg-gray-600" : "bg-gray-300"}`} />
                 <div className={`absolute bottom-0 left-0 right-0 h-1 rounded-b-2xl ${isDarkMode ? "bg-red-900/50" : "bg-red-300"}`} />
              </div>
              <div className={`h-32 w-3/4 rounded-2xl ${isDarkMode ? "bg-gray-800" : "bg-gray-300"} opacity-40 shadow-xl`} />
           </div>
        </div>

        {/* Mobile / Tablet Skeleton View */}
        <div className="flex md:hidden flex-col h-full w-full">
           <div className={`relative w-full h-[45%] ${isDarkMode ? "bg-gray-800" : "bg-gray-300"} rounded-b-3xl shadow-lg`}>
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                 <div className={`h-2 w-2 rounded-full ${isDarkMode ? "bg-gray-600" : "bg-gray-400"}`} />
                 <div className={`h-2 w-6 rounded-full ${isDarkMode ? "bg-gray-500" : "bg-gray-500"}`} />
                 <div className={`h-2 w-2 rounded-full ${isDarkMode ? "bg-gray-600" : "bg-gray-400"}`} />
              </div>
           </div>
           
           <div className="flex-1 p-6 flex flex-col">
              <div className={`h-8 w-3/4 rounded mb-4 mt-2 ${isDarkMode ? "bg-gray-700" : "bg-gray-400"}`} />
              <div className="flex gap-3 mb-6">
                 <div className={`h-4 w-20 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className={`h-4 w-16 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 <div className={`h-4 w-16 rounded ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
              </div>
              <div className={`h-20 w-full rounded mb-6 ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
              
              <div className="mt-auto flex flex-col gap-3">
                 <div className="flex overflow-hidden gap-2">
                   <div className={`h-8 w-20 rounded-full shrink-0 ${isDarkMode ? "bg-gray-700" : "bg-gray-400"}`} />
                   <div className={`h-8 w-24 rounded-full shrink-0 ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                   <div className={`h-8 w-20 rounded-full shrink-0 ${isDarkMode ? "bg-gray-800" : "bg-gray-300"}`} />
                 </div>
                 <div className={`h-12 w-full rounded-xl mt-2 ${isDarkMode ? "bg-red-900/30" : "bg-red-200"}`} />
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <div className={`relative w-full overflow-hidden mb-20 ${isDarkMode ? "bg-[#091E37]" : "bg-gray-100"}`}>
        {notification && (
          <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
            {notification}
          </div>
        )}
        <div className="h-full flex flex-col">
          {currentImage && (
            <>
              <div
                className="relative w-full rounded-xl overflow-hidden mx-auto"
                onTouchStart={(e) => {
                  setTouchStart({
                    x: e.targetTouches[0].clientX,
                    y: e.targetTouches[0].clientY,
                    time: Date.now()
                  });
                  setTouchEnd({
                    x: e.targetTouches[0].clientX,
                    y: e.targetTouches[0].clientY,
                    time: Date.now()
                  });
                }}
                onTouchMove={(e) => {
                  setTouchEnd({
                    x: e.targetTouches[0].clientX,
                    y: e.targetTouches[0].clientY,
                    time: Date.now()
                  });
                }}
                onTouchEnd={(e) => {
                  if (images.length === 0 || isAnimating) return;

                  const touchStartObj = touchStart;
                  const touchEndObj = touchEnd;

                  if (!touchStartObj || !touchEndObj) return;
                  const swipeDistanceX = touchStartObj.x - touchEndObj.x;
                  const swipeDistanceY = touchStartObj.y - touchEndObj.y;
                  const swipeTime = touchEndObj.time - touchStartObj.time;
                  const swipeThreshold = 50;
                  const maxSwipeTime = 300;
                  if (
                    Math.abs(swipeDistanceX) > swipeThreshold &&
                    Math.abs(swipeDistanceX) > Math.abs(swipeDistanceY) &&
                    swipeTime < maxSwipeTime
                  ) {
                    e.preventDefault();

                    if (swipeDistanceX > swipeThreshold) {
                      setCenterIndex((prev) => (prev + 1) % images.length);
                    } else if (swipeDistanceX < -swipeThreshold) {
                      setCenterIndex((prev) => (prev - 1 + images.length) % images.length);
                    }
                  }
                }}
              >
                <div
                  className="cursor-pointer w-full h-full active:scale-95 transition-transform duration-150"
                  onClick={() => {
                    handleJoinClass(currentImage);
                  }}
                >
                  <img
                    src={currentImage.src}
                    alt={currentImage.alt}
                    className="w-full h-60 object-contain bg-black"
                  />
                  {currentImage.isLive && (
                    <div className="absolute top-4 right-4 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                      <span className="text-red-400">●</span> LIVE
                    </div>
                  )}
                  <div className={`absolute bottom-4 left-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                    <h3 className="font-bold text-lg">{currentImage.subject}</h3>
                    <p className="text-sm">{currentImage.topic}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoinClass(currentImage);
                    }}
                    className={`absolute bottom-4 right-4 text-white p-2 rounded-full flex items-center justify-center transition-all duration-300 bg-red-600 hover:bg-red-700 active:scale-95`}
                  >
                    <FaPlay className="text-sm" />
                  </button>
                </div>
              </div>

              {/* Indicator Dots */}
              <div className="flex justify-center space-x-2 my-4">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (!isAnimating) {
                        handleClick(index);
                      }
                    }}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${index === centerIndex
                      ? 'bg-red-600 w-4'
                      : isDarkMode
                        ? 'bg-white/50'
                        : 'bg-black/50'
                      }`}
                  />
                ))}
              </div>
              <div className={`flex-1 p-4 overflow-y-auto ${isDarkMode ? "bg-[#091E37]" : "bg-gray-100"}`}>
                <div className="mb-4">
                  {hasNoLiveClasses ? (
                    <div className="animate-fade-in">
                      <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>No Live Classes Available</h2>
                      <p className={`text-sm ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                        You have no live classes scheduled for today. Check back later for upcoming sessions.
                      </p>
                    </div>
                  ) : (
                    <>
                      <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                        {currentImage.topic}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
                          <FaCalendarAlt className={isDarkMode ? "text-white" : "text-gray-700"} />
                          <span className="ml-1">{currentImage.date}</span>
                        </div>
                        <div className={isDarkMode ? "text-white" : "text-gray-700"}>●</div>
                        <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
                          <FaClock className={isDarkMode ? "text-white" : "text-gray-700"} />
                          <span className="ml-1">{currentImage.time}</span>
                        </div>
                        <div className={isDarkMode ? "text-white" : "text-gray-700"}>●</div>
                        <div className={`flex items-center gap-1 text-sm ${isDarkMode ? "text-white" : "text-gray-700"}`}>
                          <FaGlobe className={isDarkMode ? "text-white" : "text-gray-700"} />
                          <span className="ml-1">{currentImage.language}</span>
                        </div>
                      </div>
                      <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                        {currentImage.description}
                      </p>
                    </>
                  )}
                </div>

                <div className="mb-6">
                  <h3 className={`text-lg font-semibold mb-3 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                    Select Subject:
                  </h3>
                  <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-hide">
                    {defaultImages.map((subj) => {
                      const isSelected = selectedSubjectId === subj.id;
                      return (
                        <button
                          key={subj.id}
                          onClick={() => {
                            if (!isAnimating) {
                              onSubjectSelect(subj.id);
                            }
                          }}
                          className={`px-4 py-2 text-sm rounded-full font-medium whitespace-nowrap transition-colors flex-shrink-0 ${isSelected
                            ? isDarkMode
                              ? "bg-white text-black"
                              : "bg-[#091E37] text-white"
                            : isDarkMode
                              ? "text-white bg-white/20"
                              : "text-gray-900 bg-gray-200"
                            }`}
                        >
                          {subj.subject}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <style>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      </div>
    );
  }

  if (isTablet) {
    return (
      <div className="flex flex-col w-full h-full relative overflow-hidden">
        {notification && (
          <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
            {notification}
          </div>
        )}
        {currentImage && (
          <>
            <div
              className="relative w-full h-1/2 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: showVideo ? "none" : `url(${currentImage.src})` }}
            >
              {showVideo && (
                <video
                  ref={videoRef}
                  key={currentImage.videoUrl}
                  src={currentImage.videoUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  className="w-full h-full object-cover"
                  onError={() => setShowVideo(false)}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent w-1/2"></div>

              {showVideo && isLoggedIn && (
                <button
                  onClick={toggleMute}
                  className="absolute top-4 right-4 z-30 p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg"
                >
                  {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                </button>
              )}
            </div>

            <div className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-black/80 to-black">
              {hasNoLiveClasses ? (
                <div className="mb-8 animate-fade-in">
                  <h1 className="text-3xl font-bold text-white mb-4">No Live Classes Available</h1>
                  <p className="text-white text-sm max-w-2xl leading-relaxed">
                    You have no live classes scheduled for today. Check back later for upcoming sessions.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex gap-2 mb-4">
                    {currentImage.genres.map((genre, index) => (
                      <React.Fragment key={genre}>
                        <span className="text-white text-sm font-medium">{genre}</span>
                        {index < currentImage.genres.length - 1 && (
                          <span className="text-red-500 text-sm">●</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  <h1 className="text-3xl font-bold text-white mb-4">{currentImage.topic}</h1>
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <div className="flex items-center gap-1 text-white">
                      <FaCalendarAlt className="text-xs" />
                      <span className="ml-1 text-sm">{currentImage.date}</span>
                    </div>
                    <div className="text-white">●</div>
                    <div className="text-white flex items-center gap-1">
                      <FaClock className="text-xs mr-1" />
                      <span className="text-sm">{currentImage.time}</span>
                    </div>
                    <div className="text-white">●</div>
                    <div className="flex items-center gap-1 text-white">
                      <FaGlobe className="text-xs mr-1" />
                      <span className="text-sm">{currentImage.language}</span>
                    </div>
                  </div>
                  <p className="text-white text-sm max-w-2xl mb-8 leading-relaxed">
                    {currentImage.description}
                  </p>
                </>
              )}

              <div className="flex flex-wrap gap-4 mb-8">
                {defaultImages.map((subj) => {
                  const isSelected = selectedSubjectId === subj.id;
                  return (
                    <button
                      key={subj.id}
                      onClick={() => onSubjectSelect(subj.id)}
                      className={`px-4 py-2 text-xs rounded-full font-medium transition-all duration-300 ${isSelected ? "bg-white text-black shadow-lg" : "text-white hover:bg-white/20"
                        }`}
                    >
                      {subj.subject}
                    </button>
                  );
                })}
              </div>

              <div className={`p-4 rounded-lg mb-6 ${isDarkMode ? "bg-white/10" : "bg-gray-200/20"}`}>
                <div className="flex items-center">
                  {searchActive ? (
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses..."
                      autoFocus
                      className="flex-1 px-4 py-2 text-sm rounded-full outline-none bg-white/20 text-white placeholder-white/70 backdrop-blur-sm"
                      onBlur={() => setSearchActive(false)}
                    />
                  ) : (
                    <button
                      onClick={() => setSearchActive(true)}
                      className="flex items-center gap-3 p-3 rounded-full text-white hover:bg-white/20 transition-all duration-300 w-full"
                    >
                      <FaSearch className="text-sm" />
                      <span className="text-sm">Search courses...</span>
                    </button>
                  )}
                </div>
              </div>

              {!hasNoLiveClasses && (
                <button
                  onClick={() => handleJoinClass(currentImage)}
                  className={`py-3 px-6 rounded-lg flex items-center text-sm font-semibold transition-all duration-300 bg-[#123a66] hover:bg-[#0f2e52] text-white hover:scale-105`}
                >
                  <FaPlay className="mr-3 text-xs" /> Join Class
                </button>
              )}
            </div>
            {images.length > 1 && (
              <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
                <button
                  onClick={moveUp}
                  className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 mb-4"
                >
                  <FaChevronUp className="text-sm" />
                </button>
                <button
                  onClick={moveDown}
                  className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95"
                >
                  <FaChevronDown className="text-sm" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full relative overflow-hidden h-[88vh] top-2 ">
      {notification && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
          {notification}
        </div>
      )}
      {currentImage && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: showVideo ? "none" : `url(${currentImage.src})` }}
          >
            {showVideo && (
              <video
                ref={videoRef}
                key={currentImage.videoUrl}
                src={currentImage.videoUrl}
                autoPlay
                loop
                muted={isMuted}
                className="w-full h-full object-cover"
                onError={() => setShowVideo(false)}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent w-1/2"></div>

            {showVideo && isLoggedIn && (
              <button
                onClick={toggleMute}
                className="absolute top-4 right-4 z-30 p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg"
              >
                {isMuted ? <FaVolumeMute className="text-sm" /> : <FaVolumeUp className="text-sm" />}
              </button>
            )}
          </div>

          {!hasNoLiveClasses && (
            <div className="relative z-10 flex flex-col justify-center items-center pl-16 w-80 gap-2" style={{ minHeight: `${cardSize.height * 3 + 80}px` }}>
              {images.length > 1 && (
                <>
                  <div className="flex justify-center mb-2">
                    <div
                      onClick={moveUp}
                      className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 cursor-pointer"
                    >
                      <FaChevronUp className="text-sm" />
                    </div>
                  </div>
                </>
              )}

              {getDisplayImages().map((img, index) => {
                let animationClass = "";
                if (images.length > 1) {
                  animationClass =
                    index === 0
                      ? "animate-slide-up-from-bottom"
                      : index === 2
                        ? "animate-slide-down-from-top"
                        : "animate-fade-in-scale";
                } else {
                  animationClass = "animate-fade-in-scale";
                }

                return (
                  <div
                    key={`${img.id}-${animateKey}-${index}`}
                    className={`relative cursor-pointer transition-all duration-500 transform ${images.length === 1
                      ? "z-20 brightness-90 shadow-2xl"
                      : index === 1
                        ? "z-20 brightness-90 shadow-2xl"
                        : "z-10 hover:brightness-110 opacity-90"
                      } ${animationClass}`}
                    style={{ animationDuration: "500ms", animationFillMode: "both" }}
                    onClick={() => {
                      if (images.length === 1) return;
                      const targetIndex = (centerIndex - 1 + index + images.length) % images.length;
                      if (targetIndex !== centerIndex) {
                        handleClick(targetIndex);
                      }
                    }}
                  >
                    <div
                      className="relative rounded-xl overflow-hidden shadow-xl bg-black/10 backdrop-blur-sm border border-white/20"
                      style={{ width: `${cardSize.width}px`, height: `${cardSize.height}px` }}
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      {img.isLive && (
                        <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                          <span className="text-red-400">●</span> LIVE
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 text-white">
                        <h3 className="font-bold text-sm mb-1 drop-shadow-lg">{img.subject}</h3>
                        <p className="text-xs opacity-95 flex items-center gap-1 drop-shadow-md">
                          <FaCalendarAlt className="text-xs" />
                          {img.date}
                        </p>
                        <p className="text-xs opacity-85 flex items-center gap-1 drop-shadow-md">
                          <FaClock className="text-xs" />
                          {img.time}
                        </p>
                      </div>
                      {index === 1 && images.length > 1 && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-600 animate-pulse shadow-lg"></div>
                      )}
                    </div>
                  </div>
                );
              })}

              {images.length > 1 && (
                <div className="flex justify-center mt-2">
                  <div
                    onClick={moveDown}
                    className="p-2 bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-all duration-300 hover:scale-110 border border-white/20 shadow-lg active:scale-95 cursor-pointer"
                  >
                    <FaChevronDown className="text-sm" />
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            className="flex-1 flex flex-col justify-center items-start pl-20 pr-8 relative z-10"
            style={{ opacity: contentOpacity, transition: "opacity 300ms ease-in-out" }}
          >
            {hasNoLiveClasses ? (
              <div className="mb-8 animate-fade-in">
                <h1 className="text-4xl font-bold text-white mb-4">No Live Classes Available</h1>
                <p className="text-white text-lg max-w-2xl leading-relaxed">
                  You have no live classes scheduled for today. Check back later for upcoming sessions.
                </p>
              </div>
            ) : (
              <>
                <div className="flex gap-2 mb-4 animate-fade-in">
                  {currentImage.genres.map((genre, index) => (
                    <React.Fragment key={genre}>
                      <span className="text-white text-xs font-medium">{genre}</span>
                      {index < currentImage.genres.length - 1 && (
                        <span className="text-red-500 text-xs">●</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <h1 className="text-4xl font-bold text-white mb-4 animate-fade-in">{currentImage.topic}</h1>
                <div className="flex items-center gap-4 mb-6 animate-fade-in">
                  <div className="flex items-center gap-1 text-white">
                    <FaCalendarAlt className="text-xs" />
                    <span className="ml-1 text-sm">{currentImage.date}</span>
                  </div>
                  <div className="text-white">●</div>
                  <div className="text-white flex items-center gap-1">
                    <FaClock className="text-xs mr-1" />
                    <span className="text-sm">{currentImage.time}</span>
                  </div>
                  <div className="text-white">●</div>
                  <div className="flex items-center gap-1 text-white">
                    <FaGlobe className="text-xs mr-1" />
                    <span className="text-sm">{currentImage.language}</span>
                  </div>
                </div>
                <p className="text-white text-sm max-w-2xl mb-8 leading-relaxed animate-fade-in">
                  {currentImage.description}
                </p>
                <button
                  onClick={() => handleJoinClass(currentImage)}
                  className={`py-3 px-6 rounded-lg flex items-center text-sm font-semibold transition-all duration-300 bg-[#123a66] hover:bg-[#0f2e52] text-white hover:scale-105 animate-fade-in`}
                >
                  <FaPlay className="mr-3 text-xs" /> Join Class
                </button>
              </>
            )}
          </div>
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-20">
            <div className="flex items-center gap-6 bg-black/40 backdrop-blur-sm rounded-full px-6 py-3">
              <div className="flex gap-3">
                {defaultImages.map((subj) => {
                  const isSelected = selectedSubjectId === subj.id;
                  return (
                    <button
                      key={subj.id}
                      onClick={() => onSubjectSelect(subj.id)}
                      className={`px-4 py-2 text-xs rounded-full font-medium transition-all duration-300 ${isSelected ? "bg-white text-black shadow-lg" : "text-white hover:bg-white/20"
                        }`}
                    >
                      {subj.subject}
                    </button>
                  );
                })}
              </div>
              <div className="border-l border-white/30 pl-4">
                {searchActive ? (
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search courses..."
                    autoFocus
                    className="px-3 py-1 text-xs rounded-full outline-none bg-white/20 text-white placeholder-white/70 backdrop-blur-sm w-32"
                    onBlur={() => setSearchActive(false)}
                  />
                ) : (
                  <button
                    onClick={() => setSearchActive(true)}
                    className="p-1 rounded-full text-white hover:bg-white/20 transition-all duration-300"
                  >
                    <FaSearch className="text-xs" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LiveClass;