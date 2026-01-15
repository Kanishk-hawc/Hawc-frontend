"use client";

import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import axios from "axios";
import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
import { DyteMeeting, DyteUiProvider } from "@dytesdk/react-ui-kit";
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { LiveKitRoom } from "@livekit/components-react";
import { GoogleMeetLayout } from "../../meetingLayout/MeetLayout";
import "@livekit/components-styles";

interface SubclassInfo {
  meetingId: string;
  token: string;
  sub_topic: string | number;
  meeting_source_id: number;
}

interface LocationState {
  subclassInfo: SubclassInfo;
}

interface TokenResponse {
  message: string;
  response: {
    live_doubt_class_id: number;
    user_id: number;
    token: string;
    preset: string;
    updated_at: string;
    created_at: string;
    id: number;
  };
}

interface LiveKitTokenResponse {
  token: string;
}

const UnifiedMeetingPage: React.FC = () => {
  const [meeting, setMeeting] = useState<any>(null);
  const [dyteClient, initDyteClient] = useDyteClient();
  const [loading, setLoading] = useState(true);
  const [classInfo, setClassInfo] = useState<SubclassInfo | null>(null);
  const [lkToken, setLkToken] = useState<string>("");
  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

  const getLiveKitTokenFromBackend = React.useCallback(async (authToken: string, meetingId: string): Promise<string | null> => {
    try {
      console.log("🔑 Getting LiveKit token from backend API...");
      const response = await axios.post<LiveKitTokenResponse>(
        `${import.meta.env.VITE_LIVEKIT_BACKEND_URL}/api/livekit/token`,
        { meetingId },
        {
          headers: {
            Authorization: `Bearer ${authToken}`
          }
        }
      );

      console.log("✅ LiveKit backend API response:", response.data);
      if (response.data && response.data.token) {
        return response.data.token;
      }
      return null;
    } catch (error) {
      console.error("Error fetching LiveKit token:", error);
      return null;
    }
  }, []);

  const location = useLocation();

  useEffect(() => {
    const state = location.state as LocationState;
    if (state?.subclassInfo) {
      console.log("📦 Subclass Info from route state:", state.subclassInfo);
      console.log("🔍 meeting_source_id:", state.subclassInfo.meeting_source_id);
      console.log("🔍 meeting_source_id type:", typeof state.subclassInfo.meeting_source_id);

      setClassInfo(state.subclassInfo);
      if (state.subclassInfo.meeting_source_id === 0) {
        console.log("🎯 Will use LiveKit for doubt class");
      } else {
        console.log("🎯 Will use Dyte for doubt class");
      }
    } else {
      console.error("No subclassInfo found in route state");
      setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    const initializeMeeting = async () => {
      let authToken = classInfo?.token;

      if (!authToken) {
        const userData = localStorage.getItem("user");
        if (userData) {
          try {
            const parsedUserData = JSON.parse(userData);
            authToken = parsedUserData.token || "";
          } catch (error) {
            console.error("Error parsing user data:", error);
          }
        }
      }

      if (!authToken) {
        console.error("No authentication token available");
        setLoading(false);
        return;
      }

      try {
        if (classInfo?.meeting_source_id === 0) {
          console.log("🚀 Initializing LiveKit for doubt class...");
          const token = await getLiveKitTokenFromBackend(authToken, classInfo.meetingId);
          if (token) {
            setLkToken(token);
          } else {
            throw new Error("Failed to get LiveKit token");
          }
        } else if (classInfo) {
          console.log("🚀 Initializing Dyte for doubt class...");

          const requestBody = {
            live_doubt_class_id: classInfo.sub_topic,
            meeting_id: classInfo.meetingId,
            meeting_type: 2,
            preset: "livestream_viewer"
          };

          console.log("Request body for Dyte token API:", requestBody);

          const response = await axios.post<TokenResponse>(
            `${import.meta.env.VITE_API_URL}/api/student/addusermeetingtoken`,
            requestBody,
            {
              headers: {
                Authorization: `Bearer ${authToken}`,
                "Content-Type": "application/json"
              },
            }
          );

          console.log("Dyte Token API response:", response.data);

          let dyteAuthToken = "";
          if (response.data && response.data.response && response.data.response.token) {
            dyteAuthToken = response.data.response.token;
          } else {
            throw new Error("No token received from Dyte API");
          }

          console.log("Initializing Dyte client with token:", dyteAuthToken);

          const instance = await initDyteClient({
            authToken: dyteAuthToken,
            defaults: { audio: true, video: false },
          });

          if (instance) {
            await instance.join();
            setMeeting(instance);
            instance.self.on("roomLeft", () => {
              window.history.back();
            });
            console.log("Dyte meeting initialized successfully");
          }
        }
      } catch (err) {
        console.error("Error initializing meeting:", err);
      } finally {
        setLoading(false);
      }
    };

    if (classInfo) {
      initializeMeeting();
    } else {
      setLoading(false);
    }
  }, [classInfo, initDyteClient, getLiveKitTokenFromBackend]);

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
            LOADING
          </div>
        </div>
      </div>
    );
  }

  if (classInfo && classInfo.meeting_source_id === 0 && !lkToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent overflow-hidden">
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
            LOADING LIVEXIT
          </div>
        </div>
      </div>
    );
  }

  // Check for Dyte if meeting_source_id is not 0 and no meeting
  if (classInfo && classInfo.meeting_source_id !== 0 && (!meeting || !dyteClient)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent overflow-hidden">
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
            LOADING
          </div>
        </div>
      </div>
    );
  }

  // If no classInfo at all
  if (!classInfo) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent overflow-hidden">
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

          <div className="text-red-400 font-medium mt-5">
            No class information found. Please go back and try again.
          </div>
          <button
            className="mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg"
            onClick={() => window.history.back()}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Main rendering logic - classInfo is guaranteed to be non-null here
  if (classInfo.meeting_source_id === 0) {
    // Render LiveKit
    return (
      <div className="flex flex-col bg-transparent min-h-screen overflow-hidden mb-10 md:mb-0">
        <div className="flex-1 flex items-center justify-center">
          <div className="h-[600px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
            <div data-lk-theme="default" className="h-full">
              <LiveKitRoom
                video={true}
                audio={true}
                token={lkToken}
                serverUrl={LIVEKIT_SERVER_URL}
                onDisconnected={() => {
                  console.log("Disconnected from LiveKit room");
                  window.history.back();
                }}
                options={{
                  adaptiveStream: true,
                  dynacast: true,
                  publishDefaults: {
                    simulcast: true,
                  },
                }}
              >
                <GoogleMeetLayout />
              </LiveKitRoom>
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    // Render Dyte
    return (
      <DyteProvider value={meeting}>
        <DyteUiProvider>
          <div className="flex flex-col bg-transparent min-h-screen overflow-hidden mb-10 md:mb-0">
            <div className="flex-1 flex items-center justify-center">
              <div className="h-[600px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
                <DyteMeeting
                  mode="fill"
                  meeting={dyteClient}
                  showSetupScreen
                />
              </div>
            </div>
          </div>
        </DyteUiProvider>
      </DyteProvider>
    );
  }
};

export default UnifiedMeetingPage;