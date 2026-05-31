import React, { useState, useEffect, useRef } from "react";
import { useHistory } from "react-router-dom";
import api from "../../auth/api";
import { useAuth } from "../../auth/AuthContext";
import { FaPlay, FaCalendarAlt, FaClock, FaVideo, FaUpload, FaCheckCircle, FaSpinner, FaPlus, FaEdit, FaVideoSlash, FaImage } from "react-icons/fa";
import { FiSearch } from "react-icons/fi";

interface LiveClass {
  id: number;
  short_name: string;
  long_name: string;
  description: string;
  start_date: string;
  end_date: string;
  duration_minutes: number;
  subject_name: string;
  thumbnail_url: string | null;
  recording_url: string | null;
  meeting_id: string;
}

interface Recording {
  id: number;
  title: string;
  description: string;
  status: string;
  file_path: string;
  stream_url: string;
  hls_url: string;
  thumbnail_url: string;
  duration: number;
  created_at: string;
  tags: string;
  live_class_name?: string;
}

interface SubjectOption { subject_id: string; subject_name: string; course_name: string; board_exam: string; }
interface ChapterOption { chapter_id: number; chapter_name: string; }
interface TopicOption   { topic_id: number; topic_name: string; }

interface TopicNode {
  id: number;
  short_name: string;
  description: string | null;
  thumbnail: string | null;
  short_video: string | null;
  mode: string;
  active: boolean;
  video: string | null;
}

interface ChapterNode {
  id: number;
  short_name: string;
  description: string | null;
  thumbnail: string | null;
  short_video: string | null;
  topics: TopicNode[];
}

interface UnitNode {
  id: string | number;
  short_name: string;
  subject_id: number;
  subject_name: string;
  chapters: ChapterNode[];
}

interface FlattenedTopic extends TopicNode {
  chapter_name: string;
  unit_name: string;
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=500&auto=format&fit=crop";

interface ExploreCoursesProps { activeTab?: "live" | "live_recordings" | "recorded" | "manage"; }

const ExploreCourses: React.FC<ExploreCoursesProps> = ({ activeTab: initialTab = "live" }) => {
  const [activeTab, setActiveTab] = useState<"live" | "live_recordings" | "recorded" | "manage">(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hierarchy state
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [topics, setTopics] = useState<TopicOption[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedSubjectName, setSelectedSubjectName] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState<number | "">("");
  const [selectedTopicId, setSelectedTopicId] = useState<number | "new" | "">("");
  const [newTopicName, setNewTopicName] = useState("");
  const [uploadMeetingId, setUploadMeetingId] = useState<string | null>(null);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [isPrefilled, setIsPrefilled] = useState(false);

  // Manage Videos tab state
  const [managedUnits, setManagedUnits] = useState<UnitNode[]>([]);
  const [manageSearch, setManageSearch] = useState("");
  const [editingTopic, setEditingTopic] = useState<FlattenedTopic | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPublished, setEditPublished] = useState(false);
  const [editThumbnail, setEditThumbnail] = useState<File | null>(null);
  const [editThumbnailPreview, setEditThumbnailPreview] = useState<string | null>(null);
  const [editShortVideo, setEditShortVideo] = useState<File | null>(null);
  const [manageSubTab, setManageSubTab] = useState<'with' | 'without'>('with');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Edit Recording State
  const [editingRecording, setEditingRecording] = useState<Recording | null>(null);
  const [recEditTitle, setRecEditTitle] = useState("");
  const [recEditDesc, setRecEditDesc] = useState("");
  const [recSaving, setRecSaving] = useState(false);
  const [recSaveSuccess, setRecSaveSuccess] = useState(false);

  const { user } = useAuth();
  const history = useHistory();

  useEffect(() => { setActiveTab(initialTab); }, [initialTab]);
  useEffect(() => { fetchData(); }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "live") {
        const url = user?.role?.toLowerCase() === "jr_lecturer" ? "/api/staff/mydoubtclasses" : "/api/staff/myclasses";
        const res = await api.get(url);
        if (res.data.status || res.data.success) setLiveClasses(res.data.data?.liveClasses || res.data.data || []);
      } else if (activeTab === "live_recordings") {
        const res = await api.get("/api/videos/?video_type=LIVE_RECORDING");
        if (res.data.status) setRecordings(res.data.data || []);
      } else if (activeTab === "manage") {
        await fetchManageVideos();
      } else {
        const res = await api.get("/api/videos/my-recordings");
        if (res.data.status) setRecordings(res.data.data || []);
      }
    } catch (e) { console.error("Error fetching data", e); }
    finally { setLoading(false); }
  };

  const fetchManageVideos = async (search?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await api.get(`/api/videos/staff/by-subject?${params.toString()}`);
      if (res.data.status) setManagedUnits(res.data.units || []);
    } catch (e) { console.error("Error fetching managed videos", e); }
    finally { setLoading(false); }
  };

  const openEditModal = (t: FlattenedTopic) => {
    setEditingTopic(t);
    setEditTitle(t.short_name || "");
    setEditDesc(t.description || "");
    setEditPublished(t.active);
    setEditThumbnail(null);
    setEditThumbnailPreview(t.thumbnail);
    setEditShortVideo(null);
    setSaveSuccess(false);
  };

  const handlePatchTopic = async () => {
    if (!editingTopic) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("title", editTitle);
      formData.append("description", editDesc);
      formData.append("is_published", String(editPublished));
      if (editThumbnail) {
        formData.append("thumbnail", editThumbnail);
      }
      if (editShortVideo) {
        formData.append("short_video", editShortVideo);
      }

      await api.patch(`/api/videos/topic_${editingTopic.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setSaveSuccess(true);
      fetchManageVideos(manageSearch);
      setTimeout(() => { setEditingTopic(null); setSaveSuccess(false); }, 1500);
    } catch (e) {
      console.error("Patch failed", e);
      alert("Failed to save changes.");
    } finally { setSaving(false); }
  };

  const openEditRecordingModal = (r: Recording) => {
    setEditingRecording(r);
    setRecEditTitle(r.title || "");
    setRecEditDesc(r.description || "");
    setRecSaveSuccess(false);
  };

  const handlePatchRecording = async () => {
    if (!editingRecording) return;
    setRecSaving(true);
    try {
      const formData = new FormData();
      formData.append("title", recEditTitle);
      formData.append("description", recEditDesc);
      
      await api.patch(`/api/videos/${editingRecording.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setRecSaveSuccess(true);
      fetchData(); // Reload recordings list
      setTimeout(() => { setEditingRecording(null); setRecSaveSuccess(false); }, 1500);
    } catch (e) {
      console.error("Patch failed", e);
      alert("Failed to save changes.");
    } finally { setRecSaving(false); }
  };


  const openUploadModal = (prefillMeetingId?: string, prefillSubjectId?: string | number, prefillChapterId?: number, prefillTopicId?: number) => {
    // Reset
    setUploadFile(null); setUploadSuccess(false);
    setSelectedSubjectId(""); setSelectedSubjectName("");
    setSelectedChapterId(""); setSelectedTopicId(""); setNewTopicName("");
    setChapters([]); setTopics([]);
    setUploadMeetingId(prefillMeetingId || null);
    setIsPrefilled(!!(prefillSubjectId && prefillChapterId && prefillTopicId));
    setShowUploadModal(true);

    // Load subjects and optionally pre-fill
    api.get("/api/staff/subjects").then(async r => { 
      if (r.data.status) {
        const subjs = r.data.data || [];
        setSubjects(subjs);
        
        if (prefillSubjectId) {
          const sId = String(prefillSubjectId);
          setSelectedSubjectId(sId);
          const subj = subjs.find((s: any) => String(s.subject_id) === sId);
          setSelectedSubjectName(subj?.subject_name || "");
          
          if (prefillChapterId) {
            setLoadingChapters(true);
            try {
              const cr = await api.get(`/api/staff/chapters?subject_id=${sId}`);
              if (cr.data.status) {
                const chaps = cr.data.data || [];
                setChapters(chaps);
                setSelectedChapterId(prefillChapterId);
                
                if (prefillTopicId) {
                  setLoadingTopics(true);
                  try {
                    const tr = await api.get(`/api/staff/topics?chapter_id=${prefillChapterId}`);
                    if (tr.data.status) {
                      setTopics(tr.data.data || []);
                      setSelectedTopicId(prefillTopicId);
                    }
                  } finally { setLoadingTopics(false); }
                }
              }
            } finally { setLoadingChapters(false); }
          }
        }
      }
    });
  };

  const handleSubjectChange = async (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    const subj = subjects.find(s => s.subject_id === subjectId);
    setSelectedSubjectName(subj?.subject_name || "");
    setSelectedChapterId(""); setSelectedTopicId(""); setChapters([]); setTopics([]);
    if (!subjectId) return;
    setLoadingChapters(true);
    try {
      const r = await api.get(`/api/staff/chapters?subject_id=${subjectId}`);
      if (r.data.status) setChapters(r.data.data || []);
    } finally { setLoadingChapters(false); }
  };

  const handleChapterChange = async (chapterId: number | "") => {
    setSelectedChapterId(chapterId); setSelectedTopicId(""); setTopics([]);
    if (!chapterId) return;
    setLoadingTopics(true);
    try {
      const r = await api.get(`/api/staff/topics?chapter_id=${chapterId}`);
      if (r.data.status) setTopics(r.data.data || []);
    } finally { setLoadingTopics(false); }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !selectedSubjectId || !selectedChapterId) return;

    setUploading(true);
    try {
      let finalTopicId: number | null = null;
      let finalTopicName = newTopicName;

      if (selectedTopicId === "new") {
        // Create topic first
        const r = await api.post("/api/staff/topics", { chapter_id: selectedChapterId, topic_name: newTopicName });
        if (r.data.status) finalTopicId = r.data.data.topic_id;
      } else if (selectedTopicId) {
        finalTopicId = selectedTopicId as number;
        finalTopicName = topics.find(t => t.topic_id === selectedTopicId)?.topic_name || "";
      }

      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("topic_name", finalTopicName || `Chapter ${selectedChapterId} Recording`);
      formData.append("subject_name", selectedSubjectName);
      if (uploadMeetingId) formData.append("meeting_id", uploadMeetingId);
      if (finalTopicId) formData.append("topic_id", String(finalTopicId));

      await api.post("/api/videos/upload-recording", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setUploadSuccess(true);
      setTimeout(() => { setShowUploadModal(false); setUploadSuccess(false); fetchData(); }, 2500);
    } catch (err) {
      console.error("Upload failed", err);
      alert("Upload failed. Please try again.");
    } finally { setUploading(false); }
  };

  const filteredLive = liveClasses.filter(c =>
    c.short_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.subject_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredRecordings = recordings.filter(r =>
    r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.tags?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Flatten and filter managed topics
  const allTopics: FlattenedTopic[] = [];
  managedUnits.forEach(u => {
    u.chapters.forEach(c => {
      c.topics.forEach(t => {
        if (t.short_name?.toLowerCase().includes(manageSearch.toLowerCase()) || 
            u.short_name?.toLowerCase().includes(manageSearch.toLowerCase()) ||
            c.short_name?.toLowerCase().includes(manageSearch.toLowerCase())) {
          allTopics.push({
            ...t,
            chapter_name: c.short_name,
            unit_name: u.short_name
          });
        }
      });
    });
  });

  const topicsWithVideo = allTopics.filter(t => t.active);
  const topicsWithoutVideo = allTopics.filter(t => !t.active);

  const selectCls = "w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-800 disabled:bg-gray-100 disabled:text-gray-400";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 pb-14 md:pb-0">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 text-white px-4 md:px-8 py-12 md:py-16 rounded-b-3xl shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-3">
                {activeTab === "live" ? "My Live Classes" : activeTab === "live_recordings" ? "Live Recordings" : activeTab === "manage" ? "Manage Videos" : "Uploaded Recordings"}
              </h1>
              <p className="mb-6 max-w-lg text-sm md:text-base text-gray-300">
                {activeTab === "live" ? "Manage your scheduled live sessions." : activeTab === "live_recordings" ? "View recordings of your past live sessions." : activeTab === "manage" ? "Edit and organize your video content." : "Manage and upload your pre-recorded class videos."}
              </p>
              <div className="flex items-center bg-white/10 backdrop-blur-md rounded-xl max-w-xl p-1.5 border border-white/20 shadow-inner">
                <input type="text" placeholder="Search classes or recordings..."
                  className="flex-1 px-4 py-2 bg-transparent outline-none text-white placeholder-gray-400 text-sm"
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
            </div>
            {activeTab === "recorded" && (
              <button onClick={() => openUploadModal()}
                className="hidden md:flex bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium items-center gap-2 transition-all shadow-lg shadow-blue-900/50 hover:-translate-y-0.5">
                <FaUpload /> Upload Recording
              </button>
            )}
          </div>
        </div>
      </div>

      {activeTab === "recorded" && (
        <div className="md:hidden px-4 mt-6">
          <button onClick={() => openUploadModal()}
            className="w-full bg-blue-600 text-white px-4 py-3 rounded-xl font-medium flex justify-center items-center gap-2 shadow-md">
            <FaUpload /> Upload Recording
          </button>
        </div>
      )}

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="bg-white rounded-2xl h-80 animate-pulse border border-gray-100 shadow-sm">
                <div className="h-40 bg-gray-200 rounded-t-2xl"></div>
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mt-4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {activeTab === "live" && (
              filteredLive.length === 0 ? (
                <div className="text-center py-20">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 text-blue-500 mb-4"><FaVideo size={24} /></div>
                  <h3 className="text-lg font-medium text-gray-900">No live classes found</h3>
                  <p className="text-gray-500 mt-1">You don't have any scheduled live classes at the moment.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLive.map(c => (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                      <div className="h-40 relative bg-gradient-to-br from-indigo-500 to-purple-600">
                        {c.thumbnail_url && <img src={c.thumbnail_url} className="w-full h-full object-cover mix-blend-overlay opacity-60" />}
                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-lg text-white text-xs font-bold border border-white/20">
                          {c.subject_name || "General"}
                        </div>
                        {new Date(c.start_date) > new Date() && (
                          <div className="absolute top-3 right-3 px-2.5 py-1 bg-blue-500 text-white text-xs font-bold rounded-full">Upcoming</div>
                        )}
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="font-bold text-gray-900 text-lg leading-snug mb-2 line-clamp-2">{c.short_name || c.long_name}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{c.description}</p>
                        <div className="mt-auto space-y-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                          <div className="flex items-center gap-2">
                            <FaCalendarAlt className="text-blue-500" />
                            <span>{new Date(c.start_date).toLocaleDateString("en-IN", { weekday:'short', day:'numeric', month:'short' })}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FaClock className="text-blue-500" />
                              <span>{new Date(c.start_date).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })} ({c.duration_minutes}m)</span>
                            </div>
                            <button
                               onClick={e => { 
                                 e.stopPropagation(); 
                                 // For live classes, we usually only have subject_name, so we try to find subject_id
                                 const subj = subjects.find(s => s.subject_name === c.subject_name);
                                 openUploadModal(c.meeting_id, subj?.subject_id); 
                               }}
                               className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1">
                              <FaUpload /> Upload
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {(activeTab === "recorded" || activeTab === "live_recordings") && (
              filteredRecordings.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-3xl">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 text-gray-400 mb-4"><FaPlay size={24} /></div>
                  <h3 className="text-lg font-medium text-gray-900">No recordings found</h3>
                  <p className="text-gray-500 mt-1 mb-6">
                    {activeTab === "recorded" ? "Upload your first class recording to share with students." : "No automatically recorded live sessions found."}
                  </p>
                  {activeTab === "recorded" && (
                    <button onClick={() => openUploadModal()} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium inline-flex items-center gap-2">
                      <FaUpload /> Upload Video
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRecordings.map(r => (
                    <div key={r.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col group cursor-pointer"
                         onClick={() => { if (r.status === 'READY') history.push({ pathname: '/play', state: { videoUrl: r.hls_url || r.stream_url || r.file_path, title: r.title } }); }}>
                      <div className="h-44 relative bg-gray-900 overflow-hidden">
                        <img src={r.thumbnail_url || FALLBACK_IMAGE} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        {r.status === 'PROCESSING' && (
                          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center">
                            <div className="w-8 h-8 border-2 border-white/20 border-t-blue-500 rounded-full animate-spin mb-2"></div>
                            <span className="text-white text-xs font-bold tracking-wider">PROCESSING</span>
                          </div>
                        )}
                        {r.status === 'READY' && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 text-white pl-1"><FaPlay size={20} /></div>
                          </div>
                        )}
                        <div className="absolute bottom-3 left-3 text-white text-xs font-bold px-2 py-0.5 bg-black/50 rounded backdrop-blur-md">
                          {Math.floor(r.duration / 60)}:{(r.duration % 60).toString().padStart(2,'0')}
                        </div>
                      </div>
                      <div className="p-4 flex-1">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 text-base leading-tight line-clamp-2">{r.title}</h3>
                          <button onClick={(e) => { e.stopPropagation(); openEditRecordingModal(r); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0">
                            <FaEdit size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-1">{r.description || "Video Recording"}</p>
                        {r.live_class_name && (
                          <p className="text-xs text-blue-600 font-medium mb-3 line-clamp-1">Class: {r.live_class_name}</p>
                        )}
                        <div className="flex justify-between items-center text-xs font-medium text-gray-400 mt-auto pt-2 border-t border-gray-50">
                          <span>{new Date(r.created_at).toLocaleDateString()}</span>
                          <span className={`px-2 py-0.5 rounded-full ${r.status === 'READY' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>{r.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === "manage" && (
              <div className="space-y-6">
                {/* Search and Sub-tabs */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="relative w-full md:w-1/2">
                      <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="Search topics, chapters, or units..."
                        className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                        value={manageSearch} onChange={e => setManageSearch(e.target.value)} />
                    </div>

                    <div className="flex bg-gray-100 p-1 rounded-xl w-full md:w-auto">
                      <button 
                        onClick={() => setManageSubTab('with')}
                        className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${manageSubTab === 'with' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        <FaVideo size={14} /> With Video ({topicsWithVideo.length})
                      </button>
                      <button 
                        onClick={() => setManageSubTab('without')}
                        className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${manageSubTab === 'without' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        <FaVideoSlash size={14} /> Without Video ({topicsWithoutVideo.length})
                      </button>
                    </div>
                  </div>
                </div>

                {allTopics.length === 0 ? (
                  <div className="text-center py-20 border-2 border-dashed border-gray-200 rounded-3xl">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-50 text-gray-400 mb-4"><FaVideo size={24} /></div>
                    <h3 className="text-lg font-medium text-gray-900">No topics found</h3>
                    <p className="text-gray-500 mt-1">There are no topics matching your search or your subject has no topics.</p>
                  </div>
                ) : (
                  <>
                    {/* Without Video Section */}
                    {manageSubTab === 'without' && (
                      <div>
                        {topicsWithoutVideo.length === 0 ? (
                          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-3"><FaCheckCircle size={24} /></div>
                            <h4 className="font-bold text-gray-900">Great job!</h4>
                            <p className="text-sm text-gray-500">All filtered topics in this category have videos.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {topicsWithoutVideo.map(t => (
                              <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all flex flex-col h-full">
                                <div className="mb-3">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-500 bg-orange-50 px-2 py-1 rounded-md">Missing Video</span>
                                </div>
                                <h3 className="font-bold text-gray-900 text-base leading-tight mb-2">{t.short_name}</h3>
                                <p className="text-xs text-gray-500 flex-1 line-clamp-3 mb-4">{t.description || "No description provided."}</p>
                                
                                <div className="text-xs text-gray-400 mb-4 space-y-1 bg-gray-50 p-2 rounded-lg">
                                  <div><span className="font-medium text-gray-500">Unit:</span> {t.unit_name}</div>
                                  <div><span className="font-medium text-gray-500">Chapter:</span> {t.chapter_name}</div>
                                </div>

                                <div className="mt-auto space-y-2">
                                  <button 
                                    onClick={() => {
                                      // Find the unit in managedUnits to get the numeric/string subject_id if possible
                                      const unit = managedUnits.find(u => u.short_name === t.unit_name);
                                      const chapter = unit?.chapters.find(c => c.short_name === t.chapter_name);
                                      openUploadModal(undefined, unit?.subject_id, chapter?.id, t.id);
                                    }}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
                                  >
                                    <FaUpload size={12} /> Add Video
                                  </button>
                                  <button 
                                    onClick={() => openEditModal(t)}
                                    className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 text-sm border border-gray-200"
                                  >
                                    <FaEdit size={12} /> Edit Details
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* With Video Section */}
                    {manageSubTab === 'with' && (
                      <div>
                        {topicsWithVideo.length === 0 ? (
                          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-3"><FaVideoSlash size={24} /></div>
                            <h4 className="font-bold text-gray-900">No active videos</h4>
                            <p className="text-sm text-gray-500">None of your topics have active videos yet.</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {topicsWithVideo.map(t => (
                              <div key={t.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col group h-full">
                                <div className="h-40 relative bg-gray-900 flex-shrink-0 cursor-pointer"
                                  onClick={() => history.push({ pathname: '/play', state: { videoUrl: t.video || t.short_video, title: t.short_name } })}>
                                  <img src={t.thumbnail || FALLBACK_IMAGE} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 text-white pl-1"><FaPlay size={20} /></div>
                                  </div>
                                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-green-500/90 backdrop-blur text-white text-[10px] font-bold rounded">
                                    ACTIVE
                                  </div>
                                  <div className="absolute bottom-2 left-2 text-white text-[10px] font-bold bg-black/50 px-2 py-0.5 rounded backdrop-blur-md">
                                    {t.mode?.toUpperCase() || 'VIDEO'}
                                  </div>
                                </div>
                                
                                <div className="p-4 flex flex-col flex-1">
                                  <div className="flex justify-between items-start gap-2 mb-2">
                                    <h3 className="font-bold text-gray-900 leading-tight line-clamp-2 text-sm">{t.short_name}</h3>
                                    <button onClick={() => openEditModal(t)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0">
                                      <FaEdit size={14} />
                                    </button>
                                  </div>
                                  
                                  <p className="text-xs text-gray-500 flex-1 line-clamp-2 mb-3">{t.description || "No description"}</p>
                                  
                                  <div className="mt-auto text-[10px] text-gray-400 space-y-1 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                    <div className="truncate"><span className="font-semibold text-gray-500">U:</span> {t.unit_name}</div>
                                    <div className="truncate"><span className="font-semibold text-gray-500">C:</span> {t.chapter_name}</div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

          </>
        )}
      </div>

      {/* â”€â”€ Upload Modal with Cascading Dropdowns â”€â”€ */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !uploading && setShowUploadModal(false)}></div>
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative z-10 animate-fade-in max-h-[90vh] overflow-y-auto">
            {uploadSuccess ? (
              <div className="p-10 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4"><FaCheckCircle size={32} /></div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Upload Started!</h3>
                <p className="text-gray-500">Your video is processing. It will appear in your recordings list shortly.</p>
              </div>
            ) : (
              <>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Upload Recording</h3>
                    {uploadMeetingId && <p className="text-xs text-blue-500 mt-0.5">Linked to live session: {uploadMeetingId.slice(0,12)}...</p>}
                  </div>
                  <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">âœ•</button>
                </div>

                <form onSubmit={handleUploadSubmit} className="p-6 space-y-5">
                  {/* File upload */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Video File *</label>
                    <div onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${uploadFile ? 'border-blue-500 bg-blue-50/50' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}`}>
                      <input type="file" accept="video/mp4,video/x-m4v,video/*" className="hidden" ref={fileInputRef}
                        onChange={e => setUploadFile(e.target.files?.[0] || null)} />
                      {uploadFile ? (
                        <div className="text-blue-600 font-medium flex flex-col items-center gap-2">
                          <FaVideo size={24} /><span>{uploadFile.name}</span>
                          <span className="text-xs text-blue-400">{(uploadFile.size / (1024*1024)).toFixed(2)} MB</span>
                        </div>
                      ) : (
                        <div className="text-gray-500 flex flex-col items-center gap-2">
                          <FaUpload size={24} className="text-gray-400" />
                          <span className="font-medium">Click to select video file</span>
                          <span className="text-xs text-gray-400">MP4, WebM up to 500MB</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isPrefilled && (
                    <>
                      {/* Subject dropdown */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject *</label>
                        <select value={selectedSubjectId} onChange={e => handleSubjectChange(e.target.value)} className={selectCls} required>
                          <option value="">— Select Subject —</option>
                          {subjects.map(s => (
                            <option key={s.subject_id} value={s.subject_id}>
                              {s.subject_name} ({s.course_name}{s.board_exam ? ` · ${s.board_exam}` : ""})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Chapter dropdown */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Chapter *</label>
                        <select
                          value={selectedChapterId}
                          onChange={e => handleChapterChange(e.target.value ? Number(e.target.value) : "")}
                          className={selectCls}
                          disabled={!selectedSubjectId || loadingChapters}
                          required>
                          <option value="">{loadingChapters ? "Loading chapters…" : "— Select Chapter —"}</option>
                          {chapters.map(c => <option key={c.chapter_id} value={c.chapter_id}>{c.chapter_name}</option>)}
                        </select>
                      </div>

                      {/* Topic dropdown */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Topic</label>
                        <select
                          value={selectedTopicId}
                          onChange={e => setSelectedTopicId(e.target.value === "new" ? "new" : e.target.value ? Number(e.target.value) : "")}
                          className={selectCls}
                          disabled={!selectedChapterId || loadingTopics}>
                          <option value="">{loadingTopics ? "Loading topics…" : "— Select existing topic (optional) —"}</option>
                          {topics.map(t => <option key={t.topic_id} value={t.topic_id}>{t.topic_name}</option>)}
                          <option value="new">✜ Create new topic…</option>
                        </select>
                      </div>

                      {/* New topic name input */}
                      {selectedTopicId === "new" && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Topic Name *</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              required
                              placeholder="e.g. Advanced Integration Techniques"
                              value={newTopicName}
                              onChange={e => setNewTopicName(e.target.value)}
                              className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                            <div className="flex items-center justify-center w-10 h-10 mt-0.5 rounded-xl bg-blue-50 text-blue-500">
                              <FaPlus />
                            </div>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">This topic will be created and linked to the uploaded video.</p>
                        </div>
                      )}
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={!uploadFile || (!isPrefilled && (!selectedSubjectId || !selectedChapterId)) || uploading || (selectedTopicId === "new" && !newTopicName)}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
                    {uploading ? <><FaSpinner className="animate-spin" /> Uploadingâ€¦</> : "Upload Recording"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Edit Video Modal ── */}
      {editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !saving && setEditingTopic(null)}></div>
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative z-10 animate-fade-in max-h-[90vh] overflow-y-auto">
            {saveSuccess ? (
               <div className="p-10 text-center flex flex-col items-center">
                 <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4"><FaCheckCircle size={32} /></div>
                 <h3 className="text-2xl font-bold text-gray-900 mb-2">Saved!</h3>
                 <p className="text-gray-500">Video details updated successfully.</p>
               </div>
            ) : (
              <>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h3 className="text-xl font-bold text-gray-900">Edit Topic Video</h3>
                  <button onClick={() => setEditingTopic(null)} className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">✕</button>
                </div>
                
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                    <input type="text" value={editTitle} onChange={e => setEditTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                    <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={3}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Thumbnail</label>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-16 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0">
                        {editThumbnailPreview ? (
                          <img src={editThumbnailPreview} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400"><FaImage /></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          id="edit-thumb-input"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setEditThumbnail(file);
                              setEditThumbnailPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                        <label htmlFor="edit-thumb-input" className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                          <FaUpload size={10} /> {editThumbnail ? "Change Image" : "Upload Thumbnail"}
                        </label>
                        <p className="text-[10px] text-gray-400 mt-1">Recommended: 1280x720px (JPG/PNG)</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Short Video (Preview)</label>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 flex-shrink-0 text-blue-500">
                        {editShortVideo ? <FaVideo size={20} /> : (editingTopic?.short_video ? <FaPlay size={16} /> : <FaVideoSlash size={20} className="text-gray-300" />)}
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="video/*"
                          id="edit-short-video-input"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) setEditShortVideo(file);
                          }}
                        />
                        <label htmlFor="edit-short-video-input" className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                          <FaUpload size={10} /> {editShortVideo ? "Change Video" : "Upload Short Video"}
                        </label>
                        {editingTopic?.short_video && !editShortVideo && <p className="text-[10px] text-green-600 mt-1">Existing video active</p>}
                        {editShortVideo && <p className="text-[10px] text-blue-600 mt-1">{editShortVideo.name}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button type="button" onClick={() => setEditPublished(!editPublished)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${editPublished ? 'bg-blue-600' : 'bg-gray-300'}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${editPublished ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="text-sm font-medium text-gray-700">Active (Visible to students)</span>
                  </div>

                  <button onClick={handlePatchTopic} disabled={saving || !editTitle}
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 transition-colors">
                    {saving ? <><FaSpinner className="animate-spin" /> Saving...</> : "Save Changes"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}



      {/* ── Edit Recording Modal ── */}
      {editingRecording && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !recSaving && setEditingRecording(null)}></div>
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative z-10 animate-fade-in max-h-[90vh] overflow-y-auto">
            {recSaveSuccess ? (
               <div className="p-10 text-center flex flex-col items-center">
                 <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-4"><FaCheckCircle size={32} /></div>
                 <h3 className="text-2xl font-bold text-gray-900 mb-2">Saved!</h3>
                 <p className="text-gray-500">Recording details updated successfully.</p>
               </div>
            ) : (
              <>
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h3 className="text-xl font-bold text-gray-900">Edit Recording Details</h3>
                  <button onClick={() => setEditingRecording(null)} className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">✕</button>
                </div>
                
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                    <input type="text" value={recEditTitle} onChange={e => setRecEditTitle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                    <textarea value={recEditDesc} onChange={e => setRecEditDesc(e.target.value)} rows={3}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none" />
                  </div>

                  <button onClick={handlePatchRecording} disabled={recSaving || !recEditTitle}
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 transition-colors">
                    {recSaving ? <><FaSpinner className="animate-spin" /> Saving...</> : "Save Changes"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ExploreCourses;
