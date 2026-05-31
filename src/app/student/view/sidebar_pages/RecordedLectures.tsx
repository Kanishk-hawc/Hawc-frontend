import React, { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../auth/AuthContext";
import api from "../../../auth/api";
import { FaPlay, FaHistory } from "react-icons/fa";
import { useHistory } from "react-router-dom";

/* ── Types ──────────────────────────────────────────────────────────────── */
export interface ApiTopic {
  id: number; short_name: string; description: string | null;
  thumbnail: string | null; active: boolean;
  short_video: string | null; video: string | null;
  // from history API
  topic_id?: number; topic_name?: string; video_url?: string; short_video_url?: string;
  last_watched_at?: string; completed?: boolean;
}
interface ApiChapter { id: number; short_name: string; thumbnail: string | null; topics: ApiTopic[]; }
interface ApiCourse {
  id: number; name: string;
  subjects: { id: string; name: string; board: string; medium: string }[];
}

interface RecordedLecturesProps { 
  isDarkMode: boolean; 
  recordingType?: "LIVE_RECORDING" | "RECORDED";
}

export const FALLBACK = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop";

/* ── Single horizontal chapter row (same as SubjectTopic) ────────────── */
/* ── Single Lecture Card (used in grid) ────────────────────────────── */
export const LectureCard: React.FC<{
  topic: ApiTopic; 
  idx?: number;
  isDarkMode: boolean;
  onPlay: (topic: ApiTopic) => void;
  subjectName: string | null;
  chapterName?: string;
}> = ({ topic, isDarkMode, onPlay, subjectName, chapterName }) => {
  const [isHov, setIsHov] = useState(false);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoTime, setVideoTime] = useState({ current: "0:00", total: "—" });

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const thumb = topic.thumbnail || FALLBACK;
  const name = topic.topic_name || topic.short_name || "";
  const videoSrc = topic.short_video || topic.short_video_url || null;

  return (
    <div className="relative group cursor-pointer"
      onMouseEnter={e => {
        const r = e.currentTarget.getBoundingClientRect();
        setHoverPos({ x: r.left, y: r.top });
        setIsHov(true);
      }}
      onMouseLeave={() => setIsHov(false)}
      onClick={() => onPlay(topic)}>
      
      {/* Static card */}
      <div className="w-full">
        <div className={`relative aspect-video rounded-lg overflow-hidden ${isDarkMode ? "bg-gray-800" : "bg-gray-200"}`}>
          <img src={thumb} alt={name} className="w-full h-full object-cover" />
          {topic.completed && (
            <div className="absolute top-2 left-2 bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">✓ Done</div>
          )}
        </div>
        <div className="mt-2 px-1">
          <h4 className={`font-semibold text-sm truncate ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>{name}</h4>
          <div className="flex items-center gap-1.5 mt-0.5 opacity-60">
            <span className="text-[10px] font-medium">{subjectName || "Topic"}</span>
            <span className="text-[10px]">•</span>
            <span className="text-[10px]">{videoTime.total}</span>
          </div>
        </div>
      </div>

      {/* Netflix hover expand */}
      {isHov && (
        <div className="fixed z-[9999] rounded-xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.75)] animate-netflix-expand"
          style={{
            width: 260,
            left: hoverPos.x,
            top: hoverPos.y + 70,
            transform: "translate(-10%, -50%) scale(1.05)",
            transformOrigin: "center",
          }}
          onClick={e => { e.stopPropagation(); onPlay(topic); }}>
          <div className="relative h-36 w-full bg-gray-900">
            <img src={thumb} alt={name} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${videoSrc ? "opacity-0" : "opacity-100"}`} />
            {videoSrc && (
              <video src={videoSrc} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover"
                onTimeUpdate={e => {
                  const v = e.target as HTMLVideoElement;
                  setVideoProgress((v.currentTime / v.duration) * 100);
                  setVideoTime({ current: fmt(v.currentTime), total: fmt(v.duration) });
                }}
                onLoadedMetadata={e => {
                  const v = e.target as HTMLVideoElement;
                  setVideoTime({ current: "0:00", total: fmt(v.duration) });
                }} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] text-white px-1.5 py-0.5 rounded font-medium">{videoTime.total}</div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
              <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${videoProgress}%` }} />
            </div>
          </div>
          <div className="bg-[#181818] p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <button onClick={e => { e.stopPropagation(); onPlay(topic); }}
                className="flex-1 bg-white hover:bg-gray-200 text-black text-xs font-bold py-2.5 rounded flex items-center justify-center gap-1.5 transition-colors">
                <FaPlay size={10} /> Watch Now
              </button>
            </div>
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-white font-bold text-sm leading-tight line-clamp-1">{name}</h4>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-medium text-white/70">
              <span className="text-green-500">{subjectName}</span>
              {chapterName && (
                <>
                  <span>•</span>
                  <span>{chapterName}</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
              {topic.description || `This lecture covers ${name.toLowerCase()} in detail.`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Skeleton loader (same as SubjectTopic) ─────────────────────────── */
const Skeleton: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => (
  <div className={`px-4 py-8 md:px-10`}>
    <div className={`h-8 w-64 rounded mb-4 ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
    <div className={`h-5 w-48 rounded mb-10 ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
    {[1, 2].map(i => (
      <div key={i} className="mb-12">
        <div className={`h-6 w-40 rounded mb-4 ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
        <div className="flex gap-6 overflow-hidden">
          {[1, 2, 3, 4, 5].map(j => (
            <div key={j} className="flex-shrink-0 w-56">
              <div className={`aspect-video rounded-lg ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
              <div className="mt-2 space-y-1.5">
                <div className={`h-4 w-3/4 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
                <div className={`h-3 w-1/2 rounded ${isDarkMode ? "bg-gray-700 animate-pulse" : "bg-gray-300 animate-pulse"}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const resolveVideoUrl = (url: string | null) => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const apiURL = import.meta.env.VITE_API_URL || "";
  const base = apiURL.endsWith("/") ? apiURL.slice(0, -1) : apiURL;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${base}${path}`;
};

/* ── Main Component ──────────────────────────────────────────────────── */
const RecordedLectures: React.FC<RecordedLecturesProps> = ({ isDarkMode, recordingType }) => {
  const { isLoggedIn } = useAuth();
  const history = useHistory();

  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedSubjectName, setSelectedSubjectName] = useState<string | null>(null);
  const [selectedChapterName, setSelectedChapterName] = useState<string>("All Chapters");
  const [chapters, setChapters] = useState<ApiChapter[]>([]);

  const [loading, setLoading] = useState(true);
  const [visibleChapters, setVisibleChapters] = useState(3);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  /* fetch courses + history on mount */
  useEffect(() => {
    if (!isLoggedIn) { setLoading(false); return; }
    const init = async () => {
      try {
        const cRes = await api.get("/api/student/mycourses");
        if (cRes.data.status) {
          const c: ApiCourse[] = cRes.data.data;
          setCourses(c);
          if (c.length > 0 && c[0].subjects.length > 0) {
            setSelectedSubjectId(c[0].subjects[0].id);
            setSelectedSubjectName(c[0].subjects[0].name);
          }
        }
      } catch (e) { console.error(e); }
    };
    init();
  }, [isLoggedIn]);

  /* fetch chapter content when subject changes */
  useEffect(() => {
    if (!selectedSubjectName || courses.length === 0) return;
    const fetchContent = async () => {
      setLoading(true);
      try {
        if (selectedSubjectName === "All") {
          if (recordingType === "LIVE_RECORDING") {
            const res = await api.get(`/api/student/mylive-class`);
            if (res.data.status) {
              const videos = (res.data.data || []).filter((c: any) => c.recording_url);
              const topics = videos.map((v: any) => ({
                id: v.id, topic_id: v.id, short_name: v.short_name, description: v.description,
                thumbnail: v.thumbnail_url || FALLBACK, active: true, video: resolveVideoUrl(v.recording_url),
                short_video: resolveVideoUrl(v.recording_url)
              }));
              setChapters(topics.length > 0 ? [{ id: 1, short_name: "All Live Recordings", thumbnail: null, topics }] : []);
              setVisibleChapters(3);
            }
          } else {
            const results = await Promise.all(courses.map(c => api.get(`/api/courses/${c.id}/content`)));
            const allChaps: ApiChapter[] = [];
            results.forEach(r => {
              if (r.data.status) {
                const units = r.data.data.units || [];
                const chaps = units.flatMap((u: any) => u.chapters)
                  .map((c: any) => ({ ...c, topics: c.topics.filter((t: any) => t.active) }))
                  .filter((c: any) => c.topics.length > 0);
                allChaps.push(...chaps);
              }
            });
            setChapters([...allChaps].reverse());
            setVisibleChapters(3);
          }
        } else {
          if (recordingType === "LIVE_RECORDING") {
            const res = await api.get(`/api/student/mylive-class`);
            if (res.data.status) {
              const videos = (res.data.data || []).filter((c: any) => c.recording_url && c.subject_name === selectedSubjectName);
              const topics = videos.map((v: any) => ({
                id: v.id, topic_id: v.id, short_name: v.short_name, description: v.description,
                thumbnail: v.thumbnail_url || FALLBACK, active: true, video: resolveVideoUrl(v.recording_url),
                short_video: resolveVideoUrl(v.recording_url)
              }));
              setChapters(topics.length > 0 ? [{ id: 1, short_name: `Recent ${selectedSubjectName} Recordings`, thumbnail: null, topics }] : []);
              setVisibleChapters(3);
            }
          } else {
            const course = courses.find(c => c.subjects.some(s => s.name === selectedSubjectName));
            if (!course) return;
            const res = await api.get(`/api/courses/${course.id}/content`);
            if (res.data.status) {
              const units = res.data.data.units || [];
              const chaps: ApiChapter[] = units
                .filter((u: any) => u.subject_name === selectedSubjectName)
                .flatMap((u: any) => u.chapters)
                .map((c: any) => ({ ...c, topics: c.topics.filter((t: any) => t.active) }))
                .filter((c: any) => c.topics.length > 0);
              setChapters([...chaps].reverse());
              setVisibleChapters(3);
            }
          }
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchContent();
    setSelectedChapterName("All Chapters");
  }, [selectedSubjectName, courses, recordingType]);

  /* infinite scroll */
  useEffect(() => {
    if (!loadMoreRef.current) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !loadingMore && visibleChapters < chapters.length) {
        setLoadingMore(true);
        setTimeout(() => { setVisibleChapters(v => Math.min(v + 2, chapters.length)); setLoadingMore(false); }, 600);
      }
    });
    obs.observe(loadMoreRef.current);
    return () => obs.disconnect();
  }, [chapters.length, visibleChapters, loadingMore]);

  // Fix duplicate subjects based on ID or Name
  const allSubjects = courses
    .flatMap(c => c.subjects)
    .filter((s, i, a) => a.findIndex(x => x.name === s.name) === i);

  const handlePlay = useCallback((topic: ApiTopic, chapterName?: string) => {
    const name = topic.topic_name || topic.short_name || "";
    const videoUrl = topic.video || topic.video_url || null;
    history.push({
      pathname: `/course/${(chapterName || name).replace(/\s+/g, "-")}/video/${topic.topic_id || topic.id}`,
      state: { subjectName: selectedSubjectName, courseName: chapterName || name, topicName: name, description: topic.description, videoUrl, thumbnail: topic.thumbnail },
    });
    api.post("/api/student/history/track", {
      topic_id: topic.topic_id || topic.id, chapter_id: null, subject_name: selectedSubjectName,
    }).catch(() => {});
  }, [history, selectedSubjectName]);

  const bg = isDarkMode ? "bg-transparent text-white" : "bg-white text-black";

  if (!isLoggedIn) return (
    <div className={`px-4 py-8 md:px-10 ${bg}`}>
      <p className="text-center py-20 opacity-60">Please log in to view recordings.</p>
    </div>
  );

  if (loading) return <Skeleton isDarkMode={isDarkMode} />;

  return (
    <div className={`px-4 py-8 md:px-10 ${bg}`}>
      {/* Subject tabs and Chapter filter */}
      <div className="flex flex-wrap items-center gap-4 mb-8">
        {allSubjects.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => { setSelectedSubjectId("all"); setSelectedSubjectName("All"); }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${selectedSubjectId === "all"
                ? "bg-blue-600 text-white shadow-lg"
                : isDarkMode ? "bg-gray-800 text-gray-300 hover:bg-gray-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}>All</button>
            {allSubjects.map(s => (
              <button key={s.id} onClick={() => { setSelectedSubjectId(s.id); setSelectedSubjectName(s.name); }}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${selectedSubjectId === s.id
                  ? "bg-blue-600 text-white shadow-lg"
                  : isDarkMode ? "bg-gray-800 text-gray-300 hover:bg-gray-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}>{s.name}</button>
            ))}
          </div>
        )}

        {/* Chapter Filter Dropdown */}
        {chapters.length > 1 && (
          <select 
            value={selectedChapterName}
            onChange={(e) => setSelectedChapterName(e.target.value)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium outline-none border transition-all ${
              isDarkMode 
                ? "bg-gray-800 border-gray-700 text-gray-300 focus:border-blue-500" 
                : "bg-white border-gray-200 text-gray-700 focus:border-blue-500"
            }`}
          >
            <option value="All Chapters">All Chapters</option>
            {chapters.map(c => (
              <option key={c.id} value={c.short_name}>{c.short_name}</option>
            ))}
          </select>
        )}
      </div>


      {/* Main Grid Section */}
      {chapters.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 opacity-50">
          <FaHistory size={40} />
          <p className="text-lg font-medium">No recordings found for {selectedSubjectName}</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-x-4 gap-y-8">
          {chapters
            .filter(c => selectedChapterName === "All Chapters" || c.short_name === selectedChapterName)
            .flatMap(c => c.topics.map(t => ({...t, chapterName: c.short_name})))
            .slice(0, visibleChapters * 15) // Adjust slice for smaller cards
            .map((topic, i) => (
              <LectureCard 
                key={`${topic.id}-${i}`}
                topic={topic}
                idx={i}
                isDarkMode={isDarkMode}
                subjectName={selectedSubjectName}
                chapterName={topic.chapterName}
                onPlay={t => handlePlay(t, topic.chapterName)}
              />
            ))}
        </div>
      )}

      {loadingMore && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4 mt-10">
          {[1,2,3,4,5,6,7].map(k => (
            <div key={k} className="aspect-video rounded-lg bg-gray-700/50 animate-pulse" />
          ))}
        </div>
      )}
      {visibleChapters * 10 < chapters.flatMap(c => c.topics).length && <div ref={loadMoreRef} className="h-20 w-full" />}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar{display:none}
        .scrollbar-hide{-ms-overflow-style:none;scrollbar-width:none}
        @keyframes netflix-expand{
          from{opacity:0;transform:scale(0.9) translate(0,0)}
          to{opacity:1;transform:scale(1.15) translate(0,-50%)}
        }
        .animate-netflix-expand{animation:netflix-expand 0.35s cubic-bezier(0.33,1,0.68,1) forwards}
      `}</style>
    </div>
  );
};

export default RecordedLectures;
