import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { X, HelpCircle, ArrowLeft } from "lucide-react";
import { useHistory, useLocation } from "react-router-dom";
import logo from "./assets/logo.png";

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

interface TokenResponse {
  token: string;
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
  const serverUrl = import.meta.env.VITE_LIVEKIT_URL || "wss://your-livekit-server.io";

  useEffect(() => {
    const generateLiveKitToken = async () => {
      if (!classInfo) {
        setError("No class data found");
        setLoading(false);
        return;
      }

      try {
        console.log("Generating LiveKit token with meetingId:", classInfo.main_meetingId);
        console.log("Using auth token from classInfo");
        
        // Use the correct endpoint for LiveKit token generation
        const response = await axios.post<TokenResponse>(
          "http://13.201.236.93:4000/api/livekit/token",
          { 
            meetingId: classInfo.main_meetingId 
          },
          {
            headers: {
              Authorization: `Bearer ${classInfo.main_token}`
            }
          }
        );
        
        if (response.data.token) {
          console.log("LiveKit token generated successfully");
          setLkToken(response.data.token);
          setMeetingId(classInfo.main_meetingId);
        } else {
          setError("Failed to generate LiveKit token: No token in response");
        }
      } catch (err) {
        console.error("Failed to generate LiveKit token:", err);
        
        // Try fallback token generation method
        try {
          const fallbackResponse = await axios.post<TokenResponse>(
            "https://lms.hawc.in/api/staff/generate-token",
            {
              meetingId: classInfo.main_meetingId,
              participantName: "Participant",
              preset: classInfo.main_preset || "group_call"
            },
            {
              headers: {
                Authorization: `Bearer ${classInfo.main_token}`
              }
            }
          );
          
          if (fallbackResponse.data.token) {
            console.log("Fallback LiveKit token generated");
            setLkToken(fallbackResponse.data.token);
            setMeetingId(classInfo.main_meetingId);
          } else {
            setError("All token generation methods failed");
          }
        } catch (fallbackErr) {
          console.error("Fallback token generation also failed:", fallbackErr);
          setError("Unable to join meeting. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    generateLiveKitToken();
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

      const socket = new WebSocket("wss://livesocket.hawc.in");
      socketRef.current = socket;

      socket.onopen = () => {
        console.log("WebSocket connected successfully");
        isConnectingRef.current = false;
        socket.send(
          JSON.stringify({
            type: "join_notification",
            meetingId: classInfo?.main_meetingId,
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
          if (data.type === "PONG") {
            return;
          }
          
          if (data.type === "PAUSE_TOGGLE" && data.meetingId === classInfo?.main_meetingId) {
            setIsPaused(data.isPaused);
            if (data.isPaused) {
              setShowSidebar(true);
            } else {
              setShowSidebar(false);
            }
          } else if (data.type === "PAUSE_STATE" && data.meetingId === classInfo?.main_meetingId) {
            setIsPaused(data.isPaused);
            if (data.isPaused) {
              setShowSidebar(true);
            } else {
              setShowSidebar(false);
            }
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
          console.log("Attempting to reconnect WebSocket...");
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
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
            LOADING MEETING...
          </div>
        </div>
      </div>
    );
  }

  if (error || !classInfo) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
        <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
        <p>{error || "No class data found. Please go back and try again."}</p>
        <button
          className="mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg"
          onClick={() => window.location.href = "/"}
        >
          Go Back
        </button>
      </div>
    );
  }

  if (lkToken === "") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <div>Generating meeting token...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="md:mt-0 mb-20 md:mb-0 h-screen">
      <div className="h-full w-full flex bg-transparent relative">
        <div
          className={`h-full transition-all duration-300 ${
            showSidebar ? "w-[calc(100%-384px)]" : "w-full"
          }`}
        >
          <LiveKitRoom
            video={true}
            audio={true}
            token={lkToken}
            serverUrl={serverUrl}
            onDisconnected={() => {
              console.log("Disconnected from LiveKit room");
              window.location.href = "/";
            }}
            options={{
              adaptiveStream: true,
              dynacast: true,
              publishDefaults: {
                simulcast: true,
              },
            }}
            className="h-full w-full"
          >
            <VideoConference 
              chatMessageFormatter={(message) => {
                return message;
              }}
            />
          </LiveKitRoom>
        </div>
        
        {!showSidebar && isPaused && (
          <button
            onClick={() => setShowSidebar(true)}
            className="absolute right-9 bottom-20 z-10"
            aria-label="Open meeting info"
          >
            <HelpCircle className="text-white" size={28} />
          </button>
        )}
        
        {isPaused && showSidebar && (
          <div
            className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col z-20"
            style={{ height: `calc(100% - 0px)` }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-lg font-bold">Meeting Paused</h2>
                <p className="text-sm text-gray-400">The meeting is currently paused</p>
              </div>
              <button
                onClick={() => setShowSidebar(false)}
                className="p-1 rounded-full hover:bg-gray-700 transition-colors"
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
              <button
                onClick={handleBack}
                className="flex items-center gap-3 px-6 py-4 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors shadow-lg mt-4"
              >
                <ArrowLeft size={24} />
                <span>Back</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveKitMeetingPage;