import React, { useEffect, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { LiveKitRoom } from "@livekit/components-react";
// @ts-ignore
import { GoogleMeetLayoutJr } from "../../../meetingLayout/MeetLayoutJr";
import "@livekit/components-styles";
import api from "../../../auth/api";
import axios from "axios";
import { FaPlay, FaPause } from "react-icons/fa";

interface LiveClassData {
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
  thumbnail: string;
  short_video_url: string;
  token: string;
  board_name: string;
  class_name: string;
  subject_name: string;
}

const UnifiedMeetingPage: React.FC = () => {
  const location = useLocation();
  const history = useHistory();
  const [, setClassInfo] = useState<LiveClassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [lkToken, setLkToken] = useState<string>("");
  const [isPaused, setIsPaused] = useState(false);
  const [meetingId, setMeetingId] = useState<string>("");
  const [, setWs] = useState<WebSocket | null>(null);
  const [userRole, setUserRole] = useState<string>("");

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        setUserRole(JSON.parse(userData).role || "");
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const LIVEKIT_SERVICE_BASE = import.meta.env.VITE_LIVEKIT_SERVICE_URL;
  const LIVEKIT_SERVICE_WS = LIVEKIT_SERVICE_BASE.replace('http', 'ws');
  const LIVEKIT_SERVICE_API = `${LIVEKIT_SERVICE_BASE}/api/livekit`;
  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    const fetchMeetingDetails = async () => {
      const stateData = location.state as { classInfo?: any };
      const classId = stateData?.classInfo?.id;

      if (!classId) {
        console.warn("⚠️ No class ID found in navigation state");
        setError("No class data found. Please go back and select a class.");
        setLoading(false);
        return;
      }

      try {
        console.log(" Fetching data from staff mydoubtclasses API...");
        const res = await api.get("/api/staff/mydoubtclasses");

        console.log("✅ API response for staff mydoubtclasses:", res.data);

        if (res.data?.status) {
          const classes = res.data.data;
          const currentClass = classes.find((c: any) => c.id === classId);

          if (currentClass) {
            console.log("🎯 Found current class:", currentClass);
            setClassInfo(currentClass);
            setMeetingId(currentClass.meeting_id);
            if (currentClass.token) {
              console.log("✅ Using LiveKit token from API response");
              setLkToken(currentClass.token);
            } else {
              setError("No meeting token provided for this class.");
            }
          } else {
            setError("Could not find class details in the list.");
          }
        } else {
          setError("Failed to fetch classes from server.");
        }
      } catch (err) {
        console.error("❌ Error fetching meeting details:", err);
        setError("An error occurred while joining the class.");
      } finally {
        setLoading(false);
      }
    };

    fetchMeetingDetails();
  }, [location]);

  // WebSocket for Pause/Resume Notifications
  useEffect(() => {
    if (!meetingId) return;

    const socket = new WebSocket(LIVEKIT_SERVICE_WS);
    setWs(socket);

    socket.onopen = () => {
      console.log("✅ WebSocket connected to LiveKit Service for pause/resume (doubt session)");
      socket.send(JSON.stringify({
        type: "join_notification",
        meetingId,
        userRole: "teacher"
      }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if ((data.type === "PAUSE_TOGGLE" || data.type === "PAUSE_STATE") && data.meetingId === meetingId) {
          setIsPaused(data.isPaused);
          console.log(`🔄 Session ${data.isPaused ? "Paused" : "Resumed"} via WebSocket`);
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    };

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [meetingId]);

  const togglePause = async () => {
    try {
      if (!meetingId) return;

      const newPauseState = !isPaused;
      setIsPaused(newPauseState);

      if (newPauseState) {
        console.log("⏸️ Sending pause request...");
        await axios.post(`${LIVEKIT_SERVICE_API}/pause`, { meetingId }, { withCredentials: false });
      } else {
        console.log("▶️ Sending resume request...");
        await axios.post(`${LIVEKIT_SERVICE_API}/resume`, { meetingId }, { withCredentials: false });
      }
    } catch (err) {
      console.error("Pause toggle error:", err);
      setIsPaused(!isPaused); // Revert on error
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#202124]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg animate-pulse font-medium">Joining doubt session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#202124] text-white p-6">
        <div className="bg-[#3c4043] p-8 rounded-2xl shadow-2xl border border-gray-700 max-w-md w-full text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-4">Failed to Join</h2>
          <p className="text-gray-300 mb-8">{error}</p>
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all transform hover:scale-105"
            onClick={() => history.push("/")}
          >
            Go Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#202124] flex flex-col overflow-hidden relative">
      {/* Top Header with Pause/Resume */}
      {userRole.toLowerCase() !== "jr_lecturer" && userRole.toLowerCase() !== "junior_lecturer" && (
        <div className="absolute top-4 right-20 z-50 flex items-center space-x-4">
          <button
            onClick={togglePause}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95 ${
              isPaused 
                ? "bg-green-600 hover:bg-green-700 text-white" 
                : "bg-yellow-500 hover:bg-yellow-600 text-black"
            }`}
          >
            {isPaused ? (
              <><FaPlay /> <span>Resume Session</span></>
            ) : (
              <><FaPause /> <span>Pause Session</span></>
            )}
          </button>
        </div>
      )}

      <LiveKitRoom
        video={true}
        audio={true}
        token={lkToken}
        serverUrl={LIVEKIT_SERVER_URL}
        onDisconnected={() => {
          console.log("Disconnected from LiveKit room");
          history.push("/");
        }}
        connectOptions={{
          rtcConfig: {
            iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
          },
        }}
        connect={true}
      >
        <GoogleMeetLayoutJr />
      </LiveKitRoom>

      {/* Overlay for Paused State */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center pointer-events-none">
          <div className="text-center bg-[#3c4043] p-10 rounded-3xl border border-gray-600 shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaPause className="text-black text-3xl" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Session Paused</h2>
            <p className="text-gray-400">Wait for the lecturer to resume.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedMeetingPage;