import React, { useRef, useState, useEffect } from "react";
import { subjectsData } from "../components/data/subject";
import { FaChevronLeft, FaChevronRight, FaPlay, FaUserCircle, FaLock } from "react-icons/fa";
import { useHistory } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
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

interface Topic {
  name: string;
  duration: string;
  subject: string;
}

interface Section {
  title: string;
  topics: Topic[];
}

const allChemistryImages = [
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

const getRandomTopics = (count: number): Topic[] => {
  const allTopics: Topic[] = [];
  subjectsData.forEach((subject) =>
    subject.chapters.forEach((chapter) =>
      chapter.topics.forEach((topic) =>
        allTopics.push({ ...topic, subject: subject.name })
      )
    )
  );

  const shuffled = allTopics.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
const getStableChemistryImage = (index: number) => {
  return allChemistryImages[index % allChemistryImages.length];
};
const getStableVideo = (index: number) => {
  if (providedVideos.length === 0) return "";
  return providedVideos[index % providedVideos.length].url;
};

const Recommendation: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  
  const [sections, setSections] = useState<Section[]>([]);

  useEffect(() => {
    setSections([
      { title: "Recommendation", topics: getRandomTopics(12) },
      { title: "For You", topics: getRandomTopics(12) },
      { title: "Learn New", topics: getRandomTopics(12) },
    ]);
  }, []);

  const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const [cardImages] = useState<Record<string, string>>(() => {
    const images: Record<string, string> = {};
    const tempSections = [
      { title: "Recommendation", topics: Array(12).fill(null) },
      { title: "For You", topics: Array(12).fill(null) },
      { title: "Learn New", topics: Array(12).fill(null) },
    ];
    
    tempSections.forEach((section, sectionIndex) => {
      section.topics.forEach((_, topicIndex) => {
        const uniqueId = `${sectionIndex}-${topicIndex}`;
        images[uniqueId] = getStableChemistryImage(sectionIndex * 100 + topicIndex);
      });
    });
    return images;
  });

  const [cardVideos] = useState<Record<string, string>>(() => {
    const videos: Record<string, string> = {};
    const tempSections = [
      { title: "Recommendation", topics: Array(12).fill(null) },
      { title: "For You", topics: Array(12).fill(null) },
      { title: "Learn New", topics: Array(12).fill(null) },
    ];
    
    tempSections.forEach((section, sectionIndex) => {
      section.topics.forEach((_, topicIndex) => {
        const uniqueId = `${sectionIndex}-${topicIndex}`;
        videos[uniqueId] = getStableVideo(sectionIndex * 100 + topicIndex);
      });
    });
    return videos;
  });

  const scrollCards = (index: number, direction: "left" | "right") => {
    const container = scrollRefs.current[index];
    if (!container) return;

    const cardWidth = window.innerWidth < 768 ? 180 : 256; 
    const gap = window.innerWidth < 768 ? 16 : 24; 
    const scrollAmount = (cardWidth + gap) * (window.innerWidth < 768 ? 1 : 3); 
    const maxScrollLeft = container.scrollWidth - container.clientWidth;

    if (direction === "right") {
      if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const remainingScroll = maxScrollLeft - container.scrollLeft;
        const scrollBy = Math.min(scrollAmount, remainingScroll);
        container.scrollBy({ left: scrollBy, behavior: "smooth" });
      }
    } else {
      if (container.scrollLeft <= 10) {
        container.scrollTo({ left: maxScrollLeft, behavior: "smooth" });
      } else {
        container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      }
    }
  };

  const handlePlay = (topic: Topic, sectionIndex: number, topicIndex: number) => {
    if (!isLoggedIn) {
      return;
    }

    const videoUrl = cardVideos[`${sectionIndex}-${topicIndex}`];
    
    let foundChapter = null;
    let foundTopic = null;
    
    for (const subject of subjectsData) {
      for (const chapter of subject.chapters) {
        for (const chapterTopic of chapter.topics) {
          if (chapterTopic.name === topic.name) {
            foundChapter = chapter;
            foundTopic = chapterTopic;
            break;
          }
        }
        if (foundTopic) break;
      }
      if (foundTopic) break;
    }

    const chapter = foundChapter || { chapterId: 1, chapterName: "General" };
    const actualTopic = foundTopic || topic;

    const chapterNumberMatch = chapter.chapterId.toString().match(/\d+/);
    const chapterNumber = chapterNumberMatch ? chapterNumberMatch[0] : "1";

    history.push({
      pathname: `/course/${chapter.chapterName.replace(/\s+/g, "-")}/chapter-${chapterNumber}`,
      state: {
        subjectName: topic.subject,
        courseName: chapter.chapterName,
        courseId: chapter.chapterId,
        topicName: actualTopic.name,
        duration: actualTopic.duration,
        videoUrl: videoUrl,
      },
    });
  };

  const isTopicLocked = () => {
    return !isLoggedIn;
  };

  const handleCardHover = (uniqueId: string) => {
    setHoveredCard(uniqueId);
  };

  const handleCardLeave = () => {
    setHoveredCard(null);
  };
  const refreshRecommendations = () => {
    setSections([
      { title: "Recommendation", topics: getRandomTopics(12) },
      { title: "For You", topics: getRandomTopics(12) },
      { title: "Learn New", topics: getRandomTopics(12) },
    ]);
  };

  const showRefreshButton = false;

  return (
    <div className={`space-y-8 md:space-y-12 ${isDarkMode ? "bg-transparent text-white" : "bg-white text-black"}`}>
      {showRefreshButton && (
        <div className="flex justify-end">
          <button 
            onClick={refreshRecommendations}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Refresh Recommendations
          </button>
        </div>
      )}
      
      {sections.map((section, sectionIndex) => (
        <div key={section.title}>
          <h2 className="text-xl md:text-3xl font-bold mb-4 md:mb-6">{section.title}</h2>
          <div className="relative">
            <button
              onClick={() => scrollCards(sectionIndex, "left")}
              className="hidden md:block absolute left-0 top-1/2 transform -translate-y-1/2 z-20 p-2 rounded-full bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors"
            >
              <FaChevronLeft />
            </button>

            <button
              onClick={() => scrollCards(sectionIndex, "right")}
              className="hidden md:block absolute right-0 top-1/2 transform -translate-y-1/2 z-20 p-2 rounded-full bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 transition-colors"
            >
              <FaChevronRight />
            </button>

            <div
              ref={(el) => {
                scrollRefs.current[sectionIndex] = el;
              }}
              className="flex gap-4 md:gap-6 overflow-x-auto overflow-y-hidden py-2 scroll-smooth px-2 md:px-12 md:[&::-webkit-scrollbar]:hidden"
            >
              {section.topics.map((topic, topicIndex) => {
                const uniqueId = `${sectionIndex}-${topicIndex}`;
                const isHovered = hoveredCard === uniqueId;
                const cardImage = cardImages[uniqueId];
                const isLocked = isTopicLocked();

                return (
                  <div
                    key={uniqueId}
                    className={`flex-shrink-0 w-40 md:w-64 relative transition-all duration-300 ${
                      isHovered && isLoggedIn ? "md:scale-110 md:z-10 transform-gpu" : "scale-100 z-0"
                    } ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}
                    onMouseEnter={() => handleCardHover(uniqueId)}
                    onMouseLeave={handleCardLeave}
                    onClick={() => !isLocked && handlePlay(topic, sectionIndex, topicIndex)}
                  >
                    <div 
                      className="relative h-32 md:h-40 rounded-lg shadow-md overflow-hidden flex items-center justify-center bg-cover bg-center"
                      style={{ 
                        backgroundImage: `url(${cardImage})`
                      }}
                    >
                      <div className="absolute inset-0 bg-black bg-opacity-30"></div>
                      
                      {isLocked && (
                        <div className="absolute top-2 right-2 z-20">
                          <FaLock className="text-white text-lg" />
                        </div>
                      )}
                      
                      {isHovered && isLoggedIn ? (
                        <>
                          <div className="absolute bottom-0 left-0 p-2 md:p-3 w-full z-10 bg-gradient-to-t from-black/80 to-transparent">
                            <h4 className="font-semibold text-sm md:text-base text-white line-clamp-2 mb-1">
                              {topic.name}
                            </h4>
                            <span className="text-xs md:text-sm opacity-80 text-white block mb-1">
                              {topic.duration}
                            </span>
                            <p className="text-xs opacity-70 text-gray-200">
                              {topic.subject}
                            </p>
                          </div>
                          <button 
                            className="absolute bottom-2 right-2 md:bottom-3 md:right-3 bg-red-600 p-2 md:p-3 rounded-full text-white hover:bg-red-700 transition-colors z-10"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePlay(topic, sectionIndex, topicIndex);
                            }}
                          >
                            <FaPlay className="text-xs md:text-base" />
                          </button>
                        </>
                      ) : isHovered && !isLoggedIn ? (
                        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center z-10">
                          <div className="text-center p-4">
                            <p className="text-white text-sm font-semibold">Login to view</p>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center max-w-[80%]">
                          <FaUserCircle className="text-gray-500 mr-2 flex-shrink-0" size={16} />
                          <h4 className="font-semibold text-sm md:text-base line-clamp-1 break-words">
                            {topic.name}
                          </h4>
                        </div>
                      </div>
                      <span className="text-xs md:text-sm opacity-70">{topic.duration}</span>
                      <div className="flex justify-between items-center">
                        <p className={`text-xs opacity-70 ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>
                          {topic.subject}
                        </p>
                      </div>
                      <div className="flex justify-between text-xs opacity-70 mt-1">
                        <span>6 days ago</span>
                        <span>6k Views</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Recommendation; 