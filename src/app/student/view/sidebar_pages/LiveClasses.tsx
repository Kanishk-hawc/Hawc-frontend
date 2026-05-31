import React, { useState, useEffect, useMemo } from "react";
import { useHistory } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext";
import api from "../../../auth/api";
import {
  FaPlay, FaCalendarAlt, FaClock, FaChalkboardTeacher,
  FaSearch, FaVideo, FaCircle, FaLock
} from "react-icons/fa";
import { FiRefreshCw } from "react-icons/fi";

interface LiveClassItem {
  id: number;
  short_name: string;
  long_name: string;
  description: string;
  status: string;
  lecture_type: string;
  start_date: string;
  end_date: string;
  duration_minutes: number;
  livekit_room_name: string;
  meeting_id: string;
  is_active: boolean;
  chapter_id: number;
  staff_user_id: number;
  token: string;
  board_name: string;
  class_name: string;
  subject_name: string;
  teacher_name: string;
  thumbnail_url: string | null;
  recording_url: string | null;
}

interface LiveClassesProps { isDarkMode: boolean; }

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  live: { label: "● LIVE NOW", cls: "bg-red-600 text-white animate-pulse" },
  LIVE: { label: "● LIVE NOW", cls: "bg-red-600 text-white animate-pulse" },
  scheduled: { label: "Upcoming", cls: "bg-blue-500/80 text-white" },
  SCHEDULED: { label: "Upcoming", cls: "bg-blue-500/80 text-white" },
  completed: { label: "Completed", cls: "bg-gray-500 text-white" },
  COMPLETED: { label: "Completed", cls: "bg-gray-500 text-white" },
};

const LiveClasses: React.FC<LiveClassesProps> = ({ isDarkMode }) => {
  const history = useHistory();
  const { isLoggedIn } = useAuth();
  const [classes, setClasses] = useState<LiveClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "upcoming" | "live" | "past">("all");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);

  const fetchClasses = async () => {
    try {
      const res = await api.get("/api/student/mylive-class");
      if (res.data.status) setClasses(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { if (isLoggedIn) fetchClasses(); else setLoading(false); }, [isLoggedIn]);

  const now = new Date();
  const isLive = (c: LiveClassItem) => {
    const s = new Date(c.start_date), e = new Date(c.end_date);
    return now >= new Date(s.getTime() - 60 * 60 * 1000) && now <= e;
  };
  const isPast = (c: LiveClassItem) => now > new Date(c.end_date);

  const subjects = useMemo(() => {
    const s = new Set(classes.map(c => c.subject_name).filter(Boolean));
    return Array.from(s);
  }, [classes]);

  const filtered = useMemo(() => classes.filter(c => {
    if (filter === "live" && !isLive(c)) return false;
    if (filter === "upcoming" && (isLive(c) || isPast(c))) return false;
    if (filter === "past" && !isPast(c)) return false;
    if (subjectFilter !== "all" && c.subject_name !== subjectFilter) return false;
    if (search && !c.short_name.toLowerCase().includes(search.toLowerCase()) &&
      !c.subject_name?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [classes, filter, subjectFilter, search]);

  const handleJoin = (c: LiveClassItem) => {
    history.push("/live-class", {
      classInfo: {
        id: c.id, subject: c.subject_name, topic: c.short_name,
        time: new Date(c.start_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        date: new Date(c.start_date).toLocaleDateString(),
        description: c.description, image: c.thumbnail_url || "",
        videoUrl: "", language: "English",
        meetingId: c.meeting_id, token: c.token,
      }
    });
  };

  const bg = isDarkMode ? "bg-transparent text-white" : "bg-white text-gray-900";
  const card = isDarkMode ? "bg-[#141414] border-gray-800" : "bg-white border-gray-200";

  if (!isLoggedIn) return (
    <div className={`min-h-screen flex flex-col items-center justify-center ${bg} gap-4`}>
      <FaLock size={48} className="text-gray-400" />
      <p className="text-xl font-semibold">Please login to view your live classes</p>
      <button onClick={() => history.push("/login")}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Login</button>
    </div>
  );

  if (loading) return (
    <div className={`min-h-screen ${bg} p-8`}>
      <div className="max-w-6xl mx-auto">
        <div className={`h-10 w-64 rounded-lg mb-8 animate-pulse ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className={`rounded-2xl overflow-hidden border ${card} animate-pulse`}>
              <div className={`h-40 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`} />
              <div className="p-4 space-y-3">
                <div className={`h-5 w-3/4 rounded ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`} />
                <div className={`h-4 w-1/2 rounded ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${bg} pb-20 md:pb-8 px-4 md:px-12 pt-8`}>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Live Classes</h1>
        <p className={`text-sm md:text-base opacity-60 mb-8`}>
          {classes.filter(isLive).length > 0
            ? `${classes.filter(isLive).length} class${classes.filter(isLive).length > 1 ? "es" : ""} happening now!`
            : "Your scheduled live sessions"}
        </p>
        
        <div className="relative max-w-md mb-8">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search classes or subjects..."
            className={`w-full border rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
              isDarkMode ? "bg-gray-800/50 border-gray-700 text-white" : "bg-gray-100 border-gray-200 text-gray-900"
            }`} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 mt-6">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center mb-6">
          <div className={`flex rounded-xl overflow-hidden border ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
            {(["all", "live", "upcoming", "past"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 text-sm font-medium transition-colors capitalize
                  ${filter === f
                    ? f === "live" ? "bg-red-600 text-white" : "bg-blue-600 text-white"
                    : isDarkMode ? "bg-transparent text-gray-300 hover:bg-gray-700" : "bg-transparent text-gray-600 hover:bg-gray-100"
                  }`}>{f === "live" ? "● Live Now" : f}</button>
            ))}
          </div>
          {subjects.length > 0 && (
            <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-gray-200" : "bg-white border-gray-200 text-gray-700"}`}>
              <option value="all">All Subjects</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          <button onClick={() => { setRefreshing(true); fetchClasses(); }}
            className={`ml-auto p-2 rounded-xl border transition-colors ${isDarkMode ? "border-gray-700 text-gray-300 hover:bg-gray-700" : "border-gray-200 text-gray-600 hover:bg-gray-100"}`}>
            <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <FaVideo size={48} className="text-gray-400 opacity-50" />
            <p className="text-lg font-semibold opacity-70">No classes found</p>
            <p className="text-sm opacity-50">Try changing the filter or check back later</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(c => {
              const live = isLive(c);
              const past = isPast(c);
              const badge = live ? STATUS_BADGE["live"] : past ? STATUS_BADGE["completed"] : STATUS_BADGE["scheduled"];
              const canJoin = live && !!c.token;
              return (
                <div key={c.id} className={`rounded-2xl border overflow-hidden transition-transform hover:-translate-y-1 hover:shadow-xl ${card}`}>
                  {/* Card header */}
                  <div className={`relative h-40 flex items-end p-4 ${isDarkMode ? "bg-gray-800" : "bg-gray-200"}`}>
                    {c.thumbnail_url
                      ? <img src={c.thumbnail_url} alt={c.short_name} className="absolute inset-0 w-full h-full object-cover" />
                      : null}
                    <span className={`relative z-10 px-2.5 py-1 rounded-full text-xs font-bold ${badge.cls}`}>{badge.label}</span>
                    {c.recording_url && (
                      <span className="relative z-10 ml-2 px-2 py-1 rounded-full text-xs font-bold bg-gray-900/80 text-white flex items-center gap-1">
                        <FaVideo size={9} /> Recorded
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-bold text-base line-clamp-2 leading-snug">{c.short_name}</h3>
                    </div>
                    <p className={`text-xs mb-3 ${isDarkMode ? "text-blue-400" : "text-blue-600"} font-medium`}>{c.subject_name}</p>

                    <div className={`space-y-1.5 text-xs mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt />
                        <span>{new Date(c.start_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaClock />
                        <span>{new Date(c.start_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ({c.duration_minutes}m)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaChalkboardTeacher />
                        <span>{c.teacher_name || `Teacher #${c.staff_user_id}`}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {canJoin && (
                        <button onClick={() => handleJoin(c)}
                          className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors">
                          <FaCircle size={8} className="animate-pulse" /> Join Live
                        </button>
                      )}
                      {!canJoin && !past && (
                        <button disabled className="flex-1 py-2 rounded-xl bg-blue-600/30 text-blue-300 text-sm font-semibold">
                          Starts Soon
                        </button>
                      )}
                      {c.recording_url && (
                        <button onClick={() => history.push({
                            pathname: `/course/${c.short_name.replace(/\s+/g, "-")}/video/${c.id}`,
                            state: { subjectName: c.subject_name, courseName: c.short_name, topicName: c.short_name, videoUrl: c.recording_url, thumbnail: c.thumbnail_url }
                          })}
                          className={`flex-1 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 border transition-colors
                            ${isDarkMode ? "border-gray-600 text-gray-200 hover:bg-gray-700" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
                          <FaPlay size={10} /> Watch Recording
                        </button>
                      )}
                      {past && !c.recording_url && (
                        <div className="flex-1 py-2 text-center text-xs text-gray-500">Session ended</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveClasses;
