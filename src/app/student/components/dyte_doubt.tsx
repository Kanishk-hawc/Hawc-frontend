"use client";

import React, { useEffect, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import logo from "../assets/logo.png";
import { LiveKitRoom } from "@livekit/components-react";
// @ts-ignore
import { GoogleMeetLayoutJr } from "../../meetingLayout/MeetLayoutJr";
import "@livekit/components-styles";

interface SubclassInfo {
  meetingId: string;
  token: string;
  sub_topic: string | number;
  subject?: string;
  topic?: string;
}

interface LocationState {
  classInfo: SubclassInfo;
}

const UnifiedMeetingPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [, setClassInfo] = useState<SubclassInfo | null>(null);
  const [lkToken, setLkToken] = useState<string>("");
  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;
  
  const location = useLocation();
  const history = useHistory();

  useEffect(() => {
    const fetchToken = async () => {
      const state = location.state as LocationState;
      if (state?.classInfo) {
        console.log("📦 Doubt Class Info from route state:", state.classInfo);
        setClassInfo(state.classInfo);
        
        try {
          // Always fetch a fresh token to prevent SIGNAL_SOURCE_CLOSE
          const LIVEKIT_SERVICE_API = `${import.meta.env.VITE_LIVEKIT_SERVICE_URL}/api/livekit`;
          const idToUse = state.classInfo.sub_topic || state.classInfo.meetingId;
          const tokenRes = await fetch(`${LIVEKIT_SERVICE_API}/token?doubt_class_id=${idToUse}`, {
            headers: {
              'Authorization': `Bearer ${JSON.parse(localStorage.getItem('user') || '{}').token}`
            }
          });
          const data = await tokenRes.json();
          
          if (data.token) {
            console.log("✅ Fresh LiveKit token received for doubt class");
            setLkToken(data.token);
          } else {
            console.warn("⚠️ No fresh token, falling back to class token");
            setLkToken(state.classInfo.token);
          }
        } catch (error) {
          console.error("❌ Error fetching fresh token:", error);
          setLkToken(state.classInfo.token);
        } finally {
          setLoading(false);
        }
      } else {
        console.error("No classInfo found in route state");
        setLoading(false);
      }
    };
    
    fetchToken();
  }, [location]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#141414] overflow-hidden">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img
                src={logo}
                alt="Loader Logo"
                className="w-[80%] h-[80%] object-contain"
              />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
            LOADING DOUBT CLASS
          </div>
        </div>
      </div>
    );
  }

  if (!lkToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#141414] text-white">
        <div className="text-center p-8 bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-4 text-red-500">Access Denied</h2>
          <p className="text-gray-400 mb-8">No meeting token was provided for this doubt session.</p>
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all"
            onClick={() => history.goBack()}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-transparent flex flex-col overflow-hidden relative">
      <div className="h-full w-full">
        <div data-lk-theme="default" className="h-full">
          <LiveKitRoom
            video={true}
            audio={true}
            token={lkToken}
            serverUrl={LIVEKIT_SERVER_URL}
            onDisconnected={() => {
              console.log("Disconnected from LiveKit room");
              history.goBack();
            }}
            connectOptions={{
              rtcConfig: {
                iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
              },
            }}
            connect={true}
            options={{
              adaptiveStream: true,
              dynacast: true,
              publishDefaults: {
                simulcast: true,
              },
            }}
          >
            <GoogleMeetLayoutJr role="student" />
          </LiveKitRoom>
        </div>
      </div>

      <style>{`
        @keyframes spinLoader {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spinLoader {
          animation: spinLoader 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default UnifiedMeetingPage;