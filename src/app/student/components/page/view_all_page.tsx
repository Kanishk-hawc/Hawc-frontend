import React, { useState, useEffect, useCallback } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { FaLock, FaUserCircle, FaEllipsisV, FaSearch, FaHeart, FaRegHeart } from "react-icons/fa";
import { useAuth } from "../../../auth/AuthContext";
import image1 from "../../assets/chemistry/01.png";
import image2 from "../../assets/chemistry/02.png";
import image3 from "../../assets/chemistry/03.png";
import image4 from "../../assets/chemistry/04.png";
import image5 from "../../assets/chemistry/05.png";
import image6 from "../../assets/chemistry/06.png";
import image7 from "../../assets/chemistry/07.png";
import image8 from "../../assets/chemistry/08.png";
import image9 from "../../assets/chemistry/10.png";
import image10 from "../../assets/chemistry/08@2x.png";
import image11 from "../../assets/chemistry/09.png";
import image12 from "../../assets/chemistry/09@2x.png";
import image13 from "../../assets/chemistry/10@2x.png";
import image14 from "../../assets/chemistry/11@2x.png";
import image15 from "../../assets/chemistry/12@2x.png";
import image16 from "../../assets/chemistry/13@2x.png";
import image17 from "../../assets/chemistry/13.png";
import image18 from "../../assets/chemistry/14.png";
import image19 from "../../assets/chemistry/15.png";
import image20 from "../../assets/chemistry/Lecture 04.png";
import image21 from "../../assets/chemistry/13@2x.png";
import image22 from "../../assets/chemistry/14@2x.png";
import image23 from "../../assets/chemistry/15@2x.png";
import image24 from "../../assets/chemistry/16@2x.png";
import image25 from "../../assets/chemistry/17@2x.png";
import image26 from "../../assets/chemistry/18@2x.png";
import image27 from "../../assets/chemistry/19@2x.png";
import image28 from "../../assets/chemistry/20@2x.png";
import image29 from "../../assets/chemistry/25@2x.png";
import image30 from "../../assets/chemistry/Lecture 05.png";
import image31 from "../../assets/chemistry/Lecture 04.png";

const providedVideos = [
  { key: "PTS+Introduction+Quantum+Mechanical+Model.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4" },
  { key: "Capacitor.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Capacitor.mp4" },
  { key: "Divya+Bio.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4" },
  { key: "PTS+_+HUP.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+_+HUP.mp4" },
  { key: "Basics+Of+Bond+Formation.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4" },
  { key: "SN+Reactions+PTS.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/SN+Reactions+PTS.mp4" },
  { key: "Solutions+3.mp4", url: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Solutions+3.mp4" }
];

const allImages = [
  image1, image2, image3, image4, image5, image6, image7, image8, image9, image10,
  image11, image12, image13, image14, image15, image16, image17, image18, image19, image20,
  image21, image22, image23, image24, image25, image26, image27, image28, image29, image30, image31
];

interface Topic {
  name: string;
  duration: string;
}

interface Chapter {
  chapterId: string | number;
  chapterName: string;
  subjectName: string;
  topics: Topic[];
}

interface Subject {
  id: number;
  name: string;
  chapters: Chapter[];
}

interface LocationState {
  subject: Subject;
  chapter: Chapter;
  chapterIndex: number;
  isDarkMode?: boolean;
}

interface ViewAllPageProps {
  isDarkMode: boolean;
}

const ViewAllPage: React.FC<ViewAllPageProps> = ({ isDarkMode }) => {
  const history = useHistory();
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  
  const [subject, setSubject] = useState<Subject | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [chapterIndex, setChapterIndex] = useState<number>(-1);
  const [visibleTopics, setVisibleTopics] = useState<number>(10); 
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filteredTopics, setFilteredTopics] = useState<Topic[]>([]);
  const [isSearchExpanded, setIsSearchExpanded] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const [, setPlayingVideos] = useState<{ [key: string]: boolean }>({});
  const [videoProgress, setVideoProgress] = useState<{ [key: string]: number }>({});
  const [videoTimes, setVideoTimes] = useState<{ [key: string]: { current: string, total: string } }>({});
  const [likedTopics, setLikedTopics] = useState<{ [key: string]: boolean }>({});

  const videoRefs = React.useRef<{ [key: string]: HTMLVideoElement | null }>({});

  useEffect(() => {
    const hasRequiredProperties = (state: any): state is LocationState => {
      return state && state.subject && state.chapter && state.chapterIndex !== undefined;
    };
    
    if (hasRequiredProperties(location.state)) {
      setSubject(location.state.subject);
      setChapter(location.state.chapter);
      setChapterIndex(location.state.chapterIndex);
    } else {
      history.replace("/");
    }
  }, [location, history]);

  useEffect(() => {
    if (chapter && chapter.topics) {
      if (searchQuery.trim() === "") {
        setFilteredTopics(chapter.topics);
      } else {
        const query = searchQuery.toLowerCase();
        const filtered = chapter.topics.filter(topic => 
          topic.name.toLowerCase().includes(query)
        );
        setFilteredTopics(filtered);
      }
    }
  }, [searchQuery, chapter]);

  const getStableImage = useCallback((topicIndex: number) => {
    const imageIndex = (chapterIndex * 100 + topicIndex) % allImages.length;
    return allImages[imageIndex];
  }, [chapterIndex]);

  const getStableVideo = useCallback((topicIndex: number) => {
    if (providedVideos.length === 0) return "";
    const videoIndex = (chapterIndex * 100 + topicIndex) % providedVideos.length;
    return providedVideos[videoIndex].url;
  }, [chapterIndex]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handlePlay = (topic: Topic, topicIndex: number) => {
    if (!isLoggedIn && topicIndex >= 1) {
      return;
    }

    if (!chapter) return;

    const chapterNumberMatch = chapter.chapterId.toString().match(/\d+/);
    const chapterNumber = chapterNumberMatch ? chapterNumberMatch[0] : "1";
    const videoUrl = getStableVideo(topicIndex);

    history.push({
      pathname: `/course/${chapter.chapterName.replace(/\s+/g, "-")}/chapter-${chapterNumber}`,
      state: {
        subjectName: chapter.subjectName,
        courseName: chapter.chapterName,
        courseId: chapter.chapterId,
        topicName: topic.name,
        duration: topic.duration,
        videoUrl: videoUrl,
        isDarkMode: isDarkMode
      },
    });
  };

  const handleCardHover = (uniqueId: string) => {
    setHoveredCard(uniqueId);
    setPlayingVideos(prev => ({
      ...prev,
      [uniqueId]: true
    }));
  };

  const handleCardLeave = (uniqueId: string) => {
    setHoveredCard(null);
    setPlayingVideos(prev => ({
      ...prev,
      [uniqueId]: false
    }));
  };

  const handleTimeUpdate = (uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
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
  };

  const handleLoadedMetadata = (uniqueId: string, e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.target as HTMLVideoElement;
    setVideoTimes(prev => ({
      ...prev,
      [uniqueId]: {
        current: "0:00",
        total: formatTime(video.duration)
      }
    }));
  };

  const handleProgressClick = (uniqueId: string, e: React.MouseEvent<HTMLDivElement>) => {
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
  };
  console.log(handleProgressClick)
  const handleMenuToggle = (cardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(showMenu === cardId ? null : cardId);
  };

  const handleMenuOption = (option: string, topic: Topic, topicIndex: number) => {
    setShowMenu(null);
    switch (option) {
      case "watch":
        handlePlay(topic, topicIndex);
        break;
      case "bookmark":
        // Handle bookmark functionality
        break;
      case "share":
        // Handle share functionality
        break;
    }
  };

  const handleHeartClick = (uniqueId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedTopics(prev => ({
      ...prev,
      [uniqueId]: !prev[uniqueId]
    }));
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleTopics(prev => prev + 10); 
      setLoadingMore(false);
    }, 500);
  };

  const toggleSearch = () => {
    setIsSearchExpanded(!isSearchExpanded);
    if (!isSearchExpanded) {
      setTimeout(() => {
        const searchInput = document.getElementById("search-input");
        if (searchInput) searchInput.focus();
      }, 100);
    } else {
      setSearchQuery("");
    }
  };

  // Function to generate sample description based on topic name
  const getTopicDescription = (topicName: string) => {
    return `This topic covers ${topicName.toLowerCase()} in detail, including fundamental concepts, practical applications, and problem-solving techniques that will help you master the subject.`;
  };

  if (!chapter) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"}`}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"} mb-20 md:mb-0`}>
      <div className="relative flex justify-end mb-4">
        <div className={`flex items-center transition-all duration-300 ${isSearchExpanded ? "w-56" : "w-10"}`}>
          {isSearchExpanded && (
            <input
              id="search-input"
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-3 pr-4 py-0.5 rounded-lg border ${
                isDarkMode 
                  ? "bg-[] text-[#65C7F7] placeholder-gray-400" 
                  : "bg-white border-gray-300 text-[#65C7F7] placeholder-gray-500"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          )}
          <button
            onClick={toggleSearch}
            className={`p-2 rounded-full ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-200"}`}
          >
            <FaSearch className="text-gray-400" />
          </button>
        </div>
      </div>
      
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-8">
          <div className="flex items-center text-xs text-gray-500 mb-2 font-medium tracking-wide uppercase">
             <button className="hover:text-blue-400 transition-colors cursor-pointer" onClick={() => history.push('/')}>Home</button> 
             <span className="mx-2">•</span> 
             <span className="text-gray-400">{subject?.name}</span>
          </div>
          <h2 className={`text-3xl font-bold tracking-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}>
            Chapter {chapterIndex + 1}: {chapter.chapterName}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredTopics.slice(0, visibleTopics).map((topic: Topic, index: number) => {
            const uniqueId = `${chapterIndex}-${index}`;
            const isHovered = hoveredCard === uniqueId;
            const isMenuOpen = showMenu === uniqueId;
            const isLocked = !isLoggedIn && index >= 1;
            const topicImage = getStableImage(index);
            const videoUrl = getStableVideo(index);
            const progress = videoProgress[uniqueId] || 0;
            const videoTime = videoTimes[uniqueId] || { current: "0:00", total: topic.duration || "0:00" };
            const topicDescription = getTopicDescription(topic.name);
            const isLiked = likedTopics[uniqueId] || false;

            return (
              <div
                key={uniqueId}
                className={`flex flex-col group transition-all duration-300 ${isLocked ? "" : "cursor-pointer"}`}
                onMouseEnter={() => handleCardHover(uniqueId)}
                onMouseLeave={() => handleCardLeave(uniqueId)}
                onClick={() => !isLocked && handlePlay(topic, index)}
              >
                {/* Thumbnail Section */}
                <div className={`relative h-44 w-full rounded-xl shadow-lg border border-transparent overflow-hidden ${isLocked ? "" : "group-hover:border-gray-700/50 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)]"} transition-all duration-300 bg-gray-900`}>
                  {isLocked ? (
                    <>
                      <img
                        src={topicImage}
                        alt={topic.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
                      />
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                        <div className="bg-black/80 rounded-full p-3 mb-2">
                          <FaLock size={16} className="text-gray-300" />
                        </div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-300">Locked</p>
                      </div>
                    </>
                  ) : isHovered && videoUrl ? (
                    <>
                      <video
                        ref={el => { if (el) { videoRefs.current[uniqueId] = el; } }}
                        autoPlay
                        muted
                        loop
                        className="absolute inset-0 w-full h-full object-cover scale-105 transition-transform duration-700 pointer-events-none"
                        onTimeUpdate={(e) => handleTimeUpdate(uniqueId, e)}
                        onLoadedMetadata={(e) => handleLoadedMetadata(uniqueId, e)}
                      >
                        <source src={videoUrl} type="video/mp4" />
                      </video>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none"></div>

                      <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded pointer-events-none">
                        {videoTime.current} / {videoTime.total}
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
                        <div className="h-full bg-red-600 transition-all duration-100" style={{ width: `${progress}%` }}></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <img
                        src={topicImage}
                        alt={topic.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                      <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-sm text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {videoTime.total}
                      </div>
                    </>
                  )}
                </div>

                {/* Content Section */}
                <div className="mt-4 px-1 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className={`font-bold text-sm leading-snug line-clamp-2 ${isDarkMode ? "text-gray-100 group-hover:text-white" : "text-gray-900 group-hover:text-blue-600"} transition-colors`}>{topic.name}</h4>
                    <span className="text-[9px] font-bold uppercase tracking-widest bg-gray-800/80 text-gray-300 px-1.5 py-0.5 rounded border border-gray-700/50 shrink-0">PTS</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-medium flex-wrap mt-2">
                    <span className="text-green-500">New</span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-400 capitalize">{subject?.name || "Subject"}</span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-500">{videoTime.total || "—"}</span>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mt-2 flex-1">
                    {topicDescription}
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800/40">
                    <div className="flex items-center gap-2">
                      <FaUserCircle className={isDarkMode ? "text-blue-400" : "text-blue-600"} size={14} />
                      <span className="text-[11px] text-gray-500 font-medium">PTS</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={(e) => handleHeartClick(uniqueId, e)} className="transition-transform active:scale-90">
                        {isLiked ? <FaHeart className="text-red-500" size={14} /> : <FaRegHeart className="text-gray-500 hover:text-red-400 transition-colors" size={14} />}
                      </button>
                      {!isLocked && (
                        <div className="relative">
                          <button onClick={(e) => handleMenuToggle(uniqueId, e)} className="text-gray-500 hover:text-white transition-colors">
                            <FaEllipsisV size={14} />
                          </button>
                          {isMenuOpen && (
                            <div className={`absolute bottom-full right-0 mb-2 w-32 rounded-lg shadow-xl border z-30 overflow-hidden ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}>
                              <button onClick={(e) => { e.stopPropagation(); handleMenuOption("watch", topic, index); }} className={`w-full text-left px-4 py-2.5 text-xs font-semibold ${isDarkMode ? "text-white hover:bg-gray-700" : "text-gray-800 hover:bg-gray-100"}`}>Watch Now</button>
                              <button onClick={(e) => { e.stopPropagation(); handleMenuOption("bookmark", topic, index); }} className={`w-full text-left px-4 py-2.5 text-xs font-semibold ${isDarkMode ? "text-white hover:bg-gray-700" : "text-gray-800 hover:bg-gray-100"}`}>Bookmark</button>
                              <button onClick={(e) => { e.stopPropagation(); handleMenuOption("share", topic, index); }} className={`w-full text-left px-4 py-2.5 text-xs font-semibold ${isDarkMode ? "text-white hover:bg-gray-700" : "text-gray-800 hover:bg-gray-100"}`}>Share</button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredTopics.length === 0 && (
          <div className="text-center py-10">
            <p className="text-lg">No topics found matching your search.</p>
          </div>
        )}

        {visibleTopics < filteredTopics.length && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                isDarkMode
                  ? "bg-[#61C0EF] text-white hover:bg-[#4aa8d4]"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              } ${loadingMore ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              {loadingMore ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewAllPage;