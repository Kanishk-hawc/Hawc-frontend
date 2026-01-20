// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// export default function MeetingRoom() {
//   const lkToken =
//     "eyJhbGciOiJIUzI1NiJ9.eyJtZXRhZGF0YSI6IntcInJvbGVzXCI6W1wic3R1ZGVudFwiXX0iLCJuYW1lIjoic2FtIiwidmlkZW8iOnsicm9vbSI6ImNtaWQ1am1jdjAwMDRueDFxenJubzY4MmoiLCJyb29tSm9pbiI6dHJ1ZSwiY2FuU3Vic2NyaWJlIjp0cnVlLCJjYW5QdWJsaXNoIjp0cnVlLCJjYW5QdWJsaXNoRGF0YSI6dHJ1ZSwiY2FuUHVibGlzaFNvdXJjZXMiOlsiY2FtZXJhIiwibWljcm9waG9uZSJdfSwiaXNzIjoiQVBJS0tEcXBlcGM0SG4zIiwiZXhwIjoxNzY0ODAzODc2LCJuYmYiOjAsInN1YiI6ImNtaWQzbzRhbzAwMDNxczFxdWUxcXBheHEifQ.uK5ZpRdiPoJCcqt8x0OXBDVD-O4e0LD6Bhj6Vy327Ls";

//   const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

//   return (
//     <div data-lk-theme="default" className="h-screen">
//       <LiveKitRoom
//         video={true}
//         audio={true}
//         token={lkToken}
//         serverUrl={serverUrl}
//         onDisconnected={() => (window.location.href = "/")}
//       >
//         <VideoConference />
//       </LiveKitRoom>
//     </div>
//   );
// }


















// import React, { useEffect, useState } from "react";
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";
// import axios from "axios";
// import { FaPlay, FaPause } from "react-icons/fa";
// import logo from "./assets/logo.png";
// import { useLocation } from "react-router-dom";

// interface LiveClassData {
//   id: string;
//   meetingId: string;
//   token: string;
//   className: string;
//   shortName: string;
//   description: string;
//   duration: number;
//   start_date: string;
//   end_date: string;
//   preset: string;
// }

// interface ServerConfig {
//   websocket: string;
// }

// interface TokenResponse {
//   token: string;
// }

// const LiveKitMeetingPage: React.FC = () => {
//   const location = useLocation();
//   const [lkToken, setLkToken] = useState<string>("");
//   const [loading, setLoading] = useState(true);
//   const [meetingId, setMeetingId] = useState<string>("");
//   const [isPaused, setIsPaused] = useState(false);
//   const [, setWs] = useState<WebSocket | null>(null);
//   const [classInfo, setClassInfo] = useState<LiveClassData | null>(null);
//   const [serverConfig, setServerConfig] = useState<ServerConfig | null>(null);
//   const [error, setError] = useState<string>("");

//   const SERVER_URL = "https://livesocket.hawc.in";
//   const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

//   useEffect(() => {
//     const stateData = location.state as LiveClassData;

//     if (stateData) {
//       console.log("Received class data:", stateData);
//       setClassInfo(stateData);
//       setMeetingId(stateData.meetingId);
//       const generateLiveKitToken = async () => {
//         try {
//           const response = await axios.post<TokenResponse>(
//             `${import.meta.env.VITE_LIVEKIT_BACKEND_URL}/api/livekit/token`,
//             { meetingId: stateData.meetingId },
//             {
//               headers: {
//                 Authorization: `Bearer ${stateData.token}`
//               }
//             }
//           );

//           if (response.data.token) {
//             console.log("LiveKit token generated successfully");
//             setLkToken(response.data.token);
//           } else {
//             setError("Failed to generate LiveKit token");
//           }
//         } catch (err) {
//           console.error("Failed to generate LiveKit token:", err);
//         } finally {
//           setLoading(false);
//         }
//       };

//       generateLiveKitToken();
//     } else {
//       setError("No class data found. Please go back and select a class.");
//       setLoading(false);
//     }
//   }, [location]);

//   useEffect(() => {
//     const fetchServerConfig = async () => {
//       try {
//         const res = await fetch(`${SERVER_URL}/`);
//         const config = await res.json();
//         setServerConfig(config);
//         console.log("Server config:", config);
//       } catch (err) {
//         console.error("Failed to fetch server config:", err);
//         setServerConfig({ websocket: "wss://livesocket.hawc.in" });
//       }
//     };

//     fetchServerConfig();
//   }, []);

//   useEffect(() => {
//     if (!meetingId || !serverConfig) return;

//     const socket = new WebSocket(serverConfig.websocket);
//     setWs(socket);

//     socket.onopen = () => {
//       console.log("✅ WebSocket connected to:", serverConfig.websocket);
//       socket.send(JSON.stringify({ 
//         type: "join_notification", 
//         meetingId, 
//         userRole: "teacher"
//       }));
//     };

//     socket.onmessage = (event) => {
//       try {
//         const data = JSON.parse(event.data);
//         console.log("📩 WebSocket message received:", data);

//         if ((data.type === "PAUSE_TOGGLE" || data.type === "PAUSE_STATE") && data.meetingId === meetingId) {
//           setIsPaused(prev => {
//             console.log(`🔄 Pause state updated from WebSocket → ${data.isPaused ? "⏸️ Paused" : "▶️ Resumed"}`);
//             return data.isPaused;
//           });
//         }
//       } catch (err) {
//         console.error("WebSocket message error:", err);
//       }
//     };

//     socket.onerror = (error) => {
//       console.error("WebSocket error:", error);
//     };

//     socket.onclose = () => {
//       console.log("❌ WebSocket disconnected");
//     };

//     return () => {
//       if (socket.readyState === WebSocket.OPEN) {
//         socket.close();
//       }
//     };
//   }, [meetingId, serverConfig]);

//   const togglePause = async () => {
//     try {
//       if (!meetingId) return;

//       setIsPaused(prev => !prev);

//       if (!isPaused) {
//         console.log("⏸️ Sending pause request...");
//         const response = await axios.post(`${SERVER_URL}/api/pause`, { 
//           meetingId, 
//           name: "teacher" 
//         });
//         console.log("Pause response:", response.data);
//       } else {
//         console.log("▶️ Sending resume request...");
//         const response = await axios.post(`${SERVER_URL}/api/resume`, { 
//           meetingId, 
//           name: "teacher" 
//         });
//         console.log("Resume response:", response.data);
//       }
//     } catch (err) {
//       setIsPaused(prev => !prev);
//       console.error("Pause toggle error:", err);
//       if (axios.isAxiosError(err)) {
//         console.error("Axios error details:", err.response?.data);
//       }
//     }
//   };

//   useEffect(() => {
//     const handleBeforeUnload = async () => {
//       if (meetingId && serverConfig) {
//         try {
//           await axios.post(`${SERVER_URL}/api/resume`, { 
//             meetingId, 
//             name: "teacher" 
//           });
//         } catch (err) {
//           console.error("Failed to set resume state on meeting end:", err);
//         }
//       }
//     };

//     window.addEventListener('beforeunload', handleBeforeUnload);

//     return () => {
//       window.removeEventListener('beforeunload', handleBeforeUnload);
//       if (meetingId && serverConfig) {
//         handleBeforeUnload().catch(console.error);
//       }
//     };
//   }, [meetingId, serverConfig]);

//   if (loading) {
//     return (
//       <div className="flex h-screen items-center justify-center bg-black">
//         <div className="text-center p-8 max-w-[90%] w-auto">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             LOADING
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error || !classInfo) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
//         <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
//         <p>{error || "No class data found. Please go back and try again."}</p>
//         <button
//           className="mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg"
//           onClick={() => window.location.href = "/"}
//         >
//           Go Back
//         </button>
//       </div>
//     );
//   }

//   if (lkToken === "") {
//     return (
//       <div className="flex items-center justify-center h-screen bg-black text-white">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
//           <div>Generating meeting token...</div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col bg-black min-h-screen">
//       <div className="bg-[#141414] text-white p-4">
//         <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
//           <div>
//             <h1 className="text-xl font-bold">{classInfo.className}</h1>
//             <p className="text-gray-400 text-sm">{classInfo.shortName}</p>
//           </div>
//           <div className="mt-2 md:mt-0 flex items-center space-x-4">
//             <p className="text-sm">
//               Duration: {classInfo.duration} mins
//             </p>
//             <button
//               onClick={togglePause}
//               className={`px-6 py-3 rounded-lg font-medium shadow flex items-center transition-colors ${
//                 isPaused 
//                   ? "bg-green-600 hover:bg-green-700 text-white" 
//                   : "bg-yellow-500 hover:bg-yellow-600 text-black"
//               }`}
//             >
//               {isPaused ? (
//                 <>
//                   <FaPlay className="mr-2" />
//                   Resume
//                 </>
//               ) : (
//                 <>
//                   <FaPause className="mr-2" />
//                   Pause
//                 </>
//               )}
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="flex-1 p-4">
//         <div className="max-w-auto mx-auto">
//           <div className="h-[calc(100vh-110px)] border border-gray-800 rounded-2xl shadow-lg overflow-hidden">
//             <div data-lk-theme="default" className="h-full">
//               <LiveKitRoom
//                 video={true}
//                 audio={true}
//                 token={lkToken}
//                 serverUrl={serverUrl}
//                 onDisconnected={() => {
//                   console.log("Disconnected from LiveKit room");
//                   window.location.href = "/";
//                 }}
//                 options={{
//                   adaptiveStream: true,
//                   dynacast: true,
//                   publishDefaults: {
//                     simulcast: true,
//                   },
//                 }}
//               >
//                 <VideoConference 
//                   chatMessageFormatter={(message) => {
//                     return message;
//                   }}
//                 />
//               </LiveKitRoom>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LiveKitMeetingPage;



























// import { useState, useEffect } from "react";
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";
// import axios from "axios";

// export default function MeetingRoom() {
//   // ------- STATIC VALUES --------
//   const meetingId = "cmizwomti0019s81q3oft3xh4";
//   const authToken =
//     "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtaXp2eDA0aDAwMG9zODFxcmNsa2d3OGwiLCJpYXQiOjE3NjUzNjQ4ODIsImV4cCI6MTc2NTQ1MTI4Mn0._h6rKYQNMAbZR7FWeBJIBmnuoRoMe8SFLcgfBveawcA";

//   const [lkToken, setLkToken] = useState("");
//   const [error, setError] = useState("");
//   const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

//   useEffect(() => {
//     const fetchToken = async () => {
//       try {
//         const response = await axios.post(
//           `${import.meta.env.VITE_LIVEKIT_BACKEND_URL}/api/livekit/token`,
//           { meetingId },
//           {
//             headers: {
//               Authorization: `Bearer ${authToken}`,
//             },
//           }
//         );

//         setLkToken(response.data.token);
//         console.log("LiveKit Token:", response.data.token);
//       } catch (err) {
//         console.error("Failed to fetch LiveKit token", err);
//         setError("Could not join the room. Invalid or expired link.");
//       }
//     };

//     fetchToken();
//   }, []);

//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
//         <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
//         <p>{error}</p>
//       </div>
//     );
//   }

//   if (!lkToken) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
//         Loading and joining room...
//       </div>
//     );
//   }

//   return (
//     <div className="relative h-screen" data-lk-theme="default">
//       <LiveKitRoom
//         video
//         audio
//         token={lkToken}
//         serverUrl={serverUrl}
//         onDisconnected={() => (window.location.href = "/")}
//       >
//         <VideoConference />
//       </LiveKitRoom>

//       {/* ---- TOKEN PRINTED BELOW ---- */}
//       <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded-lg text-xs max-w-xl break-all">
//         <strong>LiveKit Token:</strong>
//         <div>{lkToken}</div>
//       </div>
//     </div>
//   );
// }


























"use client";

import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import axios from "axios";
import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
import { DyteMeeting, DyteUiProvider } from "@dytesdk/react-ui-kit";
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { LiveKitRoom } from "@livekit/components-react";
import { GoogleMeetLayout } from "../../../meetingLayout/MeetLayout";
import "@livekit/components-styles";
import { FaPlay, FaPause } from "react-icons/fa";
import logo from "./assets/logo.png";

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

interface ServerConfig {
  websocket: string;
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
  console.log("📦 Previous page data (classInfo):", classInfo);
  const [loading, setLoading] = useState(true);
  const [meetingId, setMeetingId] = useState<string>("");
  const [isPaused, setIsPaused] = useState(false);
  const [, setWs] = useState<WebSocket | null>(null);
  const [serverConfig, setServerConfig] = useState<ServerConfig | null>(null);
  const [error, setError] = useState<string>("");
  const [meeting, setMeeting] = useState<any>(null);
  const [dyteClient, initDyteClient] = useDyteClient();

  const [lkToken, setLkToken] = useState<string>("");
  const [meetingSourceId, setMeetingSourceId] = useState<number>(0);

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

  const SERVER_URL = "https://livesocket.hawc.in";
  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    const initializeClassInfo = async () => {
      const stateData = location.state as LiveClassData;

      if (stateData) {
        console.log("📋 Raw data received from previous page:", stateData);
        setClassInfo(stateData);
        setMeetingId(stateData.meetingId);
      } else {
        console.warn("⚠️ No navigation state found");
        setError("No class data found. Please go back and select a class.");
        setLoading(false);
      }
    };

    initializeClassInfo();
  }, [location]);

  useEffect(() => {
    const fetchServerConfig = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/`);
        const config = await res.json();
        setServerConfig(config);
        console.log("🌐 Server config loaded:", config);
      } catch (err) {
        console.error("Failed to fetch server config:", err);
        setServerConfig({ websocket: "wss://livesocket.hawc.in" });
      }
    };

    fetchServerConfig();
  }, []);

  useEffect(() => {
    const fetchMeetingDetails = async () => {
      if (!classInfo) return;

      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            bearerToken = parsed.token || "";
          } catch (e) {
            console.error(e);
          }
        }

        if (!bearerToken) {
          console.error("No bearer token found");
          setLoading(false);
          return;
        }

        console.log("� Fetching data from staff myclassdetails API...");
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/staff/myclassdetails?live_class_id=${classInfo.id}`,
          { headers: { Authorization: `Bearer ${bearerToken}` } }
        );

        console.log("✅ API response for staff myclassdetails:", res.data);

        if (res.data?.success) {
          const liveClassDetails = res.data?.data?.liveClassDetails;
          if (liveClassDetails) {
            const apiMeetingId = liveClassDetails.meeting_id;
            setMeetingId(apiMeetingId);

            const apiMeetingSourceId = liveClassDetails.meeting_source_id;
            setMeetingSourceId(apiMeetingSourceId);

            let apiToken = liveClassDetails.token;
            console.log("📌 Meeting Source ID:", apiMeetingSourceId);

            if (apiMeetingSourceId === 0) {
              const initDyte = async (token: string) => {
                console.log("✅ Initializing Dyte with token");
                return await initDyteClient({
                  authToken: token,
                  defaults: { audio: true, video: true },
                });
              };

              try {
                if (!apiToken) {
                  console.log("⚠️ No Dyte token, generating...");
                  apiToken = await generateDyteToken(classInfo, apiMeetingId);
                }

                let instance;
                try {
                  instance = await initDyte(apiToken);
                } catch (dyteError: any) {
                  if (dyteError?.message?.includes("Invalid auth token") || dyteError?.toString().includes("Invalid auth token")) {
                    console.log("⚠️ Used invalid/expired token, regenerating...");
                    apiToken = await generateDyteToken(classInfo, apiMeetingId);
                    instance = await initDyte(apiToken);
                  } else {
                    throw dyteError;
                  }
                }

                if (instance) {
                  await instance.join();
                  setMeeting(instance);
                  if (apiMeetingId && serverConfig) {
                    try {
                      await axios.post(`${SERVER_URL}/api/resume`, {
                        meetingId: apiMeetingId,
                        name: "teacher"
                      });
                      setIsPaused(false);
                    } catch (e) {
                      console.error(e);
                    }
                  }
                }
              } catch (innerErr) {
                console.error("Failed to initialize Dyte meeting:", innerErr);
              }
            } else if (apiMeetingSourceId === 1) {
              if (apiToken) {
                const backendToken = await getLiveKitTokenFromBackend(apiToken, apiMeetingId);
                if (backendToken) {
                  setLkToken(backendToken);
                } else {
                  setLkToken(apiToken);
                }
              } else {
                const backendToken = await getLiveKitTokenFromBackend(bearerToken, apiMeetingId);
                if (backendToken) setLkToken(backendToken);
              }
            }
          }
        }
      } catch (err) {
        console.error("❌ Error fetching meeting details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetingDetails();
  }, [classInfo, initDyteClient, getLiveKitTokenFromBackend, serverConfig]);
  const generateDyteToken = async (classData: LiveClassData, overrideMeetingId?: string): Promise<string> => {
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
        meeting_id: overrideMeetingId || classData.meetingId,
        meeting_type: 1,
        preset: classData.preset || "webinar_presenter"
      };

      const response = await axios.post<DyteTokenResponse>(
        `${import.meta.env.VITE_API_URL}/api/student/addusermeetingtoken`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${bearerToken}`,
            "Content-Type": "application/json"
          },
        }
      );

      if (response.data && response.data.response && response.data.response.token) {
        return response.data.response.token;
      } else {
        throw new Error("No token in response");
      }
    } catch (error) {
      console.error("Error generating Dyte token:", error);
      throw error;
    }
  };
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
          setIsPaused(data.isPaused);
          console.log(`🔄 Pause state updated from WebSocket → ${data.isPaused ? "⏸️ Paused" : "▶️ Resumed"}`);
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
    if (!dyteClient || classInfo?.meeting_source_id === 1) return;

    const handleMeetingEnd = async () => {
      console.log("MEETING ENDED - Meeting has been terminated");
      if (isPaused && meetingId && serverConfig) {
        try {
          console.log("🔄 Meeting ended while paused - changing to resume state");
          await axios.post(`${SERVER_URL}/api/resume`, {
            meetingId,
            name: "teacher"
          });
          setIsPaused(false);
          console.log("✅ Meeting state changed to resume after meeting end");
        } catch (err) {
          console.error("Failed to set resume state after meeting end:", err);
        }
      }
    };

    try {
      if (dyteClient.self && typeof dyteClient.self.on === 'function') {
        (dyteClient.self as any).on("roomLeft", handleMeetingEnd);
        (dyteClient.self as any).on("leftMeeting", handleMeetingEnd);
      }
      const dyteClientAny = dyteClient as any;
      if (dyteClientAny.room && typeof dyteClientAny.room.on === 'function') {
        dyteClientAny.room.on("roomEnded", handleMeetingEnd);
      }
    } catch (error) {
      console.warn("Error setting up meeting end listeners:", error);
    }

    return () => {
      try {
        if (dyteClient.self && typeof dyteClient.self.removeListener === 'function') {
          (dyteClient.self as any).removeListener("roomLeft", handleMeetingEnd);
          (dyteClient.self as any).removeListener("leftMeeting", handleMeetingEnd);
        }

        const dyteClientAny = dyteClient as any;
        if (dyteClientAny.room && typeof dyteClientAny.room.removeListener === 'function') {
          dyteClientAny.room.removeListener("roomEnded", handleMeetingEnd);
        }
      } catch (error) {
        console.warn("Error cleaning up meeting end listeners:", error);
      }
    };
  }, [dyteClient, meetingId, classInfo, isPaused, serverConfig]);

  useEffect(() => {
    const handleBeforeUnload = async () => {
      if (meetingId && serverConfig) {
        try {
          await axios.post(`${SERVER_URL}/api/resume`, {
            meetingId,
            name: "teacher"
          });
        } catch (err) {
          console.error("Failed to set resume state on meeting end:", err);
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (meetingId && serverConfig) {
        handleBeforeUnload().catch(console.error);
      }
    };
  }, [meetingId, serverConfig]);


  const togglePause = async () => {
    try {
      if (!meetingId) return;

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

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="text-center p-8 max-w-[90%] w-auto">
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

  if (meetingSourceId === 1 && lkToken === "") {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <div>Generating LiveKit token...</div>
        </div>
      </div>
    );
  }
  if (meetingSourceId === 0 && (!meeting || !dyteClient)) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <div>Initializing Dyte meeting...</div>
        </div>
      </div>
    );
  }

  const CommonUI = ({ children }: { children: React.ReactNode }) => (
    <div className="flex flex-col bg-black h-screen overflow-hidden">
      {meetingSourceId === 0 && (
        <div className="bg-[#141414] text-white p-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center">
            <div>
              <h1 className="text-xl font-bold">{classInfo.className}</h1>
              <p className="text-gray-400 text-sm">{classInfo.shortName}</p>
            </div>
            <div className="mt-2 md:mt-0 flex items-center space-x-4">
              <p className="text-sm">
                Duration: {classInfo.duration} mins
              </p>
              <button
                onClick={togglePause}
                className={`px-6 py-3 rounded-lg font-medium shadow flex items-center transition-colors ${isPaused
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-yellow-500 hover:bg-yellow-600 text-black"
                  }`}
              >
                {isPaused ? (
                  <>
                    <FaPlay className="mr-2" />
                    Resume
                  </>
                ) : (
                  <>
                    <FaPause className="mr-2" />
                    Pause
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 p-0 md:p-2">
        <div className="w-full h-full">
          <div className="h-full border border-gray-800 rounded-lg shadow-lg overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );

  if (meetingSourceId === 1) {
    return (
      <CommonUI>
        <div data-lk-theme="default" className="h-full">
          <LiveKitRoom
            video={true}
            audio={true}
            token={lkToken}
            serverUrl={LIVEKIT_SERVER_URL}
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
          >
            <GoogleMeetLayout role="teacher" />
          </LiveKitRoom>
        </div>
      </CommonUI>
    );
  }
  else {
    return (
      <DyteProvider value={meeting}>
        <DyteUiProvider>
          <CommonUI>
            <DyteMeeting mode="fill" meeting={dyteClient} showSetupScreen />
          </CommonUI>
        </DyteUiProvider>
      </DyteProvider>
    );
  }
};

export default UnifiedMeetingPage;