
import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import biology from "../assets/images/biology.jpg";
import physics from "../assets/images/physics.jpg";
import chemistry1 from "../assets/images/chemistry.jpg";
import {
  FaChevronUp,
  FaChevronDown,
  FaPlay,
  FaCalendarAlt,
  FaClock,
  FaGlobe
} from "react-icons/fa";

interface LiveClassProps {
  isDarkMode: boolean;
  selectedSubjectId: string | number | null;
  onSubjectSelect: (subjectId: string | number) => void;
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
}

const StaticLiveClass: React.FC<LiveClassProps> = ({
  isDarkMode,
  selectedSubjectId,
  onSubjectSelect,
}) => {
  const history = useHistory();
  const [isMobile, setIsMobile] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMuted = true;
  const [centerIndex, setCenterIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [contentOpacity, setContentOpacity] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animateKey, setAnimateKey] = useState(0);
  const [cardSize, setCardSize] = useState({ width: 256, height: 160 });

  const staticClasses: ClassInfo[] = [
    {
      id: 1,
      src: physics,
      alt: "Physics",
      subject: "Physics",
      time: "10:00 AM",
      topic: "Quantum Mechanics",
      date: "Dec 22, 2024",
      genres: ["Science", "Physics", "Interactive"],
      description: "Dive deep into the world of quantum mechanics and particle physics in this exclusive live session.",
      videoUrl: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/PTS+Introduction+Quantum+Mechanical+Model.mp4",
      language: "English",
      isLive: true
    },
    {
      id: 2,
      src: biology,
      alt: "Biology",
      subject: "Biology",
      time: "11:30 AM",
      topic: "Cell Structure",
      date: "Dec 22, 2024",
      genres: ["Science", "Biology", "Life"],
      description: "Understanding the building blocks of life through detailed molecular biology concepts.",
      videoUrl: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Divya+Bio.mp4",
      language: "English",
      isLive: false
    },
    {
      id: 3,
      src: chemistry1,
      alt: "Chemistry",
      subject: "Chemistry",
      time: "02:00 PM",
      topic: "Organic Synthesis",
      date: "Dec 23, 2024",
      genres: ["Science", "Chemistry", "Organic"],
      description: "Master the art of organic synthesis and chemical reactions with live demonstrations.",
      videoUrl: "https://hawc-sample-video.s3.ap-south-1.amazonaws.com/Basics+Of+Bond+Formation.mp4",
      language: "English",
      isLive: false
    }
  ];

  useEffect(() => {
    const checkDevice = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      
      const vh = window.innerHeight;
      if (vh < 600) setCardSize({ width: 200, height: 120 });
      else if (vh < 700) setCardSize({ width: 220, height: 140 });
      else setCardSize({ width: 256, height: 160 });
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  useEffect(() => {
    if (!selectedSubjectId && staticClasses.length > 0) {
      onSubjectSelect(staticClasses[0].id);
    }
  }, [selectedSubjectId, onSubjectSelect]);

  useEffect(() => {
    const timer = setTimeout(() => setShowVideo(true), 3000);
    return () => clearTimeout(timer);
  }, [centerIndex]);

  const currentImage = staticClasses[centerIndex];

  const moveUp = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setContentOpacity(0);
    setTimeout(() => {
      setCenterIndex((prev) => (prev - 1 + staticClasses.length) % staticClasses.length);
      setAnimateKey(k => k + 1);
      setTimeout(() => { setContentOpacity(1); setIsAnimating(false); }, 300);
    }, 300);
  };

  const moveDown = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setContentOpacity(0);
    setTimeout(() => {
      setCenterIndex((prev) => (prev + 1) % staticClasses.length);
      setAnimateKey(k => k + 1);
      setTimeout(() => { setContentOpacity(1); setIsAnimating(false); }, 300);
    }, 300);
  };

  const getDisplayImages = () => {
    const prev = (centerIndex - 1 + staticClasses.length) % staticClasses.length;
    const next = (centerIndex + 1) % staticClasses.length;
    return [staticClasses[prev], staticClasses[centerIndex], staticClasses[next]];
  };

  const handleJoin = () => {
    history.push("/login");
  };

  if (isMobile) {
    return (
      <div className={`relative w-full h-[85vh] overflow-hidden ${isDarkMode ? "bg-[#091E37]" : "bg-gray-100"}`}>
        <div className="h-full flex flex-col">
          <div className="relative w-full h-64 bg-black">
             <img src={currentImage.src} className="w-full h-full object-cover opacity-60" alt="" />
             <div className="absolute inset-0 flex items-center justify-center">
                <FaPlay size={40} className="text-white opacity-50" />
             </div>
          </div>
          <div className="p-6 flex-1 flex flex-col">
            <h2 className="text-2xl font-bold mb-2">{currentImage.topic}</h2>
            <div className="flex gap-4 text-sm opacity-70 mb-4">
               <span>{currentImage.subject}</span>
               <span>•</span>
               <span>{currentImage.time}</span>
            </div>
            <p className="text-sm opacity-60 mb-8">{currentImage.description}</p>
            <button onClick={handleJoin} className="mt-auto py-4 bg-red-600 text-white font-bold rounded-xl">Join Now</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full relative overflow-hidden h-[88vh] top-2">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: showVideo ? "none" : `url(${currentImage.src})` }}>
        {showVideo && (
          <video ref={videoRef} key={currentImage.videoUrl} src={currentImage.videoUrl} autoPlay loop muted={isMuted} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70"></div>
      </div>

      {/* Side selection */}
      <div className="relative z-10 flex flex-col justify-center items-center pl-16 w-80 gap-2">
         <button onClick={moveUp} className="p-2 bg-black/60 rounded-full text-white border border-white/20 hover:scale-110 transition-all"><FaChevronUp /></button>
         {getDisplayImages().map((img, i) => (
           <div key={`${img.id}-${animateKey}-${i}`} className={`relative rounded-xl overflow-hidden border border-white/20 transition-all duration-500 ${i === 1 ? 'z-20 scale-105 shadow-2xl' : 'opacity-60 scale-90'}`} style={{ width: cardSize.width, height: cardSize.height }}>
             <img src={img.src} className="w-full h-full object-cover" alt="" />
             <div className="absolute bottom-3 left-3 text-white">
                <p className="text-xs font-bold">{img.subject}</p>
                <p className="text-[10px] opacity-70">{img.time}</p>
             </div>
           </div>
         ))}
         <button onClick={moveDown} className="p-2 bg-black/60 rounded-full text-white border border-white/20 hover:scale-110 transition-all"><FaChevronDown /></button>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col justify-center pl-20 pr-8 relative z-10" style={{ opacity: contentOpacity, transition: "opacity 300ms ease-in-out" }}>
        <h1 className="text-5xl font-bold text-white mb-4">{currentImage.topic}</h1>
        <div className="flex items-center gap-6 text-white/80 mb-6">
           <span className="flex items-center gap-2"><FaCalendarAlt /> {currentImage.date}</span>
           <span className="flex items-center gap-2"><FaClock /> {currentImage.time}</span>
           <span className="flex items-center gap-2"><FaGlobe /> {currentImage.language}</span>
        </div>
        <p className="text-white/70 max-w-2xl mb-8 leading-relaxed">{currentImage.description}</p>
        <button onClick={handleJoin} className="py-3 px-8 bg-blue-600 text-white font-bold rounded-lg hover:scale-105 transition-all w-fit flex items-center gap-3">
          <FaPlay /> Join Now
        </button>
      </div>
    </div>
  );
};

export default StaticLiveClass;
