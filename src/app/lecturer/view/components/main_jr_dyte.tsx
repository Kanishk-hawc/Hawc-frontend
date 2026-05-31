import React, { useEffect, useState, useRef } from "react";
import { LiveKitRoom } from "@livekit/components-react";
// @ts-ignore
import { GoogleMeetLayoutJr } from "../../../meetingLayout/MeetLayoutJr";
import "@livekit/components-styles";
import { X, HelpCircle, ArrowLeft } from "lucide-react";
import { useHistory, useLocation } from "react-router-dom";

import api from "../../../auth/api";

interface ClassInfo {
  id: number;
  short_name: string;
  meetingId: string;
  className: string;
  token: string | string[];
  main_id: number;
  main_meeting_className: string;
  main_meetingId: string;
  main_token: string;
  preset: string;
  main_preset: string;
}

const LiveKitMeetingPage: React.FC = () => {
  const [lkToken, setLkToken] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isConnectingRef = useRef<boolean>(false);
  const history = useHistory();
  const location = useLocation();
  const classInfo = location.state as ClassInfo;
  const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    const fetchToken = async () => {
      if (!classInfo) {
        setError("No class data found");
        setLoading(false);
        return;
      }

      // If the token is already in the classInfo (as suggested by the user for other components)
      const providedToken = classInfo.main_token || (Array.isArray(classInfo.token) ? classInfo.token[0] : classInfo.token);
      
      if (providedToken && providedToken !== "null") {
        console.log("✅ Using provided token for LiveKit");
        setLkToken(providedToken as string);
        setMeetingId(classInfo.main_meetingId || classInfo.meetingId);
        setLoading(false);
        return;
      }

      try {
        console.log("Generating LiveKit token for meeting:", classInfo.main_meetingId);
        const LIVEKIT_SERVICE_API = `${import.meta.env.VITE_LIVEKIT_SERVICE_URL}/api/livekit`;
        const response = await api.get(`${LIVEKIT_SERVICE_API}/token`, {
          params: { live_class_id: classInfo.main_id || classInfo.id }
        });

        if (response.data.token) {
          setLkToken(response.data.token);
          setMeetingId(classInfo.main_meetingId || classInfo.meetingId);
        } else {
          setError("Failed to generate LiveKit token");
        }
      } catch (err) {
        console.error("Failed to generate LiveKit token:", err);
        setError("Unable to join meeting. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchToken();
  }, [classInfo]);

  const connectWebSocket = () => {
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
            meetingId: classInfo?.main_meetingId || classInfo?.meetingId,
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

          const currentMeetingId = classInfo?.main_meetingId || classInfo?.meetingId;
          if ((data.type === "PAUSE_TOGGLE" || data.type === "PAUSE_STATE") && data.meetingId === currentMeetingId) {
            setIsPaused(data.isPaused);
            setShowSidebar(data.isPaused);
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      };

      socket.onclose = (event) => {
        console.log(`WebSocket disconnected: ${event.code}`);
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
  };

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
    if (meetingId) {
      connectWebSocket();
    }
    return () => {
      disconnectWebSocket();
    };
  }, [meetingId]);

  const handleBack = () => {
    history.goBack();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#202124]">
        <div className="text-center p-8">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg animate-pulse font-medium">JOINING MEETING...</p>
        </div>
      </div>
    );
  }

  if (error || !classInfo) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#202124] text-white">
        <div className="bg-[#3c4043] p-8 rounded-2xl shadow-2xl border border-gray-700 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
          <p className="text-gray-300 mb-8">{error || "No class data found."}</p>
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all"
            onClick={() => history.push("/")}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#202124] flex overflow-hidden">
      <div className="h-full w-full flex bg-transparent relative">
        <div className={`h-full transition-all duration-300 ${showSidebar ? "w-[calc(100%-384px)]" : "w-full"}`}>
          <LiveKitRoom
            video={true}
            audio={true}
            token={lkToken}
            serverUrl={serverUrl}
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
            className="h-full w-full"
          >
            <GoogleMeetLayoutJr />
          </LiveKitRoom>
        </div>

        {isPaused && showSidebar && (
          <div className="w-96 bg-[#141414] text-white p-6 shadow-xl flex flex-col z-20 border-l border-gray-800">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-bold">Meeting Paused</h2>
                <p className="text-sm text-gray-400">The session is currently on hold</p>
              </div>
              <button
                onClick={() => setShowSidebar(false)}
                className="p-2 rounded-full hover:bg-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-6">
              <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center">
                <HelpCircle size={48} className="text-gray-400" />
              </div>
              <button
                onClick={handleBack}
                className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg hover:scale-105 active:scale-95"
              >
                <ArrowLeft size={24} />
                <span>Return to Dashboard</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveKitMeetingPage;