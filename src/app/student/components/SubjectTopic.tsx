





// import React, { useRef, useState, useEffect, useCallback } from "react";
// import { subjectsData } from "./data/subject";
// import {
//   FaChevronLeft,
//   FaChevronRight,
//   FaEllipsisV,
//   FaUserCircle,
//   FaLock,
  
// } from "react-icons/fa";
// import { useHistory } from "react-router-dom";
// import image1 from "../assets/chemistry/01.png";
// import image2 from "../assets/chemistry/02.png";
// import image3 from "../assets/chemistry/03.png";
// import image4 from "../assets/chemistry/04.png";
// import image5 from "../assets/chemistry/05.png";
// import image6 from "../assets/chemistry/06.png";
// import image7 from "../assets/chemistry/07.png";
// import image8 from "../assets/chemistry/08.png";
// import image9 from "../assets/chemistry/10.png";
// import image10 from "../assets/chemistry/08@2x.png";
// import image11 from "../assets/chemistry/09.png";
// import image12 from "../assets/chemistry/09@2x.png";
// import image13 from "../assets/chemistry/10@2x.png";
// import image14 from "../assets/chemistry/11@2x.png";
// import image15 from "../assets/chemistry/12@2x.png";
// import image16 from "../assets/chemistry/13@2x.png";
// import image17 from "../assets/chemistry/13.png";
// import image18 from "../assets/chemistry/14.png";
// import image19 from "../assets/chemistry/15.png";
// import image20 from "../assets/chemistry/Lecture 04.png";
// import image21 from "../assets/chemistry/13@2x.png";
// import image22 from "../assets/chemistry/14@2x.png";
// import image23 from "../assets/chemistry/15@2x.png";
// import image24 from "../assets/chemistry/16@2x.png";
// import image25 from "../assets/chemistry/17@2x.png";
// import image26 from "../assets/chemistry/18@2x.png";
// import image27 from "../assets/chemistry/19@2x.png";
// import image28 from "../assets/chemistry/20@2x.png";
// import image29 from "../assets/chemistry/25@2x.png";
// import image30 from "../assets/chemistry/Lecture 05.png";
// import image31 from "../assets/chemistry/Lecture 04.png";
// import { useAuth } from "../../auth/AuthContext";

// interface SubjectTopicProps {
//   selectedSubjectId: number | null;
//   isDarkMode: boolean;
// }

// interface Video {
//   key: string;
//   url: string;
// }

// const allImages = [
//   image1, image2, image3, image4, image5, image6, image7, image8, image9, image10,
//   image11, image12, image13, image14, image15, image16, image17, image18, image19, image20,
//   image21, image22, image23, image24, image25, image26, image27, image28, image29, image30, image31
// ];

// const providedVideos = [
//   { key: "PTS+Introduction+Quantum+Mechanical+Model.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4" },
//   { key: "Capacitor.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Capacitor.mp4" },
//   { key: "Divya+Bio.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4" },
//   { key: "PTS+_+HUP.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+_+HUP.mp4" },
//   { key: "Basics+Of+Bond+Formation.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4" },
//   { key: "SN+Reactions+PTS.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/SN+Reactions+PTS.mp4" },
//   { key: "Solutions+3.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Solutions+3.mp4" }
// ];

// const SubjectTopic: React.FC<SubjectTopicProps> = ({
//   selectedSubjectId,
//   isDarkMode,
// }) => {
//   const history = useHistory();
//   const { isLoggedIn } = useAuth();
//   const subject = subjectsData.find((subj) => subj.id === selectedSubjectId);

//   const [visibleChapters, setVisibleChapters] = useState<number>(2);
//   const [loadingMore, setLoadingMore] = useState<boolean>(false);
//   const [videos] = useState<Video[]>(providedVideos);
//   const [videoLoading] = useState<boolean>(false);
//   const [videoError] = useState<string | null>(null);
//   const [scrollPositions, setScrollPositions] = useState<{ [key: string]: number }>({});
//   const [topicImages, setTopicImages] = useState<{ [key: string]: string }>({});
//   const [topicVideos, setTopicVideos] = useState<{ [key: string]: string }>({});
//   const [hoveredCard, setHoveredCard] = useState<string | null>(null);
//   const [, setHoveredRow] = useState<number | null>(null);
//   const [showMenu, setShowMenu] = useState<string | null>(null);
//   const [isMobile, setIsMobile] = useState(false);
//   const [hoveredContainerSide, setHoveredContainerSide] = useState<{
//     index: number;
//     side: "left" | "right" | null;
//   }>({ index: -1, side: null });
//   const [hoveredArrow, setHoveredArrow] = useState<{
//     index: number;
//     side: "left" | "right" | null;
//   }>({ index: -1, side: null });
//   const [, setPlayingVideos] = useState<{ [key: string]: boolean }>({});
//   const [videoProgress, setVideoProgress] = useState<{ [key: string]: number }>({});
//   const [videoTimes, setVideoTimes] = useState<{ [key: string]: { current: string, total: string } }>({});
//   const [showLoginPrompt, setShowLoginPrompt] = useState<boolean>(false);
//   const [viewAllOverlay, setViewAllOverlay] = useState<{
//     isOpen: boolean;
//     chapter: any | null;
//     chapterIndex: number;
//   }>({
//     isOpen: false,
//     chapter: null,
//     chapterIndex: -1
//   });

//   const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
//   const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
//   const autoScrollIntervals = useRef<(number | null)[]>([]);
//   const loadMoreRef = useRef<HTMLDivElement | null>(null);
//   // const overlayRef = useRef<HTMLDivElement>(null);

//   const formatTime = (seconds: number) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = Math.floor(seconds % 60);
//     return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
//   };

//   // Function to generate sample description based on topic name
//   const getTopicDescription = (topicName: string) => {
//     return `This topic covers ${topicName.toLowerCase()} in detail, including fundamental concepts, practical applications, and problem-solving techniques that will help you master the subject.`;
//   };

//   const getStableImage = useCallback((chapterIndex: number, topicIndex: number) => {
//     const key = `${chapterIndex}-${topicIndex}`;

//     if (topicImages[key]) {
//       return topicImages[key];
//     }

//     const imageIndex = (chapterIndex * 100 + topicIndex) % allImages.length;
//     return allImages[imageIndex];
//   }, [topicImages]);

//   const getStableVideo = useCallback((chapterIndex: number, topicIndex: number) => {
//     const key = `${chapterIndex}-${topicIndex}`;
//     if (topicVideos[key]) {
//       return topicVideos[key];
//     }

//     if (videos.length === 0) return "";
//     const videoIndex = (chapterIndex * 100 + topicIndex) % videos.length;
//     return videos[videoIndex].url;
//   }, [topicVideos, videos]);

//   const getInfiniteTopics = useCallback((topics: any[]) => {
//     return [...topics, ...topics, ...topics];
//   }, []);

//   const startAutoScroll = useCallback((index: number) => {
//     if (autoScrollIntervals.current[index]) return;

//     autoScrollIntervals.current[index] = window.setInterval(() => {
//       const container = scrollRefs.current[index];
//       if (!container) return;

//       const cardWidth = container.querySelector(".card-item")?.clientWidth || 300;
//       const gap = 24;
//       const scrollAmount = cardWidth + gap; // Scroll only 1 card at a time
//       const maxScrollLeft = container.scrollWidth - container.clientWidth;
//       const currentPosition = scrollPositions[`${index}`] || 0;

//       let newPosition = currentPosition + scrollAmount;

//       if (newPosition >= maxScrollLeft) {
//         newPosition = maxScrollLeft;
//         stopAutoScroll(index);
//       }

//       container.scrollTo({
//         left: newPosition,
//         behavior: 'smooth'
//       });

//       setScrollPositions(prev => ({
//         ...prev,
//         [`${index}`]: newPosition
//       }));
//     }, 3000);
//   }, [scrollPositions]);

//   const stopAutoScroll = useCallback((index: number) => {
//     if (autoScrollIntervals.current[index]) {
//       clearInterval(autoScrollIntervals.current[index]!);
//       autoScrollIntervals.current[index] = null;
//     }
//   }, []);

//   const scrollCards = useCallback((index: number, direction: "left" | "right") => {
//     const container = scrollRefs.current[index];
//     if (!container) return;

//     const cardWidth = container.querySelector(".card-item")?.clientWidth || 300;
//     const gap = 24;
//     const scrollAmount = cardWidth + gap; 
//     const maxScrollLeft = container.scrollWidth - container.clientWidth;
//     const currentPosition = scrollPositions[`${index}`] || 0;

//     let newPosition;

//     if (direction === "right") {
//       newPosition = currentPosition + scrollAmount;
//       if (newPosition >= maxScrollLeft) {
//         newPosition = maxScrollLeft;
//       }
//     } else {
//       newPosition = currentPosition - scrollAmount;
//       if (newPosition <= 0) {
//         newPosition = 0;
//       }
//     }

//     container.scrollTo({
//       left: newPosition,
//       behavior: 'smooth'
//     });

//     setScrollPositions(prev => ({
//       ...prev,
//       [`${index}`]: newPosition
//     }));
//   }, [scrollPositions]);

//   const handleRowMouseEnter = useCallback((index: number) => {
//     setHoveredRow(index);
//     stopAutoScroll(index);
//   }, [stopAutoScroll]);

//   const handleRowMouseLeave = useCallback((index: number) => {
//     setHoveredRow(null);
//     setHoveredContainerSide({ index: -1, side: null });
//     setHoveredArrow({ index: -1, side: null });
//     startAutoScroll(index);
//   }, [startAutoScroll]);

//   const handleContainerHover = useCallback((index: number, e: React.MouseEvent) => {
//     if (isMobile) return;

//     const container = e.currentTarget;
//     const rect = container.getBoundingClientRect();
//     const x = e.clientX - rect.left;
//     const width = rect.width;

//     if (x < width * 0.2) {
//       setHoveredContainerSide({ index, side: "left" });
//     }
//     else if (x > width * 0.8) {
//       setHoveredContainerSide({ index, side: "right" });
//     } else {
//       setHoveredContainerSide({ index: -1, side: null });
//     }
//   }, [isMobile]);

//   const handleArrowHover = useCallback((index: number, side: "left" | "right") => {
//     setHoveredArrow({ index, side });
//   }, []);

//   const handleArrowLeave = useCallback(() => {
//     setHoveredArrow({ index: -1, side: null });
//   }, []);

//   const handleMenuToggle = useCallback((cardId: string, e: React.MouseEvent) => {
//     e.stopPropagation();
//     setShowMenu(showMenu === cardId ? null : cardId);
//   }, [showMenu]);

//   const handleMenuOption = useCallback((option: string, chapter: any, topic: any) => {
//     setShowMenu(null);
//     switch (option) {
//       case "watch":
//         handlePlay(chapter, topic);
//         break;
//       case "bookmark":
//         break;
//       case "share":
//         break;
//     }
//   }, []);

//   const handlePlay = useCallback((chapter: any, topic: any) => {
//     const chapterNumberMatch = chapter.chapterId.toString().match(/\d+/);
//     const chapterNumber = chapterNumberMatch ? chapterNumberMatch[0] : "1";
//     const chapterIndex = subject?.chapters.findIndex(c => c.chapterId === chapter.chapterId) || 0;
//     const topicIndex = chapter.topics.findIndex((t: any) => t.name === topic.name);
//     const videoUrl = getStableVideo(chapterIndex, topicIndex);

//     history.push({
//       pathname: `/course/${chapter.chapterName.replace(/\s+/g, "-")}/chapter-${chapterNumber}`,
//       state: {
//         subjectName: chapter.subjectName,
//         courseName: chapter.chapterName,
//         courseId: chapter.chapterId,
//         topicName: topic.name,
//         duration: topic.duration,
//         videoUrl: videoUrl,
//       },
//     });
//   }, [history, subject, getStableVideo]);

//   const handleCardHover = useCallback((uniqueId: string, chapterIndex: number) => {
//     setHoveredCard(uniqueId);
//     setHoveredRow(chapterIndex);
//     stopAutoScroll(chapterIndex);

//     setPlayingVideos(prev => ({
//       ...prev,
//       [uniqueId]: true
//     }));
//   }, [stopAutoScroll]);

//   const handleCardLeave = useCallback((uniqueId: string, chapterIndex: number) => {
//     setHoveredCard(null);
//     startAutoScroll(chapterIndex);

//     setPlayingVideos(prev => ({
//       ...prev,
//       [uniqueId]: false
//     }));
//   }, [startAutoScroll]);

//   const handleTimeUpdate = useCallback((uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
//     const video = e.target as HTMLVideoElement;
//     const progress = (video.currentTime / video.duration) * 100;

//     setVideoProgress(prev => ({
//       ...prev,
//       [uniqueId]: progress
//     }));

//     setVideoTimes(prev => ({
//       ...prev,
//       [uniqueId]: {
//         current: formatTime(video.currentTime),
//         total: formatTime(video.duration)
//       }
//     }));
//   }, [formatTime]);

//   const handleLoadedMetadata = useCallback((uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
//     const video = e.target as HTMLVideoElement;
//     setVideoTimes(prev => ({
//       ...prev,
//       [uniqueId]: {
//         current: "0:00",
//         total: formatTime(video.duration)
//       }
//     }));
//   }, [formatTime]);

//   const handleProgressClick = useCallback((uniqueId: string, e: React.MouseEvent<HTMLDivElement>) => {
//     e.stopPropagation();
//     const video = videoRefs.current[uniqueId];
//     if (!video) return;

//     const progressBar = e.currentTarget;
//     const rect = progressBar.getBoundingClientRect();
//     const clickPosition = (e.clientX - rect.left) / rect.width;
//     const newTime = clickPosition * video.duration;

//     video.currentTime = newTime;

//     setVideoTimes(prev => ({
//       ...prev,
//       [uniqueId]: {
//         ...prev[uniqueId],
//         current: formatTime(newTime)
//       }
//     }));
//   }, [formatTime]);

//   const handleViewAllClick = useCallback((chapter: any, chapterIndex: number) => {
//     history.push({
//       pathname: `/subject/${subject?.name.replace(/\s+/g, "-")}/chapter-${chapterIndex + 1}`,
//       state: {
//         subject: subject,
//         chapter: chapter,
//         chapterIndex: chapterIndex
//       }
//     });
//   }, [history, subject]);

//   const handleCloseOverlay = useCallback(() => {
//     setViewAllOverlay({
//       isOpen: false,
//       chapter: null,
//       chapterIndex: -1
//     });
//   }, []);
//   console.log(handleCloseOverlay);

//   useEffect(() => {
//     if (!subject) return;

//     const newTopicImages: { [key: string]: string } = {};
//     const newTopicVideos: { [key: string]: string } = {};

//     subject.chapters.forEach((chapter, chapterIndex) => {
//       chapter.topics.forEach((_, topicIndex) => {
//         const key = `${chapterIndex}-${topicIndex}`;
//         const imageIndex = (chapterIndex * 100 + topicIndex) % allImages.length;
//         newTopicImages[key] = allImages[imageIndex];
//         if (videos.length > 0) {
//           const videoIndex = (chapterIndex * 100 + topicIndex) % videos.length;
//           newTopicVideos[key] = videos[videoIndex].url;
//         }
//       });
//     });

//     setTopicImages(newTopicImages);
//     setTopicVideos(newTopicVideos);
//   }, [subject, videos]);

//   useEffect(() => {
//     if (!subject) return;

//     setVisibleChapters(2);
//     setLoadingMore(false);
//     const newPositions: { [key: string]: number } = {};
//     subject.chapters.forEach((_, index) => {
//       newPositions[`${index}`] = 0;
//     });
//     setScrollPositions(newPositions);
//   }, [selectedSubjectId, subject]);

//   useEffect(() => {
//     const checkIfMobile = () => setIsMobile(window.innerWidth <= 768);
//     checkIfMobile();
//     window.addEventListener("resize", checkIfMobile);
//     return () => window.removeEventListener("resize", checkIfMobile);
//   }, []);

//   useEffect(() => {
//     if (!loadMoreRef.current || !subject) return;

//     const observer = new IntersectionObserver((entries) => {
//       if (entries[0].isIntersecting && !loadingMore && visibleChapters < subject.chapters.length) {
//         setLoadingMore(true);

//         setTimeout(() => {
//           setVisibleChapters((prev) =>
//             Math.min(prev + 2, subject.chapters.length)
//           );
//           setLoadingMore(false);
//         }, 1000);
//       }
//     });

//     observer.observe(loadMoreRef.current);

//     return () => {
//       if (loadMoreRef.current) {
//         observer.unobserve(loadMoreRef.current);
//       }
//     };
//   }, [subject, loadingMore, visibleChapters]);

//   useEffect(() => {
//     for (let i = 0; i < visibleChapters; i++) {
//       startAutoScroll(i);
//     }

//     return () => {
//       autoScrollIntervals.current.forEach((interval) => {
//         if (interval) clearInterval(interval);
//       });
//     };
//   }, [visibleChapters, startAutoScroll]);

//   useEffect(() => {
//     if (viewAllOverlay.isOpen) {
//       document.body.style.overflow = 'hidden';
//     } else {
//       document.body.style.overflow = 'unset';
//     }

//     return () => {
//       document.body.style.overflow = 'unset';
//     };
//   }, [viewAllOverlay.isOpen]);

//   if (!subject) {
//     return (
//       <div
//         className={`p-6 flex justify-center items-center ${
//           isDarkMode ? "bg- text-white" : "bg-white text-black"
//         }`}
//       >
//         <p>No subject selected</p>
//       </div>
//     );
//   }
//   const reversedChapters = [...subject.chapters].reverse();

//   return (
//     <div
//       className={`px-2 py-8 relative bottom-20 md:bottom-0 ${
//         isDarkMode ? "bg-transparent text-white" : "bg-white text-black"
//       }`}
//     >
//       <h2 className="text-3xl font-semibold mb-4">{subject.name} Recorded Lectures</h2>

//       {videoError && (
//         <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
//           <p className="font-bold">Warning</p>
//           <p>{videoError}. Using sample videos instead.</p>
//         </div>
//       )}

//       {showLoginPrompt && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className={`p-6 rounded-lg shadow-lg max-w-md w-full mx-4 ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-black"}`}>
//             <h3 className="text-xl font-semibold mb-4">Login Required</h3>
//             <p className="mb-6">Please log in to access all topics and features.</p>
//             <div className="flex justify-end space-x-4">
//               <button
//                 onClick={() => setShowLoginPrompt(false)}
//                 className={`px-4 py-2 rounded ${isDarkMode ? "bg-gray-600 hover:bg-gray-700" : "bg-gray-200 hover:bg-gray-300"}`}
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => history.push("/login")}
//                 className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
//               >
//                 Login
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//       <div className="mb-5">
//         {reversedChapters.slice(0, visibleChapters).map((chapter, chapterIndex) => {
//           // Calculate the original index for proper chapter numbering
//           const originalIndex = subject.chapters.length - 1 - chapterIndex;
          
//           return (
//             <div
//               key={chapter.chapterId}
//               className="mb-8 relative"
//               onMouseEnter={() => !isMobile && handleRowMouseEnter(chapterIndex)}
//               onMouseLeave={() => !isMobile && handleRowMouseLeave(chapterIndex)}
//             >
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-xl">
//                   Chapter {originalIndex + 1}: {chapter.chapterName}
//                 </h3>
//                 <button
//                   onClick={() => handleViewAllClick(chapter, originalIndex)}
//                   className={`text-xs px-3 py-1 rounded underline  ${
//                     isDarkMode 
//                       ? "  text-[#61C0EF]" 
//                       : "  text-black"
//                   }`}
//                 >
//                   View All
//                 </button>
//               </div>

//               <div
//                 className="relative"
//                 onMouseMove={!isMobile ? (e) => handleContainerHover(chapterIndex, e) : undefined}
//                 onMouseLeave={() => !isMobile && setHoveredContainerSide({ index: -1, side: null })}
//               >
//                 {!isMobile && (
//                   <>
//                     <div className={`absolute left-0 top-0 h-full w-16 flex items-center justify-start z-10 pointer-events-none`}>
//                       <button
//                         onClick={() => scrollCards(chapterIndex, "left")}
//                         onMouseEnter={() => handleArrowHover(chapterIndex, "left")}
//                         onMouseLeave={handleArrowLeave}
//                         className={`pointer-events-auto p-2 transition-all duration-200 rounded-r-lg ${
//                           (hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "left") ||
//                           (hoveredArrow.index === chapterIndex && hoveredArrow.side === "left")
//                             ? "opacity-100 scale-110 bg-black/20 h-full flex items-center"
//                             : "opacity-0"
//                         }`}
//                         style={{ 
//                           borderTopRightRadius: '7000px', 
//                           borderBottomRightRadius: '7000px',
//                           borderTopLeftRadius: '0',
//                           borderBottomLeftRadius: '0'
//                         }}
//                       >
//                         <FaChevronLeft size={20} />
//                       </button>
//                     </div>

//                     <div className={`absolute right-0 top-0 h-full w-16 flex items-center justify-end z-10 pointer-events-none`}>
//                       <button
//                         onClick={() => scrollCards(chapterIndex, "right")}
//                         onMouseEnter={() => handleArrowHover(chapterIndex, "right")}
//                         onMouseLeave={handleArrowLeave}
//                         className={`pointer-events-auto p-2 transition-all duration-200 rounded-l-lg ${
//                           (hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "right") ||
//                           (hoveredArrow.index === chapterIndex && hoveredArrow.side === "right")
//                             ? "opacity-100 scale-110 bg-black/20 h-full flex items-center"
//                             : "opacity-0"
//                         }`}
//                         style={{ 
//                           borderTopLeftRadius: '700px', 
//                           borderBottomLeftRadius: '700px',
//                           borderTopRightRadius: '0',
//                           borderBottomRightRadius: '0'
//                         }}
//                       >
//                         <FaChevronRight size={20} />
//                       </button>
//                     </div>
//                   </>
//                 )}

//                 <div
//                   ref={(el) => {
//                     scrollRefs.current[chapterIndex] = el;
//                   }}
//                   className={`flex gap-6 py-2 ${
//                     isMobile
//                       ? "overflow-x-auto overflow-y-hidden scrollbar-hide"
//                       : "overflow-x-hidden overflow-y-hidden"
//                   }`}
//                 >
//                   {getInfiniteTopics(chapter.topics).map((topic, topicIndex) => {
//                     const uniqueId = `${chapterIndex}-${topicIndex}`;
//                     const isHovered = hoveredCard === uniqueId;
//                     const isMenuOpen = showMenu === uniqueId;
//                     const topicImage = getStableImage(originalIndex, topicIndex % chapter.topics.length);
//                     const videoUrl = getStableVideo(originalIndex, topicIndex % chapter.topics.length);
//                     const progress = videoProgress[uniqueId] || 0;
//                     const videoTime = videoTimes[uniqueId] || { current: "0:00", total: "0:00" };
//                     const isLocked = !isLoggedIn && topicIndex >= 1;
//                     const topicDescription = getTopicDescription(topic.name);

//                     return (
//                       <div
//                         key={uniqueId}
//                         className={`card-item flex-shrink-0 w-64 relative transition-transform duration-300 px-1 ${isLocked ? "" : "hover:scale-105"}`}
//                         onMouseEnter={() => !isMobile && handleCardHover(uniqueId, chapterIndex)}
//                         onMouseLeave={() => !isMobile && handleCardLeave(uniqueId, chapterIndex)}
//                         onClick={() => !isLocked && handlePlay(chapter, topic)}
//                       >
//                         <div className="relative h-40 w-full rounded-lg shadow-md overflow-hidden flex items-center justify-center bg-gray-100 dark:bg-gray-900 text-left">
//                           {isLocked ? (
//                             <>
//                               <img
//                                 src={topicImage}
//                                 alt={topic.name}
//                                 className="absolute inset-0 w-full h-full object-cover"
//                               />
//                               <div className="absolute inset-0 bg-black/60"></div>
                              
//                               {isHovered && (
//                                 <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                                  
//                                   <p className="text-sm font-medium">Sign in to view the course</p>
//                                 </div>
//                               )}
                              
//                               <div className="absolute top-2 right-2 bg-black/70 rounded-full p-1.5 z-10">
//                                 <FaLock size={12} className="text-white" />
//                               </div>
//                             </>
//                           ) : isHovered && videoUrl && !videoLoading ? (
//                             <>
//                               <video
//                                 ref={el => {
//                                   if (el) {
//                                     videoRefs.current[uniqueId] = el;
//                                   }
//                                 }}
//                                 autoPlay
//                                 muted
//                                 loop
//                                 className="absolute inset-0 w-full h-full object-cover"
//                                 onTimeUpdate={(e) => handleTimeUpdate(uniqueId, e)}
//                                 onLoadedMetadata={(e) => handleLoadedMetadata(uniqueId, e)}
//                               >
//                                 <source src={videoUrl} type="video/mp4" />
//                                 Your browser does not support the video tag.
//                               </video>

//                               <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
//                                 {videoTime.current} / {videoTime.total}
//                               </div>

//                               <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
//                                 <div
//                                   className="w-full h-1.5 bg-gray-600 rounded-full cursor-pointer"
//                                   onClick={(e) => handleProgressClick(uniqueId, e)}
//                                 >
//                                   <div
//                                     className="h-full bg-red-600 rounded-full transition-all duration-100"
//                                     style={{ width: `${progress}%` }}
//                                   ></div>
//                                 </div>
//                               </div>
//                             </>
//                           ) : (
//                             <>
//                               <img
//                                 src={topicImage}
//                                 alt={topic.name}
//                                 className="absolute inset-0 w-full h-full object-cover"
//                               />
//                               <div className="absolute inset-0 bg-black/20"></div>

//                               <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
//                                 {videoTime.total}
//                               </div>

//                               {videoLoading && (
//                                 <div className="absolute inset-0 flex items-center justify-center bg-black/50">
//                                   <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//                                 </div>
//                               )}
//                             </>
//                           )}
//                         </div>

//                         <div className="mt-3">
//                           <div className="flex items-center justify-between">
//                             <div className="flex items-center">
//                               <FaUserCircle className="text-gray-500 mr-2 relative top-5 mt-2" size={20} />
//                               <h4 className="font-semibold relative right-8 text-base">{topic.name}</h4>
//                             </div>
//                             {!isLocked && (
//                               <div className="relative">
//                                 <button
//                                   onClick={(e) => {
//                                     e.stopPropagation();
//                                     handleMenuToggle(uniqueId, e);
//                                   }}
//                                   className={`p-1 rounded-full transition-colors ${
//                                     isDarkMode
//                                       ? "hover:bg-gray-700 text-gray-300"
//                                       : "hover:bg-gray-200 text-gray-600"
//                                   }`}
//                                 >
//                                   <FaEllipsisV size={14} />
//                                 </button>

//                                 {isMenuOpen && (
//                                   <div
//                                     className={`absolute bottom-full right-0 mb-1 w-32 rounded-lg shadow-lg border z-30 ${
//                                       isDarkMode
//                                         ? "bg-gray-800 border-gray-600"
//                                         : "bg-white border-gray-200"
//                                     }`}
//                                   >
//                                     <button
//                                       onClick={(e) => {
//                                         e.stopPropagation();
//                                         handleMenuOption("watch", chapter, topic);
//                                       }}
//                                       className="w-full text-left px-3 py-2 text-sm hover:bg-opacity-80 rounded-t-lg"
//                                     >
//                                       Watch Now
//                                     </button>
//                                     <button
//                                       onClick={(e) => {
//                                         e.stopPropagation();
//                                         handleMenuOption("bookmark", chapter, topic);
//                                       }}
//                                       className="w-full text-left px-3 py-2 text-sm hover:bg-opacity-80"
//                                     >
//                                       Bookmark
//                                     </button>
//                                     <button
//                                       onClick={(e) => {
//                                         e.stopPropagation();
//                                         handleMenuOption("share", chapter, topic);
//                                       }}
//                                       className="w-full text-left px-3 py-2 text-sm hover:bg-opacity-80 rounded-b-lg"
//                                     >
//                                       Share
//                                     </button>
//                                   </div>
//                                 )}
//                               </div>
//                             )}
//                           </div>
//                           <div className="mt-2">
//                             <h1 className="text-sm relative bottom-3 left-7 opacity-70">
//                               pts
//                             </h1>
                            
//                           </div>
//                           <div className="justify r-between mt-0">
//                             <p className="text-xs opacity-80 line-clamp-2 leading-tight">
//                               {topicDescription}
//                             </p>
//                             <span className="text-sm opacity-70">
//                               6 days ago .  6k Views
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {loadingMore && (
//         <div className="mb-8">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-xl">
//               <div className={`h-6 w-48 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
//             </h3>
//             <div className={`h-5 w-16 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
//           </div>
//           <div className="flex gap-6 py-2">
//             {[1, 2, 3, 4].map((skeletonIndex) => (
//               <div key={skeletonIndex} className="flex-shrink-0 w-64">
//                 <div className={`h-40 w-full rounded-lg ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
//                 <div className="mt-3">
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center">
//                       <div className={`h-5 w-5 rounded-full mr-2 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                       <div className={`h-5 w-32 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                     </div>
//                     <div className={`h-6 w-6 rounded-full ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                   </div>
//                   <div className="mt-2">
//                     <div className={`h-4 w-12 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                   </div>
//                   <div className="mt-2">
//                     <div className={`h-3 w-full rounded mb-1 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                     <div className={`h-3 w-3/4 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                     <div className={`h-3 w-24 rounded mt-2 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {visibleChapters < reversedChapters.length && (
//         <div ref={loadMoreRef} className="h-20 flex justify-center items-center">
//           {/* <p className="text-sm opacity-70">Scroll down to load more chapters</p> */}
//         </div>
//       )}
//     </div>
//   );
// };

// export default SubjectTopic;



















import React, { useRef, useState, useEffect, useCallback } from "react";
import { subjectsData } from "./data/subject";
import {
  FaChevronLeft,
  FaChevronRight,
  FaUserCircle,
  FaLock,

} from "react-icons/fa";
import { useHistory } from "react-router-dom";
import image1 from "../assets/chemistry/01.png";
import image2 from "../assets/chemistry/02.png";
import image3 from "../assets/chemistry/03.png";
import image4 from "../assets/chemistry/04.png";
import image5 from "../assets/chemistry/05.png";
import image6 from "../assets/chemistry/06.png";
import image7 from "../assets/chemistry/07.png";
import image8 from "../assets/chemistry/08.png";
import image9 from "../assets/chemistry/10.png";
import image10 from "../assets/chemistry/08@2x.png";
import image11 from "../assets/chemistry/09.png";
import image12 from "../assets/chemistry/09@2x.png";
import image13 from "../assets/chemistry/10@2x.png";
import image14 from "../assets/chemistry/11@2x.png";
import image15 from "../assets/chemistry/12@2x.png";
import image16 from "../assets/chemistry/13@2x.png";
import image17 from "../assets/chemistry/13.png";
import image18 from "../assets/chemistry/14.png";
import image19 from "../assets/chemistry/15.png";
import image20 from "../assets/chemistry/Lecture 04.png";
import image21 from "../assets/chemistry/13@2x.png";
import image22 from "../assets/chemistry/14@2x.png";
import image23 from "../assets/chemistry/15@2x.png";
import image24 from "../assets/chemistry/16@2x.png";
import image25 from "../assets/chemistry/17@2x.png";
import image26 from "../assets/chemistry/18@2x.png";
import image27 from "../assets/chemistry/19@2x.png";
import image28 from "../assets/chemistry/20@2x.png";
import image29 from "../assets/chemistry/25@2x.png";
import image30 from "../assets/chemistry/Lecture 05.png";
import image31 from "../assets/chemistry/Lecture 04.png";
import { useAuth } from "../../auth/AuthContext";

interface SubjectTopicProps {
  selectedSubjectId: number | null;
  isDarkMode: boolean;
}

interface Video {
  key: string;
  url: string;
}

const allImages = [
  image1, image2, image3, image4, image5, image6, image7, image8, image9, image10,
  image11, image12, image13, image14, image15, image16, image17, image18, image19, image20,
  image21, image22, image23, image24, image25, image26, image27, image28, image29, image30, image31
];

const providedVideos = [
  { key: "PTS+Introduction+Quantum+Mechanical+Model.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4" },
  { key: "Capacitor.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Capacitor.mp4" },
  { key: "Divya+Bio.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4" },
  { key: "PTS+_+HUP.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+_+HUP.mp4" },
  { key: "Basics+Of+Bond+Formation.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4" },
  { key: "SN+Reactions+PTS.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/SN+Reactions+PTS.mp4" },
  { key: "Solutions+3.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Solutions+3.mp4" }
];

const SubjectTopic: React.FC<SubjectTopicProps> = ({
  selectedSubjectId,
  isDarkMode,
}) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  const subject = subjectsData.find((subj) => subj.id === selectedSubjectId);

  const [visibleChapters, setVisibleChapters] = useState<number>(2);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [videos] = useState<Video[]>(providedVideos);
  const [videoLoading] = useState<boolean>(false);
  const [videoError] = useState<string | null>(null);
  const [scrollPositions, setScrollPositions] = useState<{ [key: string]: number }>({});
  const [topicImages, setTopicImages] = useState<{ [key: string]: string }>({});
  const [topicVideos, setTopicVideos] = useState<{ [key: string]: string }>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredContainerSide, setHoveredContainerSide] = useState<{
    index: number;
    side: "left" | "right" | null;
  }>({ index: -1, side: null });
  const [hoveredArrow, setHoveredArrow] = useState<{
    index: number;
    side: "left" | "right" | null;
  }>({ index: -1, side: null });
  const [, setPlayingVideos] = useState<{ [key: string]: boolean }>({});
  const [videoProgress, setVideoProgress] = useState<{ [key: string]: number }>({});
  const [videoTimes, setVideoTimes] = useState<{ [key: string]: { current: string, total: string } }>({});
  const [showLoginPrompt, setShowLoginPrompt] = useState<boolean>(false);
  const [viewAllOverlay, setViewAllOverlay] = useState<{
    isOpen: boolean;
    chapter: any | null;
    chapterIndex: number;
  }>({
    isOpen: false,
    chapter: null,
    chapterIndex: -1
  });

  const cardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });

  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});
  const autoScrollIntervals = useRef<(number | null)[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  // const overlayRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Function to generate sample description based on topic name
  const getTopicDescription = (topicName: string) => {
    return `This topic covers ${topicName.toLowerCase()} in detail, including fundamental concepts, practical applications, and problem-solving techniques that will help you master the subject.`;
  };

  const getStableImage = useCallback((chapterIndex: number, topicIndex: number) => {
    const key = `${chapterIndex}-${topicIndex}`;

    if (topicImages[key]) {
      return topicImages[key];
    }

    const imageIndex = (chapterIndex * 100 + topicIndex) % allImages.length;
    return allImages[imageIndex];
  }, [topicImages]);

  const getStableVideo = useCallback((chapterIndex: number, topicIndex: number) => {
    const key = `${chapterIndex}-${topicIndex}`;
    if (topicVideos[key]) {
      return topicVideos[key];
    }

    if (videos.length === 0) return "";
    const videoIndex = (chapterIndex * 100 + topicIndex) % videos.length;
    return videos[videoIndex].url;
  }, [topicVideos, videos]);

  const getInfiniteTopics = useCallback((topics: any[]) => {
    return [...topics, ...topics, ...topics];
  }, []);

  const startAutoScroll = useCallback((index: number) => {
    if (autoScrollIntervals.current[index]) return;

    autoScrollIntervals.current[index] = window.setInterval(() => {
      const container = scrollRefs.current[index];
      if (!container) return;

      const cardWidth = container.querySelector(".card-item")?.clientWidth || 300;
      const gap = 24;
      const scrollAmount = cardWidth + gap; // Scroll only 1 card at a time
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      const currentPosition = scrollPositions[`${index}`] || 0;

      let newPosition = currentPosition + scrollAmount;

      if (newPosition >= maxScrollLeft) {
        newPosition = maxScrollLeft;
        stopAutoScroll(index);
      }

      container.scrollTo({
        left: newPosition,
        behavior: 'smooth'
      });

      setScrollPositions(prev => ({
        ...prev,
        [`${index}`]: newPosition
      }));
    }, 3000);
  }, [scrollPositions]);

  const stopAutoScroll = useCallback((index: number) => {
    if (autoScrollIntervals.current[index]) {
      clearInterval(autoScrollIntervals.current[index]!);
      autoScrollIntervals.current[index] = null;
    }
  }, []);

  const scrollCards = useCallback((index: number, direction: "left" | "right") => {
    const container = scrollRefs.current[index];
    if (!container) return;

    const cardWidth = container.querySelector(".card-item")?.clientWidth || 300;
    const gap = 24;
    const scrollAmount = cardWidth + gap;
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    const currentPosition = scrollPositions[`${index}`] || 0;

    let newPosition;

    if (direction === "right") {
      newPosition = currentPosition + scrollAmount;
      if (newPosition >= maxScrollLeft) {
        newPosition = maxScrollLeft;
      }
    } else {
      newPosition = currentPosition - scrollAmount;
      if (newPosition <= 0) {
        newPosition = 0;
      }
    }

    container.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });

    setScrollPositions(prev => ({
      ...prev,
      [`${index}`]: newPosition
    }));
  }, [scrollPositions]);

  const handleRowMouseEnter = useCallback((index: number) => {
    setHoveredRow(index);
    stopAutoScroll(index);
  }, [stopAutoScroll]);

  const handleRowMouseLeave = useCallback((index: number) => {
    setHoveredRow(null);
    setHoveredContainerSide({ index: -1, side: null });
    setHoveredArrow({ index: -1, side: null });
    startAutoScroll(index);
  }, [startAutoScroll]);

  const handleContainerHover = useCallback((index: number, e: React.MouseEvent) => {
    if (isMobile) return;

    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;

    if (x < width * 0.2) {
      setHoveredContainerSide({ index, side: "left" });
    }
    else if (x > width * 0.8) {
      setHoveredContainerSide({ index, side: "right" });
    } else {
      setHoveredContainerSide({ index: -1, side: null });
    }
  }, [isMobile]);

  const handleArrowHover = useCallback((index: number, side: "left" | "right") => {
    setHoveredArrow({ index, side });
  }, []);

  const handleArrowLeave = useCallback(() => {
    setHoveredArrow({ index: -1, side: null });
  }, []);

  const handleMenuToggle = useCallback((cardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(showMenu === cardId ? null : cardId);
  }, [showMenu]);
console.log(handleMenuToggle)
  const handleMenuOption = useCallback((option: string, chapter: any, topic: any) => {
    setShowMenu(null);
    switch (option) {
      case "watch":
        handlePlay(chapter, topic);
        break;
      case "bookmark":
        break;
      case "share":
        break;
    }
  }, []);

  const handlePlay = useCallback((chapter: any, topic: any) => {
    const chapterNumberMatch = chapter.chapterId.toString().match(/\d+/);
    const chapterNumber = chapterNumberMatch ? chapterNumberMatch[0] : "1";
    const chapterIndex = subject?.chapters.findIndex(c => c.chapterId === chapter.chapterId) || 0;
    const topicIndex = chapter.topics.findIndex((t: any) => t.name === topic.name);
    const videoUrl = getStableVideo(chapterIndex, topicIndex);

    history.push({
      pathname: `/course/${chapter.chapterName.replace(/\s+/g, "-")}/chapter-${chapterNumber}`,
      state: {
        subjectName: chapter.subjectName,
        courseName: chapter.chapterName,
        courseId: chapter.chapterId,
        topicName: topic.name,
        duration: topic.duration,
        videoUrl: videoUrl,
      },
    });
  }, [history, subject, getStableVideo]);

  const handleCardHover = useCallback((uniqueId: string, chapterIndex: number) => {
    setHoveredCard(uniqueId);
    setHoveredRow(chapterIndex);
    stopAutoScroll(chapterIndex);

    setPlayingVideos(prev => ({
      ...prev,
      [uniqueId]: true
    }));
  }, [stopAutoScroll]);

  const handleCardLeave = useCallback((uniqueId: string, chapterIndex: number) => {
    setHoveredCard(null);
    startAutoScroll(chapterIndex);

    setPlayingVideos(prev => ({
      ...prev,
      [uniqueId]: false
    }));
  }, [startAutoScroll]);

  const handleTimeUpdate = useCallback((uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.target as HTMLVideoElement;
    const progress = (video.currentTime / video.duration) * 100;

    setVideoProgress(prev => ({
      ...prev,
      [uniqueId]: progress
    }));

    setVideoTimes(prev => ({
      ...prev,
      [uniqueId]: {
        current: formatTime(video.currentTime),
        total: formatTime(video.duration)
      }
    }));
  }, [formatTime]);

  const handleLoadedMetadata = useCallback((uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.target as HTMLVideoElement;
    setVideoTimes(prev => ({
      ...prev,
      [uniqueId]: {
        current: "0:00",
        total: formatTime(video.duration)
      }
    }));
  }, [formatTime]);

  const handleProgressClick = useCallback((uniqueId: string, e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const video = videoRefs.current[uniqueId];
    if (!video) return;

    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    const newTime = clickPosition * video.duration;

    video.currentTime = newTime;

    setVideoTimes(prev => ({
      ...prev,
      [uniqueId]: {
        ...prev[uniqueId],
        current: formatTime(newTime)
      }
    }));
  }, [formatTime]);
  console.log(handleProgressClick);

  const handleViewAllClick = useCallback((chapter: any, chapterIndex: number) => {
    history.push({
      pathname: `/subject/${subject?.name.replace(/\s+/g, "-")}/chapter-${chapterIndex + 1}`,
      state: {
        subject: subject,
        chapter: chapter,
        chapterIndex: chapterIndex
      }
    });
  }, [history, subject]);

  const handleCloseOverlay = useCallback(() => {
    setViewAllOverlay({
      isOpen: false,
      chapter: null,
      chapterIndex: -1
    });
  }, []);
  console.log(handleCloseOverlay);

  useEffect(() => {
    if (!subject) return;

    const newTopicImages: { [key: string]: string } = {};
    const newTopicVideos: { [key: string]: string } = {};

    subject.chapters.forEach((chapter, chapterIndex) => {
      chapter.topics.forEach((_, topicIndex) => {
        const key = `${chapterIndex}-${topicIndex}`;
        const imageIndex = (chapterIndex * 100 + topicIndex) % allImages.length;
        newTopicImages[key] = allImages[imageIndex];
        if (videos.length > 0) {
          const videoIndex = (chapterIndex * 100 + topicIndex) % videos.length;
          newTopicVideos[key] = videos[videoIndex].url;
        }
      });
    });

    setTopicImages(newTopicImages);
    setTopicVideos(newTopicVideos);
  }, [subject, videos]);

  useEffect(() => {
    if (!subject) return;

    setVisibleChapters(2);
    setLoadingMore(false);
    const newPositions: { [key: string]: number } = {};
    subject.chapters.forEach((_, index) => {
      newPositions[`${index}`] = 0;
    });
    setScrollPositions(newPositions);
  }, [selectedSubjectId, subject]);

  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth <= 768);
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  useEffect(() => {
    if (!loadMoreRef.current || !subject) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loadingMore && visibleChapters < subject.chapters.length) {
        setLoadingMore(true);

        setTimeout(() => {
          setVisibleChapters((prev) =>
            Math.min(prev + 2, subject.chapters.length)
          );
          setLoadingMore(false);
        }, 1000);
      }
    });

    observer.observe(loadMoreRef.current);

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [subject, loadingMore, visibleChapters]);

  useEffect(() => {
    for (let i = 0; i < visibleChapters; i++) {
      startAutoScroll(i);
    }

    return () => {
      autoScrollIntervals.current.forEach((interval) => {
        if (interval) clearInterval(interval);
      });
    };
  }, [visibleChapters, startAutoScroll]);

  useEffect(() => {
    if (viewAllOverlay.isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [viewAllOverlay.isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (hoveredCard || hoveredRow !== null) {
        setHoveredCard(null);
        setHoveredRow(null);
      }
    };
    
    window.addEventListener('scroll', handleScroll, true);
    
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [hoveredCard, hoveredRow]);

  if (!subject) {
    return (
      <div
        className={`p-6 flex justify-center items-center ${isDarkMode ? "bg- text-white" : "bg-white text-black"
          }`}
      >
        <p>No subject selected</p>
      </div>
    );
  }
  const reversedChapters = [...subject.chapters].reverse();

  return (
    <div
      className={`px-2 py-8 relative bottom-20 md:bottom-0 ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"
        }`}
    >
      <h2 className="text-3xl font-semibold mb-4">{subject.name} Recorded Lectures</h2>

      {videoError && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
          <p className="font-bold">Warning</p>
          <p>{videoError}. Using sample videos instead.</p>
        </div>
      )}

      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`p-6 rounded-lg shadow-lg max-w-md w-full mx-4 ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-black"}`}>
            <h3 className="text-xl font-semibold mb-4">Login Required</h3>
            <p className="mb-6">Please log in to access all topics and features.</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowLoginPrompt(false)}
                className={`px-4 py-2 rounded ${isDarkMode ? "bg-gray-600 hover:bg-gray-700" : "bg-gray-200 hover:bg-gray-300"}`}
              >
                Cancel
              </button>
              <button
                onClick={() => history.push("/login")}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="mb-5">
        {reversedChapters.slice(0, visibleChapters).map((chapter, chapterIndex) => {
          // Calculate the original index for proper chapter numbering
          const originalIndex = subject.chapters.length - 1 - chapterIndex;

          return (
            <div
              key={chapter.chapterId}
              className={`mb-8 relative ${hoveredRow === chapterIndex ? 'z-50' : 'z-10'}`}
              onMouseEnter={() => !isMobile && handleRowMouseEnter(chapterIndex)}
              onMouseLeave={() => !isMobile && handleRowMouseLeave(chapterIndex)}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl">
                  Chapter {originalIndex + 1}: {chapter.chapterName}
                </h3>
                <button
                  onClick={() => handleViewAllClick(chapter, originalIndex)}
                  className={`text-xs px-3 py-1 rounded underline  ${isDarkMode
                    ? "  text-[#61C0EF]"
                    : "  text-black"
                    }`}
                >
                  View All
                </button>
              </div>

              <div
                className="relative"
                onMouseMove={!isMobile ? (e) => handleContainerHover(chapterIndex, e) : undefined}
                onMouseLeave={() => !isMobile && setHoveredContainerSide({ index: -1, side: null })}
              >
                {!isMobile && (
                  <>
                    <div className={`absolute left-0 top-0 h-full w-16 flex items-center justify-start z-10 pointer-events-none`}>
                      <button
                        onClick={() => scrollCards(chapterIndex, "left")}
                        onMouseEnter={() => handleArrowHover(chapterIndex, "left")}
                        onMouseLeave={handleArrowLeave}
                        className={`pointer-events-auto p-2 transition-all duration-200 rounded-r-lg ${(hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "left") ||
                          (hoveredArrow.index === chapterIndex && hoveredArrow.side === "left")
                          ? "opacity-100 scale-110 bg-black/20 h-full flex items-center"
                          : "opacity-0"
                          }`}
                        style={{
                          borderTopRightRadius: '7000px',
                          borderBottomRightRadius: '7000px',
                          borderTopLeftRadius: '0',
                          borderBottomLeftRadius: '0'
                        }}
                      >
                        <FaChevronLeft size={20} />
                      </button>
                    </div>

                    <div className={`absolute right-0 top-0 h-full w-16 flex items-center justify-end z-10 pointer-events-none`}>
                      <button
                        onClick={() => scrollCards(chapterIndex, "right")}
                        onMouseEnter={() => handleArrowHover(chapterIndex, "right")}
                        onMouseLeave={handleArrowLeave}
                        className={`pointer-events-auto p-2 transition-all duration-200 rounded-l-lg ${(hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "right") ||
                          (hoveredArrow.index === chapterIndex && hoveredArrow.side === "right")
                          ? "opacity-100 scale-110 bg-black/20 h-full flex items-center"
                          : "opacity-0"
                          }`}
                        style={{
                          borderTopLeftRadius: '700px',
                          borderBottomLeftRadius: '700px',
                          borderTopRightRadius: '0',
                          borderBottomRightRadius: '0'
                        }}
                      >
                        <FaChevronRight size={20} />
                      </button>
                    </div>
                  </>
                )}

                <div
                  ref={(el) => {
                    scrollRefs.current[chapterIndex] = el;
                  }}
                  className={`flex gap-4 px-2 scrollbar-hide ${isMobile ? "overflow-x-auto" : "overflow-x-hidden"}`}
                >
                  {getInfiniteTopics(chapter.topics).map((topic, topicIndex) => {
                    const uniqueId = `${chapterIndex}-${topicIndex}`;
                    const isHovered = hoveredCard === uniqueId;
                    const topicImage = getStableImage(originalIndex, topicIndex % chapter.topics.length);
                    const videoUrl = getStableVideo(originalIndex, topicIndex % chapter.topics.length);
                    const progress = videoProgress[uniqueId] || 0;
                    const videoTime = videoTimes[uniqueId] || { current: "0:00", total: "0:00" };
                    const isLocked = !isLoggedIn && topicIndex >= 1;
                    const topicDescription = getTopicDescription(topic.name);

                    return (
                      <div
                        key={uniqueId}
                        className="card-item flex-shrink-0 w-56 relative"
                        ref={el => { cardRefs.current[uniqueId] = el; }}
                        onMouseEnter={(e) => {
                          if (!isMobile) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHoverPos({ x: rect.left, y: rect.top });
                            handleCardHover(uniqueId, chapterIndex);
                          }
                        }}
                        onMouseLeave={() => !isMobile && handleCardLeave(uniqueId, chapterIndex)}
                        onClick={() => !isLocked && handlePlay(chapter, topic)}
                      >
                        {/* Ghost placeholder — always stays in flow, keeps the row height */}
                        <div className="w-56">
                          {/* Thumbnail */}
                          <div className="relative h-36 w-full rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800">
                            <img
                              src={topicImage}
                              alt={topic.name}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                            {isLocked && <div className="absolute top-2 right-2 bg-black/70 rounded-full p-1.5 z-10"><FaLock size={12} className="text-white" /></div>}
                          </div>
                          {/* Static info below card */}
                          <div className="mt-2 px-1">
                            <h4 className={`font-semibold text-sm truncate ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>{topic.name}</h4>
                            <div className="flex items-center gap-1.5 mt-0.5 opacity-60">
                              <span className="text-[10px] font-medium">PTS</span>
                              <span className="text-[10px]">•</span>
                              <span className="text-[10px]">{videoTime.total || "0:00"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Absolute floating expanded card — overlays above/below without affecting layout */}
                        {isHovered && (
                          <div
                            className="fixed z-[9999] rounded-xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.75)]"
                            style={{
                              width: '288px',
                              left: topicIndex === 0 ? hoverPos.x : hoverPos.x + 112,
                              top: hoverPos.y + 72,
                              transform: topicIndex === 0 
                                ? 'translate(0, -50%) scale(1.08)' 
                                : 'translate(-50%, -50%) scale(1.08)',
                              transformOrigin: topicIndex === 0 ? 'left center' : 'center',
                            }}
                            onClick={(e) => { e.stopPropagation(); if (!isLocked) handlePlay(chapter, topic); }}
                            onMouseEnter={() => !isMobile && handleCardHover(uniqueId, chapterIndex)}
                            onMouseLeave={() => !isMobile && handleCardLeave(uniqueId, chapterIndex)}
                          >
                            {/* Video / Image */}
                            <div className="relative h-40 w-full bg-gray-900">
                              {isLocked ? (
                                <>
                                  <img src={topicImage} alt={topic.name} className="absolute inset-0 w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center text-white p-4 text-center">
                                    <FaLock size={22} className="mb-1.5 opacity-80" />
                                    <p className="text-xs font-semibold uppercase tracking-wider">Locked</p>
                                    <p className="text-[10px] opacity-70 mt-1">Sign in to view</p>
                                  </div>
                                </>
                              ) : videoUrl && !videoLoading ? (
                                <>
                                  <video
                                    ref={el => { if (el) videoRefs.current[uniqueId] = el; }}
                                    autoPlay muted loop
                                    className="absolute inset-0 w-full h-full object-cover"
                                    onTimeUpdate={(e) => handleTimeUpdate(uniqueId, e)}
                                    onLoadedMetadata={(e) => handleLoadedMetadata(uniqueId, e)}
                                  >
                                    <source src={videoUrl} type="video/mp4" />
                                  </video>
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                  <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] text-white px-1.5 py-0.5 rounded font-medium">
                                    {videoTime.current} / {videoTime.total}
                                  </div>
                                </>
                              ) : (
                                <>
                                  <img src={topicImage} alt={topic.name} className="absolute inset-0 w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                  <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] text-white px-1.5 py-0.5 rounded font-medium">
                                    {videoTime.total}
                                  </div>
                                </>
                              )}

                              {/* Progress bar */}
                              {!isLocked && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-700">
                                  <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                                </div>
                              )}
                            </div>

                            {/* Info Panel */}
                            <div className="bg-[#181818] p-3 flex flex-col gap-2">
                              {!isLocked && (
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handlePlay(chapter, topic); }}
                                    className="flex-1 bg-white hover:bg-gray-100 text-black text-xs font-bold py-1.5 rounded flex items-center justify-center gap-1.5 transition-colors"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                    Watch Now
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleMenuOption("bookmark", chapter, topic); }}
                                    title="Bookmark"
                                    className="p-1.5 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                  </button>
                                </div>
                              )}

                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-white font-bold text-sm leading-tight truncate">{topic.name}</h4>
                                <span className="text-[9px] bg-gray-800 text-gray-400 px-1 py-0.5 rounded border border-gray-700 shrink-0">PTS</span>
                              </div>

                              <div className="flex items-center gap-1.5 text-[10px] font-medium flex-wrap">
                                <span className="text-green-400">New</span>
                                <span className="text-gray-600">•</span>
                                <span className="text-gray-400">{videoTime.total || "—"}</span>
                                <span className="text-gray-600">•</span>
                                <span className="text-gray-500 uppercase truncate max-w-[80px]">{chapter.chapterName}</span>
                              </div>

                              <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">{topicDescription}</p>

                              <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
                                <div className="flex items-center gap-1.5">
                                  <FaUserCircle className="text-blue-400" size={12} />
                                  <span className="text-[10px] text-gray-500 font-medium">PTS</span>
                                </div>
                                <span className="text-[10px] text-gray-600">2.5k Views</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {loadingMore && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl">
              <div className={`h-6 w-48 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
            </h3>
            <div className={`h-5 w-16 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
          </div>
          <div className="flex gap-6 py-2 overflow-hidden">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((skeletonIndex) => (
              <div key={skeletonIndex} className="flex-shrink-0 w-64">
                <div className={`h-40 w-full rounded-lg ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`h-5 w-5 rounded-full mr-2 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                      <div className={`h-5 w-32 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                    </div>
                    <div className={`h-6 w-6 rounded-full ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                  </div>
                  <div className="mt-2">
                    <div className={`h-4 w-12 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                  </div>
                  <div className="mt-2">
                    <div className={`h-3 w-full rounded mb-1 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                    <div className={`h-3 w-3/4 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                    <div className={`h-3 w-24 rounded mt-2 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {visibleChapters < reversedChapters.length && (
        <div ref={loadMoreRef} className="h-20 flex justify-center items-center">
        </div>
      )}
    </div>
  );
};

export default SubjectTopic;