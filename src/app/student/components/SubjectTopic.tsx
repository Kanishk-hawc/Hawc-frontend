import StaticSubjectTopic from './SubjectTopicStatic';



















import React, { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "../../auth/AuthContext";
import api from "../../auth/api";

interface ApiTopic {
  id: number;
  short_name: string;
  description: string | null;
  thumbnail: string | null;
  mode: string;
  active: boolean;
  short_video: string | null;
  video: string | null;
}

interface ApiChapter {
  id: number;
  short_name: string;
  description: string | null;
  thumbnail: string | null;
  short_video: string | null;
  topics: ApiTopic[];
}

interface ApiUnit {
  id: string;
  short_name: string;
  subject_name: string;
  chapters: ApiChapter[];
}

interface ApiCourse {
  id: number;
  name: string;
  full_name: string;
  short_code: string;
  thumbnail_url: string | null;
  is_active: boolean;
  subjects: {
    id: string;
    name: string;
    board: string;
    medium: string;
  }[];
}

interface ApiContentResponse {
  status: boolean;
  data: {
    id: number;
    name: string;
    full_name: string;
    short_code: string;
    thumbnail_url: string | null;
    is_active: boolean;
    boards: string[];
    subjects: {
      id: string;
      name: string;
      board: string;
      medium: string;
    }[];
    units: ApiUnit[];
  };
}

import {
  FaChevronLeft,
  FaChevronRight,
  FaPlay,
} from "react-icons/fa";
import { useHistory } from "react-router-dom";

interface SubjectTopicProps {
  selectedSubjectId: string | number | null;
  isDarkMode: boolean;
}



const DynamicSubjectTopic: React.FC<SubjectTopicProps> = ({
  selectedSubjectId: initialSelectedSubjectId,
  isDarkMode,
}) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  
  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedSubjectName, setSelectedSubjectName] = useState<string | null>(null);
  const [chapters, setChapters] = useState<ApiChapter[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [visibleChapters, setVisibleChapters] = useState<number>(2);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const [scrollPositions, setScrollPositions] = useState<{ [key: string]: number }>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredContainerSide, setHoveredContainerSide] = useState<{
    index: number;
    side: "left" | "right" | null;
  }>({ index: -1, side: null });
  const [videoProgress, setVideoProgress] = useState<{ [key: string]: number }>({});
  const [videoTimes, setVideoTimes] = useState<{ [key: string]: { current: string, total: string } }>({});
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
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

  // Fetch courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get("/api/student/mycourses");
        if (response.data.status) {
          setCourses(response.data.data);
          
          // If no subject selected, pick the first one from the first course
          if (!selectedSubjectId && response.data.data.length > 0) {
            const firstCourse = response.data.data[0];
            if (firstCourse.subjects && firstCourse.subjects.length > 0) {
              setSelectedSubjectId(firstCourse.subjects[0].id);
              setSelectedSubjectName(firstCourse.subjects[0].name);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };

    if (isLoggedIn) {
      fetchCourses();
    }
  }, [isLoggedIn]);

  // Handle external subject selection
  useEffect(() => {
    if (initialSelectedSubjectId) {
      // Find the subject name in courses
      for (const course of courses) {
        const found = course.subjects.find(s => s.id === String(initialSelectedSubjectId) || s.name === String(initialSelectedSubjectId));
        if (found) {
          setSelectedSubjectId(found.id);
          setSelectedSubjectName(found.name);
          break;
        }
      }
    }
  }, [initialSelectedSubjectId, courses]);

  // Fetch course content when subject changes
  useEffect(() => {
    const fetchContent = async () => {
      if (!selectedSubjectId || !selectedSubjectName) return;

      setLoading(true);
      try {
        // Find which course this subject belongs to
        const course = courses.find(c => c.subjects.some(s => s.id === selectedSubjectId));
        if (course) {
          const response = await api.get(`/api/courses/${course.id}/content`);
          if (response.data.status) {
            const content: ApiContentResponse["data"] = response.data.data;
            // Filter units by selected subject name and flatten chapters
            const filteredChapters = content.units
              .filter(unit => unit.subject_name === selectedSubjectName)
              .flatMap(unit => unit.chapters)
              .map(chapter => ({
                ...chapter,
                // Only keep active topics
                topics: chapter.topics.filter(topic => topic.active)
              }))
              // Filter out chapters with no active topics
              .filter(chapter => chapter.topics.length > 0);
            
            setChapters(filteredChapters);
          }
        }
      } catch (error) {
        console.error("Error fetching content:", error);
      } finally {
        setLoading(false);
      }
    };

    if (courses.length > 0) {
      fetchContent();
    }
  }, [selectedSubjectId, selectedSubjectName, courses]);

  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);

  const autoScrollIntervals = useRef<(number | null)[]>([]);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  // const overlayRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getTopicDescription = (topic: ApiTopic) => {
    return topic.description || `This topic covers ${topic.short_name.toLowerCase()} in detail, including fundamental concepts and practical applications.`;
  };

  const startAutoScroll = useCallback((index: number) => {
    if (autoScrollIntervals.current[index]) return;

    autoScrollIntervals.current[index] = window.setInterval(() => {
      const container = scrollRefs.current[index];
      if (!container) return;

      const cardWidth = container.querySelector(".card-item")?.clientWidth || 300;
      const gap = 24;
      const scrollAmount = cardWidth + gap;
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      const currentPosition = scrollPositions[`${index}`] || 0;

      let newPosition = currentPosition + scrollAmount;

      if (newPosition >= maxScrollLeft) {
        newPosition = 0;
      }

      container.scrollTo({
        left: newPosition,
        behavior: 'smooth'
      });

      setScrollPositions(prev => ({
        ...prev,
        [`${index}`]: newPosition
      }));
    }, 4000);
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

    let newPosition = direction === "right" ? currentPosition + scrollAmount : currentPosition - scrollAmount;
    newPosition = Math.max(0, Math.min(newPosition, maxScrollLeft));

    container.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });
  }, [scrollPositions]);

  const handleRowMouseEnter = useCallback((index: number) => {
    setHoveredRow(index);
    stopAutoScroll(index);
  }, [stopAutoScroll]);

  const handleRowMouseLeave = useCallback((index: number) => {
    setHoveredRow(null);
    setHoveredContainerSide({ index: -1, side: null });
    startAutoScroll(index);
  }, [startAutoScroll]);

  const handleContainerHover = useCallback((index: number, e: React.MouseEvent) => {
    if (isMobile) return;
    const container = e.currentTarget;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;

    if (x < width * 0.1) {
      setHoveredContainerSide({ index, side: "left" });
    } else if (x > width * 0.9) {
      setHoveredContainerSide({ index, side: "right" });
    } else {
      setHoveredContainerSide({ index: -1, side: null });
    }
  }, [isMobile]);

  const handlePlay = useCallback((chapter: ApiChapter, topic: ApiTopic) => {
    history.push({
      pathname: `/course/${chapter.short_name.replace(/\s+/g, "-")}/video/${topic.id}`,
      state: {
        subjectName: selectedSubjectName,
        courseName: chapter.short_name,
        courseId: chapter.id,
        topicName: topic.short_name,
        description: topic.description,
        videoUrl: topic.video,
        thumbnail: topic.thumbnail
      },
    });
  }, [history, selectedSubjectName]);

  const handleCardHover = useCallback((uniqueId: string, chapterIndex: number) => {
    setHoveredCard(uniqueId);
    setHoveredRow(chapterIndex);
    stopAutoScroll(chapterIndex);
  }, [stopAutoScroll]);

  const handleCardLeave = useCallback((_uniqueId: string, chapterIndex: number) => {
    setHoveredCard(null);
    startAutoScroll(chapterIndex);
  }, [startAutoScroll]);

  const handleTimeUpdate = useCallback((uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.target as HTMLVideoElement;
    const progress = (video.currentTime / video.duration) * 100;
    setVideoProgress(prev => ({ ...prev, [uniqueId]: progress }));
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
      [uniqueId]: { current: "0:00", total: formatTime(video.duration) }
    }));
  }, [formatTime]);

  const handleViewAllClick = useCallback((chapter: ApiChapter) => {
    setViewAllOverlay({ isOpen: true, chapter: chapter, chapterIndex: 0 });
  }, []);



  useEffect(() => {
    for (let i = 0; i < visibleChapters; i++) {
      startAutoScroll(i);
    }
    return () => {
      autoScrollIntervals.current.forEach((interval) => {
        if (interval) clearInterval(interval);
      });
    };
  }, [visibleChapters, chapters, startAutoScroll]);

  useEffect(() => {
    document.body.style.overflow = viewAllOverlay.isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [viewAllOverlay.isOpen]);

  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth <= 768);
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  useEffect(() => {
    if (!loadMoreRef.current || chapters.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loadingMore && visibleChapters < chapters.length) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisibleChapters((prev) => Math.min(prev + 2, chapters.length));
          setLoadingMore(false);
        }, 1000);
      }
    });
    observer.observe(loadMoreRef.current);
    return () => { observer.disconnect(); };
  }, [chapters, loadingMore, visibleChapters]);

  useEffect(() => {
    const handleScroll = () => {
      if (hoveredCard) setHoveredCard(null);
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [hoveredCard]);

  if (loading || chapters.length === 0) {
    return (
      <div className={`px-4 py-8 md:px-10 ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"}`}>
        <div className={`h-10 w-64 rounded mb-8 ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
        <div className="space-y-12">
          {[1, 2].map((chapterIndex) => (
            <div key={chapterIndex} className="relative z-10">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl">
                  <div className={`h-6 w-48 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                </h3>
                <div className={`h-5 w-16 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
              </div>
              <div className="flex gap-6 py-2 overflow-hidden">
                {[1, 2, 3, 4, 5].map((skeletonIndex) => (
                  <div key={skeletonIndex} className="flex-shrink-0 w-[280px]">
                    <div className={`h-40 w-full rounded-lg ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center w-full">
                          <div className={`h-5 w-5 rounded-full mr-2 shrink-0 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                          <div className={`h-5 w-3/4 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className={`h-3 w-full rounded mb-1.5 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                        <div className={`h-3 w-5/6 rounded ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                        <div className={`h-3 w-24 rounded mt-2.5 ${isDarkMode ? "bg-gray-600 animate-pulse" : "bg-gray-400 animate-pulse"}`}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const reversedChapters = [...chapters].reverse();

  return (
    <div className={`px-4 py-8 md:px-10 ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"}`}>
      <h2 className="text-3xl font-bold mb-8">{selectedSubjectName} Recorded Lectures</h2>

      <div className="space-y-12">
        {reversedChapters.slice(0, visibleChapters).map((chapter, chapterIndex) => (
          <div
            key={chapter.id}
            className={`relative ${hoveredRow === chapterIndex ? 'z-50' : 'z-10'}`}
            onMouseEnter={() => !isMobile && handleRowMouseEnter(chapterIndex)}
            onMouseLeave={() => !isMobile && handleRowMouseLeave(chapterIndex)}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold">{chapter.short_name}</h3>
              <button
                onClick={() => handleViewAllClick(chapter)}
                className="text-sm font-medium text-blue-500 hover:underline"
              >
                View All
              </button>
            </div>

            <div
              className="relative group"
              onMouseMove={!isMobile ? (e) => handleContainerHover(chapterIndex, e) : undefined}
            >
              {!isMobile && (
                <>
                  <button
                    onClick={() => scrollCards(chapterIndex, "left")}
                    className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md text-white rounded-full transition-opacity duration-300 ${
                      hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "left" ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <FaChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => scrollCards(chapterIndex, "right")}
                    className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md text-white rounded-full transition-opacity duration-300 ${
                      hoveredContainerSide.index === chapterIndex && hoveredContainerSide.side === "right" ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <FaChevronRight size={20} />
                  </button>
                </>
              )}

              <div
                ref={(el) => { scrollRefs.current[chapterIndex] = el; }}
                className={`flex gap-6 pb-6 px-1 scrollbar-hide ${isMobile ? "overflow-x-auto" : "overflow-x-hidden scroll-smooth"}`}
                onScroll={(e) => {
                  const container = e.currentTarget;
                  setScrollPositions(prev => ({ ...prev, [`${chapterIndex}`]: container.scrollLeft }));
                }}
              >
                {chapter.topics.map((topic, topicIndex) => {
                  const uniqueId = `${chapterIndex}-${topicIndex}`;
                  const isHovered = hoveredCard === uniqueId;

                  return (
                    <div
                      key={topic.id}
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
                      onClick={() => handlePlay(chapter, topic)}
                    >
                      {/* Ghost placeholder — always stays in flow, keeps the row height */}
                      <div className="w-56">
                        {/* Thumbnail */}
                        <div className={`relative aspect-video rounded-lg overflow-hidden ${isDarkMode ? "bg-gray-800" : "bg-gray-200"}`}>
                          <img
                            src={topic.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop"}
                            alt={topic.short_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* Static info below card */}
                        <div className="mt-2 px-1">
                          <h4 className={`font-semibold text-sm truncate ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>{topic.short_name}</h4>
                          <div className="flex items-center gap-1.5 mt-0.5 opacity-60">
                            <span className="text-[10px] font-medium">PTS</span>
                            <span className="text-[10px]">•</span>
                            <span className="text-[10px]">{videoTimes[uniqueId]?.total || "0:00"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Absolute floating expanded card — overlays above/below without affecting layout */}
                      {isHovered && (
                        <div
                          className="fixed z-[9999] rounded-xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.75)] animate-netflix-expand"
                          style={{
                            width: '288px',
                            left: topicIndex === 0 ? hoverPos.x : hoverPos.x + 112,
                            top: hoverPos.y + 72,
                            transform: topicIndex === 0 
                              ? 'translate(0, -50%) scale(1.15)' 
                              : 'translate(-50%, -50%) scale(1.15)',
                            transformOrigin: topicIndex === 0 ? 'left center' : 'center',
                          }}
                          onClick={(e) => { e.stopPropagation(); handlePlay(chapter, topic); }}
                          onMouseEnter={() => !isMobile && handleCardHover(uniqueId, chapterIndex)}
                          onMouseLeave={() => !isMobile && handleCardLeave(uniqueId, chapterIndex)}
                        >
                          {/* Video / Image */}
                          <div className="relative h-40 w-full bg-gray-900">
                            <img 
                              src={topic.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop"} 
                              alt={topic.short_name} 
                              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${topic.short_video ? "opacity-0" : "opacity-100"}`} 
                            />
                            {topic.short_video && (
                              <video
                                src={topic.short_video}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="absolute inset-0 w-full h-full object-cover"
                                onTimeUpdate={(e) => handleTimeUpdate(uniqueId, e)}
                                onLoadedMetadata={(e) => handleLoadedMetadata(uniqueId, e)}
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                            <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] text-white px-1.5 py-0.5 rounded font-medium">
                              {videoTimes[uniqueId]?.total || "0:00"}
                            </div>

                            {/* Progress bar */}
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
                              <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${videoProgress[uniqueId] || 0}%` }} />
                            </div>
                          </div>

                          {/* Info Panel */}
                          <div className="bg-[#181818] p-4 flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => { e.stopPropagation(); handlePlay(chapter, topic); }}
                                className="flex-1 bg-white hover:bg-gray-200 text-black text-xs font-bold py-2 rounded flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <FaPlay size={10} />
                                Watch Now
                              </button>
                              <button
                                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 transition-colors"
                                title="Add to List"
                              >
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                              </button>
                            </div>

                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-white font-bold text-sm leading-tight line-clamp-1">{topic.short_name}</h4>
                              <span className="text-[9px] bg-gray-800 text-gray-400 px-1 py-0.5 rounded border border-gray-700 shrink-0 uppercase tracking-wider font-bold">PTS</span>
                            </div>

                            <div className="flex items-center gap-2 text-[10px] font-medium text-white/70">
                              <span className="text-green-500">98% Match</span>
                              <span>•</span>
                              <span>{videoTimes[uniqueId]?.total || "0:00"}</span>
                              <span className="border border-white/40 px-1 rounded-[2px] text-[8px]">HD</span>
                            </div>

                            <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed">
                              {getTopicDescription(topic)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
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
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="flex-shrink-0 w-[280px]">
                <div className={`aspect-video rounded-xl ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                <div className="mt-3 space-y-2">
                  <div className={`h-4 w-3/4 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                  <div className={`h-3 w-1/2 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {visibleChapters < reversedChapters.length && (
        <div ref={loadMoreRef} className="h-20 w-full flex justify-center items-center" />
      )}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes netflix-expand {
          from { opacity: 0; transform: scale(0.9) translate(0, 0); }
          to { opacity: 1; transform: scale(1.15) translate(0, -50%); }
        }
        .animate-netflix-expand {
          animation: netflix-expand 0.35s cubic-bezier(0.33, 1, 0.68, 1) forwards;
        }
      `}</style>
    </div>
  );
};


const SubjectTopic: React.FC<SubjectTopicProps> = (props) => {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <DynamicSubjectTopic {...props} /> : <StaticSubjectTopic {...props} />;
};

export default SubjectTopic;
