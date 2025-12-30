"use client";

import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import logo from "./assets/logo.png";

import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
import { DyteMeeting, DyteUiProvider } from "@dytesdk/react-ui-kit";

import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";

interface LiveClassData {
  id: string;
  meetingId: string;
  token: string;
  className: string;
  meeting_source_id: number;
  shortName: string;
  description: string;
  duration: number;
  start_date: string;
  end_date: string;
  preset: string;
}

interface LiveKitTokenResponse {
  token: string;
}

interface DyteTokenResponse {
  response: {
    token: string;
  };
}

const UnifiedMeetingPage: React.FC = () => {
  const location = useLocation();
  
  const [classInfo, setClassInfo] = useState<LiveClassData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  
  const [meeting, setMeeting] = useState<any>(null);
  const [dyteClient, initDyteClient] = useDyteClient();
  
  const [lkToken, setLkToken] = useState<string>("");
  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    console.log("📦 Location state:", location.state);
    
    if (location.state) {
      const classData = location.state as LiveClassData;
      console.log("📋 Raw data received from previous page:", classData);
      console.log("🔍 meeting_source_id value:", classData.meeting_source_id);
      console.log("🔍 meeting_source_id type:", typeof classData.meeting_source_id);
      
      setClassInfo(classData);
      
      // FIXED: meeting_source_id === 1 uses LiveKit, === 0 uses Dyte
      if (classData.meeting_source_id === 1) {
        console.log("🎯 Using LiveKit for meeting (meeting_source_id = 1)");
        generateLiveKitToken(classData);
      } else if (classData.meeting_source_id === 0) {
        console.log("🎯 Using Dyte for meeting (meeting_source_id = 0)");
        setLoading(false);
      } else {
        console.error("❌ Invalid meeting_source_id:", classData.meeting_source_id);
        setError("Invalid meeting source configuration");
        setLoading(false);
      }
    } else {
      console.warn("⚠️ No navigation state found");
      setError("No class data found. Please go back and select a class.");
      setLoading(false);
    }
  }, [location.state]);

  const generateLiveKitToken = async (classData: LiveClassData) => {
    try {
      console.log("🔑 Generating LiveKit token...");
      const response = await axios.post<LiveKitTokenResponse>(
        "https://livekitbackend.hawc.in/api/livekit/token",
        { meetingId: classData.meetingId },
        {
          headers: {
            Authorization: `Bearer ${classData.token}`
          }
        }
      );
      
      if (response.data.token) {
        console.log("✅ LiveKit token generated successfully");
        setLkToken(response.data.token);
      } else {
        setError("Failed to generate LiveKit token");
      }
    } catch (err) {
      console.error("❌ Failed to generate LiveKit token:", err);
      setError("Failed to initialize LiveKit meeting");
    } finally {
      setLoading(false);
    }
  };

  const generateDyteToken = async (classData: LiveClassData): Promise<string> => {
    try {
      const userData = localStorage.getItem("user");
      let bearerToken = "";

      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          bearerToken = parsed.token || "";
        } catch (parseError) {
          console.error("Error parsing user data:", parseError);
        }
      }

      const requestBody = {
        live_class_id: classData.id,
        meeting_id: classData.meetingId,
        meeting_type: 2, 
        preset: "livestream_host" 
      };

      console.log("Request body for Dyte token API:", requestBody);

      const response = await axios.post<DyteTokenResponse>(
        "https://lms.hawc.in/api/student/addusermeetingtoken",
        requestBody,
        {
          headers: { 
            Authorization: `Bearer ${bearerToken}`,
            "Content-Type": "application/json"
          },
        }
      );

      console.log("Dyte Token API response:", response.data);

      if (response.data && response.data.response && response.data.response.token) {
        console.log("✅ Dyte token fetched successfully from API");
        return response.data.response.token;
      } else {
        throw new Error("Token not found in API response");
      }
    } catch (err) {
      console.error("❌ Error generating Dyte token:", err);
      throw err;
    }
  };

  useEffect(() => {
    const initializeDyteMeeting = async () => {
      // FIXED: Only initialize Dyte if meeting_source_id === 0
      if (!classInfo || classInfo.meeting_source_id !== 0) return;

      try {
        console.log("🚀 Initializing Dyte meeting...");
        
        let authToken = classInfo.token;
        let tokenNeedsRefresh = false;
        
        // Check if we need to use API token
        if (!authToken || authToken === "" || authToken === "null") {
          console.log("Token not found or invalid in classInfo, fetching from API...");
          tokenNeedsRefresh = true;
        } else {
          // Try to use existing token first
          console.log("🔄 Trying existing token from classInfo");
          try {
            const instance = await initDyteClient({
              authToken: authToken,
              defaults: { audio: true, video: false },
            });

            if (instance) {
              await instance.join();
              setMeeting(instance);
              console.log("✅ Dyte meeting initialized successfully with existing token");
              setLoading(false);
              return;
            }
          } catch (tokenError) {
            console.log("❌ Existing token failed, fetching new token...");
            tokenNeedsRefresh = true;
          }
        }

        // If we need a new token
        if (tokenNeedsRefresh) {
          authToken = await generateDyteToken(classInfo);
          
          const instance = await initDyteClient({
            authToken: authToken,
            defaults: { audio: true, video: false },
          });

          if (instance) {
            await instance.join();
            setMeeting(instance);
            console.log("✅ Dyte meeting initialized successfully with API token");
          }
        }
      } catch (err) {
        console.error("❌ Error initializing Dyte meeting:", err);
        setError("Failed to initialize Dyte meeting. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (classInfo && classInfo.meeting_source_id === 0) {
      initializeDyteMeeting();
    }
  }, [classInfo, initDyteClient]);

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
            LOADING
          </div>
        </div>
      </div>
    );
  }

  if (error || !classInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>

          <div className="text-red-400 font-medium mt-5">
            {error || "No class data found. Please go back and select a class."}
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

  // FIXED: Check for LiveKit (meeting_source_id === 1)
  if (classInfo.meeting_source_id === 1 && !lkToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5">
            Generating LiveKit token...
          </div>
        </div>
      </div>
    );
  }

  // FIXED: Check for Dyte (meeting_source_id === 0)
  if (classInfo.meeting_source_id === 0 && (!meeting || !dyteClient)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5">
            Initializing Dyte meeting...
          </div>
        </div>
      </div>
    );
  }

  const ResponsiveContainer = ({ children }: { children: React.ReactNode }) => (
    <div className="flex flex-col bg-transparent min-h-screen mb-20 md:mb-0">
      <div className="flex-1 w-full">
        <div className="mx-auto w-full px-2 sm:px-4 lg:px-6">
          <div className="block md:hidden w-full">
            <div className="h-[80vh] max-h-[600px] min-h-[400px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
              {children}
            </div>
          </div>
          
          <div className="hidden md:block lg:hidden w-full">
            <div className="h-[75vh] max-h-[700px] min-h-[500px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
              {children}
            </div>
          </div>
          
          <div className="hidden lg:block w-full">
            <div className="h-[600px] w-full border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // FIXED: Render LiveKit if meeting_source_id === 1
  if (classInfo.meeting_source_id === 1) {
    return (
      <ResponsiveContainer>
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
            <VideoConference 
              chatMessageFormatter={(message) => {
                return message;
              }}
            />
          </LiveKitRoom>
        </div>
      </ResponsiveContainer>
    );
  }

  // FIXED: Render Dyte if meeting_source_id === 0
  if (classInfo.meeting_source_id === 0) {
    return (
      <DyteProvider value={meeting}>
        <DyteUiProvider>
          <ResponsiveContainer>
            <DyteMeeting 
              mode="fill" 
              meeting={dyteClient} 
              showSetupScreen 
            />
          </ResponsiveContainer>
        </DyteUiProvider>
      </DyteProvider>
    );
  }

  // Fallback error
  return (
    <div className="flex items-center justify-center min-h-screen bg-transparent">
      <div className="text-center p-8 max-w-[90%] w-[400px]">
        <div className="text-red-400 font-medium mt-5">
          Invalid meeting source. Please contact support.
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
};

export default UnifiedMeetingPage;