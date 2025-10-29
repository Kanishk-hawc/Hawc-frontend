import { useState, useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";
import { FaPlay, FaPause } from "react-icons/fa";
import { useLocation } from "react-router-dom";

interface TokenResponse {
  token: string;
}

interface ServerConfig {
  websocket: string;
}

interface ClassData {
  id: string;
  meetingId: string;
  token: string;
  className: string;
  shortName: string;
  description: string;
  duration: number;
  start_date: string;
  end_date: string;
  preset: string;
}

export default function MeetingRoom() {
  const location = useLocation();
  const classData = location.state as ClassData;
  
  const meetingId = classData?.meetingId || ""; 
  const authToken = classData?.token || "";

  const [lkToken, setLkToken] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isPaused, setIsPaused] = useState(false);
  const [, setWs] = useState<WebSocket | null>(null);
  const [serverConfig, setServerConfig] = useState<ServerConfig | null>(null);
  
  const SERVER_URL = "https://livesocket.hawc.in";
  const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    const fetchServerConfig = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/`);
        const config = await res.json();
        setServerConfig(config);
        console.log("Server config:", config);
      } catch (err) {
        console.error("Failed to fetch server config:", err);
        setServerConfig({ websocket: "wss://livesocket.hawc.in" });
      }
    };

    fetchServerConfig();
  }, []);

  useEffect(() => {
    if (!meetingId || !serverConfig) return;
    const socket = new WebSocket(serverConfig.websocket);
    setWs(socket);

    socket.onopen = () => {
      console.log("✅ WebSocket connected to:", serverConfig.websocket);
      socket.send(JSON.stringify({ 
        type: "join_notification", 
        meetingId, 
        userRole: "teacher"
      }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 WebSocket message received:", data);

        if ((data.type === "PAUSE_TOGGLE" || data.type === "PAUSE_STATE") && data.meetingId === meetingId) {
          setIsPaused(prev => {
            console.log(`🔄 Pause state updated from WebSocket → ${data.isPaused ? "⏸️ Paused" : "▶️ Resumed"}`);
            return data.isPaused;
            console.log(prev);
          });
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    socket.onclose = () => {
      console.log("❌ WebSocket disconnected");
    };

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [meetingId, serverConfig]);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const response = await axios.post<TokenResponse>(
          `http://13.201.236.93:4000/api/livekit/token`,
          { meetingId },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        setLkToken(response.data.token);
      } catch (err) {
        console.error("Failed to fetch LiveKit token", err);
        setError(
          "Could not join the room. The link may be invalid or expired."
        );
      }
    };

    if (meetingId && authToken) {
      fetchToken();
    }
  }, [meetingId, authToken]);

  const togglePause = async () => {
    try {
      setIsPaused(prev => !prev);
      
      if (!isPaused) {
        console.log("⏸️ Sending pause request...");
        const response = await axios.post(`${SERVER_URL}/api/pause`, { 
          meetingId, 
          name: "teacher" 
        });
        console.log("Pause response:", response.data);
      } else {
        console.log("▶️ Sending resume request...");
        const response = await axios.post(`${SERVER_URL}/api/resume`, { 
          meetingId, 
          name: "teacher" 
        });
        console.log("Resume response:", response.data);
      }
    } catch (err) {
      setIsPaused(prev => !prev);
      console.error("Pause toggle error:", err);
      if (axios.isAxiosError(err)) {
        console.error("Axios error details:", err.response?.data);
      }
    }
  };

  if (!classData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
        <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
        <p>No class data found. Please go back and try again.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
        <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (lkToken === "") {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <div>Loading and joining room...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-black min-h-screen mb-20 md:mb-0">
      <div className="bg-[#141414] text-white p-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">{classData.className}</h1>
            <p className="text-gray-400">{classData.shortName}</p>
          </div>
          <div className="mt-2 md:mt-0 flex">
            <div className="flex">
              <button
                onClick={togglePause}
                className={`px-6 py-3 rounded-lg font-medium shadow flex items-center ${
                  isPaused ? "bg-green-500 text-white" : "bg-yellow-400 text-black"
                }`}
              >
                {isPaused ? (
                  <FaPlay className="mr-2" />
                ) : (
                  <FaPause className="mr-2" />
                )}
                {isPaused ? "Resume" : "Pause"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex-1">
        <div className="mx-auto">
          <div className="h-[600px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
            <div data-lk-theme="default" className="h-full">
              <LiveKitRoom
                video={true}
                audio={true}
                token={lkToken}
                serverUrl={serverUrl}
                onDisconnected={() => {
                  window.location.href = "/";
                }}
              >
                <VideoConference />
              </LiveKitRoom>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}