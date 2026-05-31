"use client";

import React, { useEffect, useState, useRef } from "react";
import api from "../../auth/api";
import { X, FileText, HelpCircle, List, Pause } from "lucide-react";
import { useHistory, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

// LiveKit imports
import { LiveKitRoom } from "@livekit/components-react";
import "@livekit/components-styles";
import { GoogleMeetLayout } from "../../meetingLayout/MeetLayout";

interface ClassInfo {
  id: number;
  subject: string;
  topic: string;
  time: string;
  date: string;
  description: string;
  image: string;
  videoUrl: string;
  language: string;
  meetingId: string;
  token?: string;
}

interface LocationState {
  classInfo: ClassInfo;
}

interface SubTopic {
  id: number;
  short_name: string;
  long_name: string;
  description: string;
  status: string;
  start_date: string;
  end_date: string;
  meeting_id: string;
  token: string;
}

interface PracticeTest {
  id: number;
  title: string;
  duration_minutes: number;
  total_marks: number;
  question_count: number;
  my_best_attempt?: any;
  is_external?: boolean;
}

const UnifiedMeetingPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [practiceTests, setPracticeTests] = useState<PracticeTest[]>([]);
  const [lkToken, setLkToken] = useState<string>("");
  const [isDoubtSectionOpen, setIsDoubtSectionOpen] = useState(false);
  const [isPracticeSectionOpen, setIsPracticeSectionOpen] = useState(false);

  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL || "";

  const socketRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isConnectingRef = useRef<boolean>(false);
  
  const history = useHistory();
  const location = useLocation();
  const locationState = location.state as LocationState;
  const classInfo = locationState?.classInfo;

  const connectWebSocket = React.useCallback(() => {
    if (!meetingId || isConnectingRef.current) return;

    isConnectingRef.current = true;

    try {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }

      const LIVEKIT_SERVICE_WS = import.meta.env.VITE_LIVEKIT_SERVICE_URL.replace('http', 'ws');
      const socket = new WebSocket(LIVEKIT_SERVICE_WS);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("WebSocket connected successfully");
        isConnectingRef.current = false;
        socket.send(
          JSON.stringify({
            type: "join_notification",
            meetingId: meetingId,
            userRole: "participant",
          })
        );
        pingIntervalRef.current = window.setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "PING" }));
          }
        }, 30000);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "PONG") return;

          if (((data.type === "PAUSE_TOGGLE" || data.type === "PAUSE_STATE") && data.meetingId === meetingId)) {
            setIsPaused(data.isPaused);
            setShowSidebar(data.isPaused);
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      };

      socket.onclose = (event) => {
        console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
        isConnectingRef.current = false;
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }
        if (event.code !== 1000) {
          reconnectTimeoutRef.current = window.setTimeout(() => {
            connectWebSocket();
          }, 3000);
        }
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        isConnectingRef.current = false;
      };

    } catch (error) {
      console.error("Error creating WebSocket connection:", error);
      isConnectingRef.current = false;
      reconnectTimeoutRef.current = window.setTimeout(() => {
        connectWebSocket();
      }, 5000);
    }
  }, [meetingId]);

  const disconnectWebSocket = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.close(1000, "Component unmounting");
      socketRef.current = null;
    }
    isConnectingRef.current = false;
  };

  useEffect(() => {
    if (!classInfo) {
      history.push("/");
      return;
    }

    const fetchMeetingDetails = async () => {
      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";
        if (userData) {
          const parsed = JSON.parse(userData);
          bearerToken = parsed.token || "";
        }

        if (!bearerToken) {
          setLoading(false);
          return;
        }

        console.log("📡 Fetching class details for class ID:", classInfo.id);
        const response = await api.get(
          `/api/student/myclassdetails?live_class_id=${classInfo.id}`
        );

        console.log("✅ API response:", response.data);

        if (response.data.status) {
          const data = response.data.data;
          setMeetingId(data.meeting_id || classInfo.meetingId);
          setSubTopics(data.doubt_classes || []);
          setPracticeTests(data.practice_tests || []);
        } else {
          setMeetingId(classInfo.meetingId);
        }

        // Always fetch a FRESH token — stale tokens cause SIGNAL_SOURCE_CLOSE
        console.log("🔑 Requesting fresh LiveKit token for class", classInfo.id);
        const LIVEKIT_SERVICE_API = `${import.meta.env.VITE_LIVEKIT_SERVICE_URL}/api/livekit`;
        const tokenRes = await api.get(`${LIVEKIT_SERVICE_API}/token`, {
          params: { live_class_id: classInfo.id }
        });
        const freshToken = tokenRes.data?.token;
        if (freshToken) {
          console.log("✅ Fresh LiveKit token received");
          setLkToken(freshToken);
        } else {
          console.warn("⚠️ No fresh token, falling back to class token");
          setLkToken(classInfo.token || "");
        }
      } catch (error) {
        console.error("❌ Error fetching meeting details:", error);
        setMeetingId(classInfo.meetingId);
        setLkToken(classInfo.token || "");
      } finally {
        setLoading(false);
      }
    };

    fetchMeetingDetails();
  }, [classInfo, history]);

  useEffect(() => {
    if (meetingId) {
      connectWebSocket();
    }
    return () => {
      disconnectWebSocket();
    };
  }, [meetingId, connectWebSocket]);

  const handleSubTopicClick = (sub: SubTopic) => {
    history.push('/doubt-class', {
      classInfo: {
        id: sub.id,
        subject: classInfo.subject,
        topic: sub.short_name,
        time: sub.start_date,
        date: sub.start_date,
        description: sub.description,
        image: classInfo.image,
        videoUrl: classInfo.videoUrl,
        language: classInfo.language,
        meetingId: sub.meeting_id,
        token: sub.token
      }
    });
    // Force reload to update the component with new state
    window.location.reload(); 
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse uppercase">
            Loading Live Class
          </div>
        </div>
      </div>
    );
  }

  if (!lkToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        <div className="text-center p-8 bg-gray-800 rounded-2xl shadow-2xl border border-gray-700">
          <h2 className="text-2xl font-bold mb-4 text-red-500">Connection Failed</h2>
          <p className="text-gray-400 mb-6">Unable to retrieve your meeting access token.</p>
          <button 
            onClick={() => history.goBack()}
            className="px-8 py-3 bg-red-600 rounded-xl hover:bg-red-700 transition-all font-semibold"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex bg-transparent relative overflow-hidden">
      <div className={`h-full transition-all duration-500 ease-in-out ${showSidebar ? "w-[calc(100%-384px)]" : "w-full"}`}>
        <div data-lk-theme="default" className="h-full">
          <LiveKitRoom
            video={true}
            audio={true}
            token={lkToken}
            serverUrl={LIVEKIT_SERVER_URL}
            onDisconnected={() => history.goBack()}
            connectOptions={{
              rtcConfig: {
                iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
              },
            }}
            options={{
              adaptiveStream: true,
              dynacast: true,
              publishDefaults: { simulcast: true },
            }}
          >
            <GoogleMeetLayout role="student" />
            {isPaused && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center">
                <div className="text-center bg-[#1c1c1c] p-10 rounded-3xl border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
                  <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Pause className="text-red-500" size={40} />
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2">Class Paused</h2>
                  <p className="text-gray-400 max-w-xs mx-auto mb-8">The instructor has temporarily paused the session. Please wait or explore the resources on the right.</p>

                </div>
              </div>
            )}
          </LiveKitRoom>
        </div>
      </div>

      {showSidebar && (
        <div className="w-96 bg-[#141414] text-white p-6 shadow-2xl flex flex-col h-full z-50 border-l border-white/10 animate-slide-in-right">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-red-500">Class Paused</h2>
              <p className="mt-2 text-sm text-gray-400">The instructor has temporarily paused the session. You can explore these resources:</p>
            </div>
            <button
              onClick={() => setShowSidebar(false)}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <button
                className={`flex items-center justify-between p-4 rounded-xl transition-all text-left ${
                  isPracticeSectionOpen ? "bg-blue-500/10 border-blue-500/30" : "bg-white/5 border-white/5"
                } border hover:bg-white/10`}
                onClick={() => setIsPracticeSectionOpen(!isPracticeSectionOpen)}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isPracticeSectionOpen ? "bg-blue-500 text-white" : "bg-blue-500/20 text-blue-400"}`}>
                    <List size={20} />
                  </div>
                  <div>
                    <span className="font-medium block">Practice Section</span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">{practiceTests.length} Tests Available</span>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${isPracticeSectionOpen ? "rotate-180" : ""}`}>
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {isPracticeSectionOpen && (
                <div className="mt-2 flex flex-col gap-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar animate-in slide-in-from-top-2 duration-300">
                  {practiceTests.length > 0 ? (
                    practiceTests.map((test) => (
                      <button
                        key={test.id}
                        className="group text-sm text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all ml-4"
                        onClick={() => test.is_external ? history.push(`/external/take-test/${test.id}`) : history.push(`/take-practice/${test.id}`)}
                      >
                        <div className="font-semibold text-gray-200 group-hover:text-white transition-colors">{test.title}</div>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
                          <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold uppercase tracking-tighter">{test.question_count} Qs</span>
                          <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 font-bold uppercase tracking-tighter">{test.duration_minutes > 0 ? `${test.duration_minutes} Min` : 'No Limit'}</span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500 italic ml-4 bg-white/5 rounded-xl border border-dashed border-white/10">
                      No practice tests available yet.
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col gap-2">
              <button
                className={`flex items-center justify-between p-4 rounded-xl transition-all text-left ${
                  isDoubtSectionOpen ? "bg-purple-500/10 border-purple-500/30" : "bg-white/5 border-white/5"
                } border hover:bg-white/10`}
                onClick={() => setIsDoubtSectionOpen(!isDoubtSectionOpen)}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isDoubtSectionOpen ? "bg-purple-500 text-white" : "bg-purple-500/20 text-purple-400"}`}>
                    <HelpCircle size={20} />
                  </div>
                  <div>
                    <span className="font-medium block">Ask Doubts</span>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">{classInfo?.topic}</span>
                  </div>
                </div>
                <div className={`transition-transform duration-300 ${isDoubtSectionOpen ? "rotate-180" : ""}`}>
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {isDoubtSectionOpen && (
                <div className="mt-2 flex flex-col gap-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar animate-in slide-in-from-top-2 duration-300">
                  {subTopics.length > 0 ? (
                    subTopics.map((sub) => (
                      <button
                        key={sub.id}
                        className="group text-sm text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all ml-4"
                        onClick={() => handleSubTopicClick(sub)}
                      >
                        <div className="font-semibold text-gray-200 group-hover:text-white transition-colors">{sub.short_name}</div>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500">
                          <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold uppercase tracking-tighter">Doubt Session</span>
                          <span>{new Date(sub.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-gray-500 italic ml-4 bg-white/5 rounded-xl border border-dashed border-white/10">
                      No doubt classes scheduled for this topic.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!showSidebar && isPaused && (
        <button
          onClick={() => setShowSidebar(true)}
          className="absolute right-8 bottom-24 bg-red-600 p-4 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] hover:bg-red-700 hover:scale-110 transition-all z-50 animate-bounce"
          title="Class Paused - View Resources"
        >
          <FileText className="text-white" size={28} />
        </button>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        @keyframes slide-in-right {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
};

export default UnifiedMeetingPage;