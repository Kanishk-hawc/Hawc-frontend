import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import { FaChevronLeft, FaChevronRight, FaPlay } from "react-icons/fa";
import api from "../../auth/api";
import { useAuth } from "../../auth/AuthContext";

interface RecommendedTopic {
  topic_id: number;
  topic_name: string;
  chapter_id: number;
  chapter_name: string;
  course_id: number;
  subject_name: string;
  thumbnail: string | null;
  video_url: string | null;
  short_video: string | null;
  description: string | null;
  popularity: number;
}

interface Section {
  title: string;
  description: string;
  items: RecommendedTopic[];
}

interface RecommendationsProps {
  isDarkMode: boolean;
}

const Recommendations: React.FC<RecommendationsProps> = ({ isDarkMode }) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });

  const scrollRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const fetchRecommendations = async () => {
    try {
      const response = await api.get("/api/student/recommendations");
      if (response.data.status) {
        setSections(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchRecommendations();
    }
  }, [isLoggedIn]);

  const scroll = (sectionIndex: number, direction: "left" | "right") => {
    const container = scrollRefs.current[sectionIndex];
    if (!container) return;

    const scrollAmount = 600;
    const currentScroll = container.scrollLeft;
    const newScroll = direction === "right" ? currentScroll + scrollAmount : currentScroll - scrollAmount;

    container.scrollTo({
      left: newScroll,
      behavior: "smooth"
    });
  };

  const handlePlay = (topic: RecommendedTopic) => {
    history.push({
      pathname: `/course/${topic.chapter_name.replace(/\s+/g, "-")}/chapter-${topic.chapter_id}`,
      state: {
        subjectName: topic.subject_name,
        courseName: topic.chapter_name,
        courseId: topic.chapter_id,
        topicName: topic.topic_name,
        videoUrl: topic.video_url,
      },
    });
  };

  if (loading || sections.length === 0) return null;

  return (
    <div className={`py-8 px-4 md:px-8 space-y-12 ${isDarkMode ? "bg-transparent" : "bg-white"}`}>
      {sections.map((section, sIndex) => (
        <div key={sIndex} className="relative group/section">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h3 className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                {section.title}
              </h3>
              <p className={`text-sm opacity-60 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                {section.description}
              </p>
            </div>
          </div>

          <div className="relative">
            {/* Scroll Buttons */}
            <button
              onClick={() => scroll(sIndex, "left")}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 p-3 bg-black/50 text-white rounded-full opacity-0 group-hover/section:opacity-100 transition-opacity backdrop-blur-md"
            >
              <FaChevronLeft />
            </button>
            <button
              onClick={() => scroll(sIndex, "right")}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 p-3 bg-black/50 text-white rounded-full opacity-0 group-hover/section:opacity-100 transition-opacity backdrop-blur-md"
            >
              <FaChevronRight />
            </button>

            <div
              ref={(el) => { scrollRefs.current[sIndex] = el; }}
              className="flex gap-4 overflow-x-hidden scroll-smooth pb-4"
            >
              {section.items.map((item, iIndex) => {
                const uniqueId = `rec-${sIndex}-${iIndex}`;
                const isHovered = hoveredCard === uniqueId;

                return (
                  <div
                    key={uniqueId}
                    className="flex-shrink-0 w-64 md:w-72 relative group cursor-pointer"
                    onMouseEnter={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setHoverPos({ x: rect.left, y: rect.top });
                      setHoveredCard(uniqueId);
                    }}
                    onMouseLeave={() => setHoveredCard(null)}
                    onClick={() => handlePlay(item)}
                  >
                    {/* Ghost Thumbnail */}
                    <div className={`aspect-video rounded-xl overflow-hidden shadow-lg border border-white/5 ${isDarkMode ? "bg-gray-800" : "bg-gray-100"}`}>
                      <img
                        src={item.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop"}
                        alt={item.topic_name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Section Tag */}
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded text-[10px] text-white font-bold tracking-wider uppercase">
                        {item.subject_name}
                      </div>
                    </div>

                    <div className="mt-3 px-1">
                      <h4 className={`font-bold text-sm line-clamp-1 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                        {item.topic_name}
                      </h4>
                      <p className={`text-xs mt-0.5 line-clamp-1 opacity-60 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                        {item.chapter_name}
                      </p>
                    </div>

                    {/* Hover Expanded State (Tooltip style) */}
                    {isHovered && (
                      <div 
                        className="fixed z-[9999] w-80 bg-[#141414] rounded-xl overflow-hidden shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] animate-netflix-expand pointer-events-none"
                        style={{
                          left: hoverPos.x - 20,
                          top: hoverPos.y - 40,
                        }}
                      >
                         <div className="relative aspect-video">
                            {item.short_video ? (
                               <video src={item.short_video} autoPlay loop muted className="w-full h-full object-cover" />
                            ) : (
                               <img src={item.thumbnail || ""} className="w-full h-full object-cover" />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] to-transparent" />
                         </div>
                         <div className="p-4 space-y-2">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-black">
                                  <FaPlay className="ml-0.5" size={12} />
                               </div>
                               <span className="text-green-500 text-xs font-bold">New Topic</span>
                            </div>
                            <h5 className="text-white font-bold text-base">{item.topic_name}</h5>
                            <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium">
                               <span className="border border-gray-600 px-1 rounded uppercase tracking-tighter">HD</span>
                               <span>{item.subject_name}</span>
                               <span>•</span>
                               <span>Trending #{item.popularity}</span>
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
      ))}
      <style>{`
        @keyframes netflix-expand {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1.1); }
        }
        .animate-netflix-expand {
          animation: netflix-expand 0.3s cubic-bezier(0.33, 1, 0.68, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default Recommendations;
