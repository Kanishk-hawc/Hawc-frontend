// "use client";

// import React, { useEffect, useState, useRef } from "react";
// import axios from "axios";
// import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
// import { DyteUiProvider, DyteMeeting } from "@dytesdk/react-ui-kit";
// import { X, FileText, HelpCircle, List } from "lucide-react";
// import { useHistory, useLocation } from "react-router-dom";
// import logo from "../assets/logo.png";

// // LiveKit imports
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// interface ClassInfo {
//   id: number;
//   subject: string;
//   topic: string;
//   longTopic: string;
//   time: string;
//   date: string;
//   description: string;
//   image: string;
//   videoUrl: string;
//   language: string;
//   meetingId: string;
//   meeting_source_id: number;
//   token: string | string[];
// }

// interface LocationState {
//   classInfo: ClassInfo;
// }

// interface LiveKitTokenResponse {
//   token: string;
// }

// const UnifiedMeetingPage: React.FC = () => {
//   const [meeting, setMeeting] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [meetingId, setMeetingId] = useState<string | null>(null);
//   const [dyteClient, initDyteClient] = useDyteClient();
//   const [showSubTopics, setShowSubTopics] = useState(false);
//   const [subTopics, setSubTopics] = useState<any[]>([]);
//   const [lkToken, setLkToken] = useState<string>("");
//   const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

//   const socketRef = useRef<WebSocket | null>(null);
//   const pingIntervalRef = useRef<number | null>(null);
//   const reconnectTimeoutRef = useRef<number | null>(null);
//   const isConnectingRef = useRef<boolean>(false);

//   const history = useHistory();
//   const location = useLocation();
//   const { classInfo } = location.state as LocationState;

//   console.log("📦 Class Info from previous page:", classInfo);
//   console.log("🔍 meeting_source_id:", classInfo?.meeting_source_id);
//   console.log("🔍 meeting_source_id type:", typeof classInfo?.meeting_source_id);

//   const getToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       if (classInfo?.token) {
//         if (Array.isArray(classInfo.token) && classInfo.token.length > 0) {
//           console.log("Token is an array, extracting first element");
//           return classInfo.token[0]; 
//         } else if (typeof classInfo.token === 'string' && classInfo.token.trim() !== '') {
//           return classInfo.token; 
//         }
//       }
      
//       const requestBody = {
//         live_class_id: classInfo.id,
//         meeting_id: classInfo.meetingId,
//         meeting_type: 1,
//         preset: "webinar_viewer"
//       };

//       console.log("Request body for token API:", requestBody);

//       const response = await axios.post(
//         "https://lms.hawc.in/api/student/addusermeetingtoken",
//         requestBody,
//         {
//           headers: { 
//             Authorization: `Bearer ${bearerToken}`,
//             "Content-Type": "application/json"
//           },
//         }
//       );

//       console.log("Token API response:", response.data);

//       if (response.data?.response?.token) {
//         return response.data.response.token;
//       } else {
//         console.error("No token found in API response");
//         return null;
//       }
//     } catch (error) {
//       console.error("Error fetching token from API:", error);
//       return null;
//     }
//   };

//   // Generate LiveKit token
//   const generateLiveKitToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       console.log("🔑 Generating LiveKit token...");
//       const response = await axios.post<LiveKitTokenResponse>(
//         "https://livekitbackend.hawc.in/api/livekit/token",
//         { meetingId: classInfo.meetingId },
//         {
//           headers: {
//             Authorization: `Bearer ${bearerToken}`
//           }
//         }
//       );
      
//       if (response.data.token) {
//         console.log("✅ LiveKit token generated successfully");
//         return response.data.token;
//       } else {
//         console.error("No token in LiveKit response");
//         return null;
//       }
//     } catch (err) {
//       console.error("❌ Failed to generate LiveKit token:", err);
//       return null;
//     }
//   };

//   const connectWebSocket = () => {
//     if (!meetingId || isConnectingRef.current) return;

//     isConnectingRef.current = true;

//     try {
//       if (socketRef.current) {
//         socketRef.current.close();
//       }
//       if (pingIntervalRef.current) {
//         clearInterval(pingIntervalRef.current);
//         pingIntervalRef.current = null;
//       }

//       const socket = new WebSocket("wss://livesocket.hawc.in");
//       socketRef.current = socket;

//       socket.onopen = () => {
//         console.log("WebSocket connected successfully");
//         isConnectingRef.current = false;
//         socket.send(
//           JSON.stringify({
//             type: "join_notification",
//             meetingId: meetingId,
//             userRole: "participant",
//           })
//         );
//         pingIntervalRef.current = window.setInterval(() => {
//           if (socket.readyState === WebSocket.OPEN) {
//             socket.send(JSON.stringify({ type: "PING" }));
//           }
//         }, 30000);
//       };

//       socket.onmessage = (event) => {
//         try {
//           const data = JSON.parse(event.data);
//           if (data.type === "PONG") {
//             return;
//           }
          
//           if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           } else if (data.type === "PAUSE_STATE") {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           }
//         } catch (err) {
//           console.error("WebSocket message error:", err);
//         }
//       };

//       socket.onclose = (event) => {
//         console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
//         isConnectingRef.current = false;
//         if (pingIntervalRef.current) {
//           clearInterval(pingIntervalRef.current);
//           pingIntervalRef.current = null;
//         }
//         if (event.code !== 1000) {
//           console.log("Attempting to reconnect WebSocket...");
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             connectWebSocket();
//           }, 3000);
//         }
//       };

//       socket.onerror = (error) => {
//         console.error("WebSocket error:", error);
//         isConnectingRef.current = false;
//       };

//     } catch (error) {
//       console.error("Error creating WebSocket connection:", error);
//       isConnectingRef.current = false;
//       reconnectTimeoutRef.current = window.setTimeout(() => {
//         connectWebSocket();
//       }, 5000);
//     }
//   };

//   const disconnectWebSocket = () => {
//     if (reconnectTimeoutRef.current) {
//       clearTimeout(reconnectTimeoutRef.current);
//       reconnectTimeoutRef.current = null;
//     }
//     if (pingIntervalRef.current) {
//       clearInterval(pingIntervalRef.current);
//       pingIntervalRef.current = null;
//     }
//     if (socketRef.current) {
//       socketRef.current.close(1000, "Component unmounting");
//       socketRef.current = null;
//     }

//     isConnectingRef.current = false;
//   };

//   useEffect(() => {
//     const fetchMeetingAndSubTopics = async () => {
//       try {
//         const userData = localStorage.getItem("user");
//         let bearerToken = "";

//         if (userData) {
//           try {
//             const parsedUserData = JSON.parse(userData);
//             bearerToken = parsedUserData.token || "";
//           } catch (error) {
//             console.error("Error parsing user data:", error);
//           }
//         }

//         if (!bearerToken) {
//           console.error("No bearer token found in localStorage");
//           setLoading(false);
//           return;
//         }

//         // Check meeting_source_id to decide which service to use
//         if (classInfo.meeting_source_id === 0) {
//           // Use LiveKit
//           console.log("🎯 Using LiveKit for meeting");
//           const liveKitToken = await generateLiveKitToken(bearerToken);
//           if (liveKitToken) {
//             setLkToken(liveKitToken);
//             setMeetingId(classInfo.meetingId);
//           } else {
//             console.error("Failed to get LiveKit token");
//           }
//         } else {
//           // Use Dyte (assuming meeting_source_id === 1)
//           console.log("🎯 Using Dyte for meeting");
//           const extractedToken = await getToken(bearerToken);
          
//           if (extractedToken) {          
//             try {
//               const meetingInstance = await initDyteClient({
//                 authToken: extractedToken,
//                 defaults: { audio: true, video: true },
//               });

//               if (!meetingInstance) throw new Error("Failed to init Dyte client");

//               await meetingInstance.join();
//               setMeeting(meetingInstance);
//               setMeetingId(classInfo.meetingId);
//             } catch (error) {
//               console.error("Error initializing Dyte meeting:", error);
//               await fetchMeetingFromAPI(bearerToken);
//             }
//           } else {
//             console.error("No token found");
//             await fetchMeetingFromAPI(bearerToken);
//           }
//         }

//         // Fetch sub-topics
//         if (classInfo?.id) {
//           const res = await axios.get(
//             `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//             {
//               headers: { Authorization: `Bearer ${bearerToken}` },
//             }
//           );
//           console.log("API response for sub-topics:", res.data);

//           if (res.data?.success) {
//             const liveClassDetails = res.data?.data?.liveClassDetails;
//             if (liveClassDetails) {
//               setSubTopics(liveClassDetails.my_sub_topic_list || []);
//             }
//           }
//         } else {
//           console.error("No class ID found in classInfo from previous page");
//         }
//       } catch (err) {
//         console.error("Error fetching meeting or sub-topics:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     const fetchMeetingFromAPI = async (bearerToken: string) => {
//       try {
//         console.log("Trying fallback API call for meeting details");
//         const res = await axios.get(
//           `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//           {
//             headers: { Authorization: `Bearer ${bearerToken}` },
//           }
//         );
        
//         console.log("Fallback API response:", res.data);

//         if (res.data?.success) {
//           const liveClassDetails = res.data?.data?.liveClassDetails;
//           if (liveClassDetails) {
//             const apiToken = liveClassDetails.token;
//             const apiMeetingId = liveClassDetails.meeting_id;
            
//             console.log("Using token from API:", apiToken);
            
//             const meetingInstance = await initDyteClient({
//               authToken: apiToken,
//               defaults: { audio: true, video: true },
//             });

//             if (!meetingInstance) throw new Error("Failed to init Dyte client");

//             await meetingInstance.join();
//             setMeeting(meetingInstance);
//             setMeetingId(apiMeetingId);
            
//             setSubTopics(liveClassDetails.my_sub_topic_list || []);
//           }
//         }
//       } catch (apiError) {
//         console.error("Error in fallback API call:", apiError);
//       }
//     };

//     fetchMeetingAndSubTopics();
//   }, [initDyteClient, classInfo]);

//   useEffect(() => {
//     if (meetingId) {
//       connectWebSocket();
//     }
//     return () => {
//       disconnectWebSocket();
//     };
//   }, [meetingId]);

//   const handleSubTopicClick = (sub: any) => {
//     history.push('/doubt-class', { 
//       subclassInfo: {
//         meetingId: sub.meeting_id,
//         meeting_source_id: classInfo.meeting_source_id,
//         token: sub.token,
//         sub_topic: sub.id
//       }
//     });
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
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

//   // Check for LiveKit token if meeting_source_id is 0
//   if (classInfo.meeting_source_id === 0 && !lkToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5">
//             Generating LiveKit token...
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Check for Dyte if meeting_source_id is not 0 and no meeting
//   if (classInfo.meeting_source_id !== 0 && (!meeting || !dyteClient)) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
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

//   // Main rendering logic
//   const MainMeetingInterface = () => (
//     <div className="md:mt-10 mb-20 md:mb-0">
//       {classInfo.meeting_source_id === 0 ? (
//         // LiveKit Meeting
//         <div className="h-screen w-full flex bg-transparent relative">
//           <div
//             className={`h-full transition-all duration-300 ${
//               showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//             }`}
//           >
//             <div data-lk-theme="default" className="h-full">
//               <LiveKitRoom
//                 video={true}
//                 audio={true}
//                 token={lkToken}
//                 serverUrl={LIVEKIT_SERVER_URL}
//                 onDisconnected={() => {
//                   console.log("Disconnected from LiveKit room");
//                   window.history.back();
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
          
//           {/* Sidebar buttons and content (same as original) */}
//           {!showSidebar && isPaused && (
//             <button
//               onClick={() => setShowSidebar(true)}
//               className="absolute right-9 bottom-20"
//               aria-label="Open meeting info"
//             >
//               <FileText className="text-white" size={28} />
//             </button>
//           )}
          
//           {isPaused && showSidebar && (
//             <div
//               className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//               style={{ height: `calc(100% - 0px)` }}
//             >
//               <div className="flex justify-between items-start mb-4">
//                 <div>
//                   <h2 className="text-lg font-bold">Meeting Paused</h2>
//                   <p></p>
//                   <p className="mt-4 text-sm">
                    
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowSidebar(false)}
//                   className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                   aria-label="Close sidebar"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//               <div className="flex flex-col gap-2">
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => history.push("/queue")}
//                 >
//                   <List size={20} />
//                   Practice Section
//                 </button>
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => setShowSubTopics(!showSubTopics)}
//                 >
//                   <HelpCircle size={20} />
//                   Ask Doubt
//                 </button>

//                 {showSubTopics && (
//                   <div className="ml-6 flex flex-col gap-1 mt-1">
//                     {subTopics.length > 0 ? (
//                       subTopics.map((sub) => (
//                         <button
//                           key={sub.sub_topic_id}
//                           className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                           onClick={() => handleSubTopicClick(sub)}
//                         >
//                           {sub.sub_topic_name}
//                         </button>
//                       ))
//                     ) : (
//                       <p className="text-sm text-gray-500">
//                         No subtopics available
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         // Dyte Meeting
//         <DyteProvider value={meeting}>
//           <DyteUiProvider>
//             <div className="h-screen w-full flex bg-transparent relative">
//               <div
//                 className={`h-full transition-all duration-300 ${
//                   showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//                 }`}
//               >
//                 <DyteMeeting mode="fill" meeting={dyteClient} />
//               </div>
              
//               {!showSidebar && isPaused && (
//                 <button
//                   onClick={() => setShowSidebar(true)}
//                   className="absolute right-9 bottom-20"
//                   aria-label="Open meeting info"
//                 >
//                   <FileText className="text-white" size={28} />
//                 </button>
//               )}
              
//               {isPaused && showSidebar && (
//                 <div
//                   className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//                   style={{ height: `calc(100% - 0px)` }}
//                 >
//                   <div className="flex justify-between items-start mb-4">
//                     <div>
//                       <h2 className="text-lg font-bold">Meeting Paused</h2>
//                       <p></p>
//                       <p className="mt-4 text-sm">
                        
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setShowSidebar(false)}
//                       className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                       aria-label="Close sidebar"
//                     >
//                       <X size={20} />
//                     </button>
//                   </div>
//                   <div className="flex flex-col gap-2">
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => history.push("/queue")}
//                     >
//                       <List size={20} />
//                       Practice Section
//                     </button>
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => setShowSubTopics(!showSubTopics)}
//                     >
//                       <HelpCircle size={20} />
//                       Ask Doubt
//                     </button>

//                     {showSubTopics && (
//                       <div className="ml-6 flex flex-col gap-1 mt-1">
//                         {subTopics.length > 0 ? (
//                           subTopics.map((sub) => (
//                             <button
//                               key={sub.sub_topic_id}
//                               className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                               onClick={() => handleSubTopicClick(sub)}
//                             >
//                               {sub.sub_topic_name}
//                             </button>
//                           ))
//                         ) : (
//                           <p className="text-sm text-gray-500">
//                             No subtopics available
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </DyteUiProvider>
//         </DyteProvider>
//       )}
//     </div>
//   );

//   return <MainMeetingInterface />;
// };

// export default UnifiedMeetingPage;






















// "use client";

// import React, { useEffect, useState, useRef } from "react";
// import axios from "axios";
// import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
// import { DyteUiProvider, DyteMeeting } from "@dytesdk/react-ui-kit";
// import { X, FileText, HelpCircle, List } from "lucide-react";
// import { useHistory, useLocation } from "react-router-dom";
// import logo from "../assets/logo.png";

// // LiveKit imports
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// interface ClassInfo {
//   id: number;
//   subject: string;
//   topic: string;
//   longTopic: string;
//   time: string;
//   date: string;
//   description: string;
//   image: string;
//   videoUrl: string;
//   language: string;
//   meetingId: string;
//   meeting_source_id: number;
//   token: string | string[];
// }

// interface LocationState {
//   classInfo: ClassInfo;
// }

// interface LiveKitTokenResponse {
//   token: string;
// }

// const UnifiedMeetingPage: React.FC = () => {
//   const [meeting, setMeeting] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [meetingId, setMeetingId] = useState<string | null>(null);
//   const [dyteClient, initDyteClient] = useDyteClient();
//   const [showSubTopics, setShowSubTopics] = useState(false);
//   const [subTopics, setSubTopics] = useState<any[]>([]);
//   const [lkToken, setLkToken] = useState<string>("");
//   const [meetingSourceId, setMeetingSourceId] = useState<number>(0);
//   const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

//   const socketRef = useRef<WebSocket | null>(null);
//   const pingIntervalRef = useRef<number | null>(null);
//   const reconnectTimeoutRef = useRef<number | null>(null);
//   const isConnectingRef = useRef<boolean>(false);

//   const history = useHistory();
//   const location = useLocation();
//   const { classInfo } = location.state as LocationState;

//   console.log("📦 Class Info from previous page:", classInfo);
//   console.log("🔍 meeting_source_id from previous page:", classInfo?.meeting_source_id);

//   const getToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       console.log("🔍 Attempting to get token from liveClassDetails API...");
      
//       const response = await axios.get(
//         `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//         {
//           headers: { 
//             Authorization: `Bearer ${bearerToken}`,
//             "Content-Type": "application/json"
//           },
//         }
//       );

//       console.log("✅ liveClassDetails API response:", response.data);

//       if (response.data?.success) {
//         const liveClassDetails = response.data?.data?.liveClassDetails;
//         if (liveClassDetails?.token) {
//           console.log("✅ Token found in liveClassDetails:", liveClassDetails.token);
//           return liveClassDetails.token;
//         } else {
//           console.error("❌ No token found in liveClassDetails");
//           return null;
//         }
//       } else {
//         console.error("❌ API call not successful");
//         return null;
//       }
//     } catch (error) {
//       console.error("❌ Error fetching token from liveClassDetails API:", error);
//       return null;
//     }
//   };
//   const generateLiveKitToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       console.log("🔑 Generating LiveKit token from liveClassDetails...");
      
//       const response = await axios.get(
//         `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//         {
//           headers: {
//             Authorization: `Bearer ${bearerToken}`
//           }
//         }
//       );
      
//       console.log("✅ liveClassDetails API response for LiveKit:", response.data);

//       if (response.data?.success) {
//         const liveClassDetails = response.data?.data?.liveClassDetails;
//         if (liveClassDetails?.token) {
//           console.log("✅ LiveKit token retrieved from liveClassDetails:", liveClassDetails.token);
//           return liveClassDetails.token;
//         } else {
//           console.error("❌ No token found in liveClassDetails for LiveKit");
//           return null;
//         }
//       } else {
//         console.error("❌ API call not successful for LiveKit");
//         return null;
//       }
//     } catch (err) {
//       console.error("❌ Failed to get LiveKit token from liveClassDetails:", err);
//       return null;
//     }
//   };

//   const connectWebSocket = () => {
//     if (!meetingId || isConnectingRef.current) return;

//     isConnectingRef.current = true;

//     try {
//       if (socketRef.current) {
//         socketRef.current.close();
//       }
//       if (pingIntervalRef.current) {
//         clearInterval(pingIntervalRef.current);
//         pingIntervalRef.current = null;
//       }

//       const socket = new WebSocket("wss://livesocket.hawc.in");
//       socketRef.current = socket;

//       socket.onopen = () => {
//         console.log("WebSocket connected successfully");
//         isConnectingRef.current = false;
//         socket.send(
//           JSON.stringify({
//             type: "join_notification",
//             meetingId: meetingId,
//             userRole: "participant",
//           })
//         );
//         pingIntervalRef.current = window.setInterval(() => {
//           if (socket.readyState === WebSocket.OPEN) {
//             socket.send(JSON.stringify({ type: "PING" }));
//           }
//         }, 30000);
//       };

//       socket.onmessage = (event) => {
//         try {
//           const data = JSON.parse(event.data);
//           if (data.type === "PONG") {
//             return;
//           }
          
//           if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           } else if (data.type === "PAUSE_STATE") {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           }
//         } catch (err) {
//           console.error("WebSocket message error:", err);
//         }
//       };

//       socket.onclose = (event) => {
//         console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
//         isConnectingRef.current = false;
//         if (pingIntervalRef.current) {
//           clearInterval(pingIntervalRef.current);
//           pingIntervalRef.current = null;
//         }
//         if (event.code !== 1000) {
//           console.log("Attempting to reconnect WebSocket...");
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             connectWebSocket();
//           }, 3000);
//         }
//       };

//       socket.onerror = (error) => {
//         console.error("WebSocket error:", error);
//         isConnectingRef.current = false;
//       };

//     } catch (error) {
//       console.error("Error creating WebSocket connection:", error);
//       isConnectingRef.current = false;
//       reconnectTimeoutRef.current = window.setTimeout(() => {
//         connectWebSocket();
//       }, 5000);
//     }
//   };

//   const disconnectWebSocket = () => {
//     if (reconnectTimeoutRef.current) {
//       clearTimeout(reconnectTimeoutRef.current);
//       reconnectTimeoutRef.current = null;
//     }
//     if (pingIntervalRef.current) {
//       clearInterval(pingIntervalRef.current);
//       pingIntervalRef.current = null;
//     }
//     if (socketRef.current) {
//       socketRef.current.close(1000, "Component unmounting");
//       socketRef.current = null;
//     }

//     isConnectingRef.current = false;
//   };

//   useEffect(() => {
//     const fetchMeetingAndSubTopics = async () => {
//       try {
//         const userData = localStorage.getItem("user");
//         let bearerToken = "";

//         if (userData) {
//           try {
//             const parsedUserData = JSON.parse(userData);
//             bearerToken = parsedUserData.token || "";
//           } catch (error) {
//             console.error("Error parsing user data:", error);
//           }
//         }

//         if (!bearerToken) {
//           console.error("No bearer token found in localStorage");
//           setLoading(false);
//           return;
//         }

//         console.log("📡 Fetching data from myclassdetails API...");
//         const res = await axios.get(
//           `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//           {
//             headers: { Authorization: `Bearer ${bearerToken}` },
//           }
//         );

//         console.log("✅ API response for myclassdetails:", res.data);

//         if (res.data?.success) {
//           const liveClassDetails = res.data?.data?.liveClassDetails;
          
//           if (liveClassDetails) {
//             const apiMeetingId = liveClassDetails.meeting_id;
//             console.log("📌 Meeting ID from API:", apiMeetingId);
//             setMeetingId(apiMeetingId);
//             const apiMeetingSourceId = liveClassDetails.meeting_source_id;
//             console.log("📌 Meeting Source ID from API:", apiMeetingSourceId);
//             setMeetingSourceId(apiMeetingSourceId);
          
//             setSubTopics(liveClassDetails.my_sub_topic_list || []);
//             console.log("📌 Subtopics from API:", liveClassDetails.my_sub_topic_list || []);
//             if (apiMeetingSourceId === 0) {
//               console.log("🎯 Using Dyte for meeting (meeting_source_id: 0)");
            
//               const dyteToken = liveClassDetails.token;
//               if (dyteToken) {
//                 console.log("✅ Dyte token from API:", dyteToken);
                
//                 try {
//                   const meetingInstance = await initDyteClient({
//                     authToken: dyteToken,
//                     defaults: { audio: true, video: true },
//                   });

//                   if (!meetingInstance) throw new Error("Failed to init Dyte client");

//                   await meetingInstance.join();
//                   setMeeting(meetingInstance);
//                   console.log("✅ Dyte meeting initialized successfully");
//                 } catch (error) {
//                   console.error("❌ Error initializing Dyte meeting:", error);
//                 }
//               } else {
//                 console.error("❌ No token found for Dyte meeting");
//               }
//             } else if (apiMeetingSourceId === 1) {
//               console.log("🎯 Using LiveKit for meeting (meeting_source_id: 1)");
            
//               const liveKitToken = liveClassDetails.token;
//               if (liveKitToken) {
//                 console.log("✅ LiveKit token from API:", liveKitToken);
//                 setLkToken(liveKitToken);
//               } else {
//                 console.error("❌ No token found in API response for LiveKit");
//               }
//             } else {
//               console.error("❌ Unknown meeting_source_id:", apiMeetingSourceId);
//             }
//           } else {
//             console.error("❌ No liveClassDetails found in API response");
//           }
//         } else {
//           console.error("❌ API call not successful");
//         }
//       } catch (err) {
//         console.error("❌ Error fetching meeting or sub-topics:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMeetingAndSubTopics();
//   }, [initDyteClient, classInfo]);

//   useEffect(() => {
//     if (meetingId) {
//       connectWebSocket();
//     }
//     return () => {
//       disconnectWebSocket();
//     };
//   }, [meetingId]);

//   const handleSubTopicClick = (sub: any) => {
//     history.push('/doubt-class', { 
//       subclassInfo: {
//         meetingId: sub.meeting_id,
//         meeting_source_id: classInfo.meeting_source_id,
//         token: sub.token,
//         sub_topic: sub.id
//       }
//     });
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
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
//   if (meetingSourceId === 0 && (!meeting || !dyteClient)) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>

//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             LOADING DYTE
//           </div>
//         </div>
//       </div>
//     );
//   }
//   if (meetingSourceId === 1 && !lkToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5">
//             GENERATING LIVEKIT TOKEN...
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Main rendering logic
//   const MainMeetingInterface = () => (
//     <div className="md:mt-10 mb-20 md:mb-0">
//       {meetingSourceId === 1 ? (
//         // LiveKit Meeting (for meeting_source_id: 1)
//         <div className="h-screen w-full flex bg-transparent relative">
//           <div
//             className={`h-full transition-all duration-300 ${
//               showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//             }`}
//           >
//             <div data-lk-theme="default" className="h-full">
//               <LiveKitRoom
//                 video={true}
//                 audio={true}
//                 token={lkToken}
//                 serverUrl={LIVEKIT_SERVER_URL}
//                 onDisconnected={() => {
//                   console.log("Disconnected from LiveKit room");
//                   window.history.back();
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
          
//           {/* Sidebar buttons and content */}
//           {!showSidebar && isPaused && (
//             <button
//               onClick={() => setShowSidebar(true)}
//               className="absolute right-9 bottom-20"
//               aria-label="Open meeting info"
//             >
//               <FileText className="text-white" size={28} />
//             </button>
//           )}
          
//           {isPaused && showSidebar && (
//             <div
//               className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//               style={{ height: `calc(100% - 0px)` }}
//             >
//               <div className="flex justify-between items-start mb-4">
//                 <div>
//                   <h2 className="text-lg font-bold">Meeting Paused</h2>
//                   <p></p>
//                   <p className="mt-4 text-sm">
                    
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowSidebar(false)}
//                   className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                   aria-label="Close sidebar"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//               <div className="flex flex-col gap-2">
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => history.push("/queue")}
//                 >
//                   <List size={20} />
//                   Practice Section
//                 </button>
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => setShowSubTopics(!showSubTopics)}
//                 >
//                   <HelpCircle size={20} />
//                   Ask Doubt
//                 </button>

//                 {showSubTopics && (
//                   <div className="ml-6 flex flex-col gap-1 mt-1">
//                     {subTopics.length > 0 ? (
//                       subTopics.map((sub) => (
//                         <button
//                           key={sub.sub_topic_id}
//                           className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                           onClick={() => handleSubTopicClick(sub)}
//                         >
//                           {sub.sub_topic_name}
//                         </button>
//                       ))
//                     ) : (
//                       <p className="text-sm text-gray-500">
//                         No subtopics available
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         // Dyte Meeting (for meeting_source_id: 0)
//         <DyteProvider value={meeting}>
//           <DyteUiProvider>
//             <div className="h-screen w-full flex bg-transparent relative">
//               <div
//                 className={`h-full transition-all duration-300 ${
//                   showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//                 }`}
//               >
//                 <DyteMeeting mode="fill" meeting={dyteClient} />
//               </div>
              
//               {!showSidebar && isPaused && (
//                 <button
//                   onClick={() => setShowSidebar(true)}
//                   className="absolute right-9 bottom-20"
//                   aria-label="Open meeting info"
//                 >
//                   <FileText className="text-white" size={28} />
//                 </button>
//               )}
              
//               {isPaused && showSidebar && (
//                 <div
//                   className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//                   style={{ height: `calc(100% - 0px)` }}
//                 >
//                   <div className="flex justify-between items-start mb-4">
//                     <div>
//                       <h2 className="text-lg font-bold">Meeting Paused</h2>
//                       <p></p>
//                       <p className="mt-4 text-sm">
                        
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setShowSidebar(false)}
//                       className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                       aria-label="Close sidebar"
//                     >
//                       <X size={20} />
//                     </button>
//                   </div>
//                   <div className="flex flex-col gap-2">
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => history.push("/queue")}
//                     >
//                       <List size={20} />
//                       Practice Section
//                     </button>
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => setShowSubTopics(!showSubTopics)}
//                     >
//                       <HelpCircle size={20} />
//                       Ask Doubt
//                     </button>

//                     {showSubTopics && (
//                       <div className="ml-6 flex flex-col gap-1 mt-1">
//                         {subTopics.length > 0 ? (
//                           subTopics.map((sub) => (
//                             <button
//                               key={sub.sub_topic_id}
//                               className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                               onClick={() => handleSubTopicClick(sub)}
//                             >
//                               {sub.sub_topic_name}
//                             </button>
//                           ))
//                         ) : (
//                           <p className="text-sm text-gray-500">
//                             No subtopics available
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </DyteUiProvider>
//         </DyteProvider>
//       )}
//     </div>
//   );

//   return <MainMeetingInterface />;
// };

// export default UnifiedMeetingPage;



















// "use client";

// import React, { useEffect, useState, useRef } from "react";
// import { X, FileText, HelpCircle, List } from "lucide-react";
// import { useHistory, useLocation } from "react-router-dom";
// import logo from "../assets/logo.png";

// // LiveKit imports
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// interface ClassInfo {
//   id: number;
//   subject: string;
//   topic: string;
//   longTopic: string;
//   time: string;
//   date: string;
//   description: string;
//   image: string;
//   videoUrl: string;
//   language: string;
//   meetingId: string;
//   meeting_source_id: number;
//   token: string | string[];
// }

// interface LocationState {
//   classInfo: ClassInfo;
// }

// const UnifiedMeetingPage: React.FC = () => {
//   const [loading, setLoading] = useState(true);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [showSubTopics, setShowSubTopics] = useState(false);
//   const [subTopics, setSubTopics] = useState<any[]>([]);
  
//   // Static LiveKit token - replace with your actual token
//   const [lkToken, setLkToken] = useState<string>("eyJhbGciOiJIUzI1NiJ9.eyJtZXRhZGF0YSI6IntcInJvbGVzXCI6W1wic3R1ZGVudFwiXX0iLCJuYW1lIjoic2FtIiwidmlkZW8iOnsicm9vbSI6ImNtamltdmtrdzAxZWF0bDFxeXEzN2hrNTIiLCJyb29tSm9pbiI6dHJ1ZSwiY2FuU3Vic2NyaWJlIjp0cnVlLCJjYW5QdWJsaXNoIjpmYWxzZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJpc3MiOiJBUElLS0RxcGVwYzRIbjMiLCJleHAiOjE3NjY5MjAyODksIm5iZiI6MCwic3ViIjoiY21pZDNvNGFvMDAwM3FzMXF1ZTFxcGF4cSJ9.wR3W3GtEifyTIO_FwJuKip-J90yOe-s5F3s7f8apMvs");
  
//   // Use environment variable for server URL
//   const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

//   const history = useHistory();
//   const location = useLocation();
//   const { classInfo } = location.state as LocationState;

//   useEffect(() => {
//     // Simulate loading with static data
//     const timer = setTimeout(() => {
//       // Set static subtopics (you can replace with your own data)
//       setSubTopics([
//         { id: 1, sub_topic_name: "Introduction to Algebra" },
//         { id: 2, sub_topic_name: "Quadratic Equations" },
//         { id: 3, sub_topic_name: "Polynomial Functions" }
//       ]);
//       setLoading(false);
//     }, 1000);

//     return () => clearTimeout(timer);
//   }, []);

//   const handleSubTopicClick = (sub: any) => {
//     history.push('/doubt-class', { 
//       subclassInfo: {
//         meetingId: "static-meeting-id",
//         meeting_source_id: 1,
//         token: lkToken,
//         sub_topic: sub.id
//       }
//     });
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             LOADING LIVEKIT
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!lkToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-red-400 font-medium mt-5">
//             NO LIVEKIT TOKEN AVAILABLE
//           </div>
//           <p className="text-gray-400 mt-2">Please check your token configuration</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="md:mt-10 mb-20 md:mb-0">
//       <div className="h-screen w-full flex bg-transparent relative">
//         <div
//           className={`h-full transition-all duration-300 ${
//             showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//           }`}
//         >
//           <div data-lk-theme="default" className="h-full">
//             <LiveKitRoom
//               video={true}
//               audio={true}
//               token={lkToken}
//               serverUrl={LIVEKIT_SERVER_URL}
//               onDisconnected={() => {
//                 console.log("Disconnected from LiveKit room");
//                 window.history.back();
//               }}
//               options={{
//                 adaptiveStream: true,
//                 dynacast: true,
//                 publishDefaults: {
//                   simulcast: true,
//                 },
//               }}
//             >
//               <VideoConference 
//                 chatMessageFormatter={(message) => {
//                   return message;
//                 }}
//               />
//             </LiveKitRoom>
//           </div>
//         </div>
        
//         {/* Sidebar buttons and content */}
//         {!showSidebar && isPaused && (
//           <button
//             onClick={() => setShowSidebar(true)}
//             className="absolute right-9 bottom-20"
//             aria-label="Open meeting info"
//           >
//             <FileText className="text-white" size={28} />
//           </button>
//         )}
        
//         {isPaused && showSidebar && (
//           <div
//             className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//             style={{ height: `calc(100% - 0px)` }}
//           >
//             <div className="flex justify-between items-start mb-4">
//               <div>
//                 <h2 className="text-lg font-bold">Meeting Paused</h2>
//                 <p className="mt-4 text-sm">
//                   The meeting has been paused by the host.
//                 </p>
//               </div>
//               <button
//                 onClick={() => setShowSidebar(false)}
//                 className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                 aria-label="Close sidebar"
//               >
//                 <X size={20} />
//               </button>
//             </div>
//             <div className="flex flex-col gap-2">
//               <button
//                 className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                 onClick={() => history.push("/queue")}
//               >
//                 <List size={20} />
//                 Practice Section
//               </button>
//               <button
//                 className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                 onClick={() => setShowSubTopics(!showSubTopics)}
//               >
//                 <HelpCircle size={20} />
//                 Ask Doubt
//               </button>

//               {showSubTopics && (
//                 <div className="ml-6 flex flex-col gap-1 mt-1">
//                   {subTopics.length > 0 ? (
//                     subTopics.map((sub) => (
//                       <button
//                         key={sub.id}
//                         className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                         onClick={() => handleSubTopicClick(sub)}
//                       >
//                         {sub.sub_topic_name}
//                       </button>
//                     ))
//                   ) : (
//                     <p className="text-sm text-gray-500">
//                       No subtopics available
//                     </p>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default UnifiedMeetingPage;
























// "use client";

// import React, { useEffect, useState, useRef } from "react";
// import axios from "axios";
// import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
// import { DyteUiProvider, DyteMeeting } from "@dytesdk/react-ui-kit";
// import { X, FileText, HelpCircle, List } from "lucide-react";
// import { useHistory, useLocation } from "react-router-dom";
// import logo from "../assets/logo.png";

// // LiveKit imports
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// interface ClassInfo {
//   id: number;
//   subject: string;
//   topic: string;
//   longTopic: string;
//   time: string;
//   date: string;
//   description: string;
//   image: string;
//   videoUrl: string;
//   language: string;
//   meetingId: string;
//   meeting_source_id: number;
//   token: string | string[];
// }

// interface LocationState {
//   classInfo: ClassInfo;
// }

// interface LiveKitTokenResponse {
//   token: string;
// }

// const UnifiedMeetingPage: React.FC = () => {
//   const [meeting, setMeeting] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [meetingId, setMeetingId] = useState<string | null>(null);
//   const [dyteClient, initDyteClient] = useDyteClient();
//   const [showSubTopics, setShowSubTopics] = useState(false);
//   const [subTopics, setSubTopics] = useState<any[]>([]);
//   const [lkToken, setLkToken] = useState<string>("");
//   const [meetingSourceId, setMeetingSourceId] = useState<number>(0);
//   const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

//   const socketRef = useRef<WebSocket | null>(null);
//   const pingIntervalRef = useRef<number | null>(null);
//   const reconnectTimeoutRef = useRef<number | null>(null);
//   const isConnectingRef = useRef<boolean>(false);

//   const history = useHistory();
//   const location = useLocation();
//   const { classInfo } = location.state as LocationState;

//   console.log("📦 Class Info from previous page:", classInfo);
//   console.log("🔍 meeting_source_id from previous page:", classInfo?.meeting_source_id);

//   const getToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       console.log("🔍 Attempting to get token from liveClassDetails API...");
      
//       const response = await axios.get(
//         `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//         {
//           headers: { 
//             Authorization: `Bearer ${bearerToken}`,
//             "Content-Type": "application/json"
//           },
//         }
//       );

//       console.log("✅ liveClassDetails API response:", response.data);

//       if (response.data?.success) {
//         const liveClassDetails = response.data?.data?.liveClassDetails;
//         if (liveClassDetails?.token) {
//           console.log("✅ Token found in liveClassDetails:", liveClassDetails.token);
//           return liveClassDetails.token;
//         } else {
//           console.error("❌ No token found in liveClassDetails");
//           return null;
//         }
//       } else {
//         console.error("❌ API call not successful");
//         return null;
//       }
//     } catch (error) {
//       console.error("❌ Error fetching token from liveClassDetails API:", error);
//       return null;
//     }
//   };

//   const generateLiveKitToken = async (bearerToken: string): Promise<string | null> => {
//     try {
//       console.log("🔑 Generating LiveKit token from liveClassDetails...");
      
//       const response = await axios.get(
//         `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//         {
//           headers: {
//             Authorization: `Bearer ${bearerToken}`
//           }
//         }
//       );
      
//       console.log("✅ liveClassDetails API response for LiveKit:", response.data);

//       if (response.data?.success) {
//         const liveClassDetails = response.data?.data?.liveClassDetails;
//         if (liveClassDetails?.token) {
//           console.log("✅ LiveKit token retrieved from liveClassDetails:", liveClassDetails.token);
//           return liveClassDetails.token;
//         } else {
//           console.error("❌ No token found in liveClassDetails for LiveKit");
//           return null;
//         }
//       } else {
//         console.error("❌ API call not successful for LiveKit");
//         return null;
//       }
//     } catch (err) {
//       console.error("❌ Failed to get LiveKit token from liveClassDetails:", err);
//       return null;
//     }
//   };
//   const getLiveKitTokenFromBackend = async (myClassDetailsToken: string): Promise<string | null> => {
//     try {
//       console.log("🔑 Getting LiveKit token from backend API...");
      
//       const response = await axios.post<LiveKitTokenResponse>(
//         "https://livekitbackend.hawc.in/api/livekit/token",
//         { meetingId: classInfo.meetingId },
//         {
//           headers: {
//             Authorization: `Bearer ${myClassDetailsToken}`
//           }
//         }
//       );

//       console.log("✅ LiveKit backend API response:", response.data);

//       if (response.data?.token) {
//         console.log("✅ LiveKit token retrieved from backend:", response.data.token);
//         return response.data.token;
//       } else {
//         console.error("❌ No token found in LiveKit backend response");
//         return null;
//       }
//     } catch (err) {
//       console.error("❌ Failed to get LiveKit token from backend:", err);
//       return null;
//     }
//   };

//   const connectWebSocket = () => {
//     if (!meetingId || isConnectingRef.current) return;

//     isConnectingRef.current = true;

//     try {
//       if (socketRef.current) {
//         socketRef.current.close();
//       }
//       if (pingIntervalRef.current) {
//         clearInterval(pingIntervalRef.current);
//         pingIntervalRef.current = null;
//       }

//       const socket = new WebSocket("wss://livesocket.hawc.in");
//       socketRef.current = socket;

//       socket.onopen = () => {
//         console.log("WebSocket connected successfully");
//         isConnectingRef.current = false;
//         socket.send(
//           JSON.stringify({
//             type: "join_notification",
//             meetingId: meetingId,
//             userRole: "participant",
//           })
//         );
//         pingIntervalRef.current = window.setInterval(() => {
//           if (socket.readyState === WebSocket.OPEN) {
//             socket.send(JSON.stringify({ type: "PING" }));
//           }
//         }, 30000);
//       };

//       socket.onmessage = (event) => {
//         try {
//           const data = JSON.parse(event.data);
//           if (data.type === "PONG") {
//             return;
//           }
          
//           if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           } else if (data.type === "PAUSE_STATE") {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           }
//         } catch (err) {
//           console.error("WebSocket message error:", err);
//         }
//       };

//       socket.onclose = (event) => {
//         console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
//         isConnectingRef.current = false;
//         if (pingIntervalRef.current) {
//           clearInterval(pingIntervalRef.current);
//           pingIntervalRef.current = null;
//         }
//         if (event.code !== 1000) {
//           console.log("Attempting to reconnect WebSocket...");
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             connectWebSocket();
//           }, 3000);
//         }
//       };

//       socket.onerror = (error) => {
//         console.error("WebSocket error:", error);
//         isConnectingRef.current = false;
//       };

//     } catch (error) {
//       console.error("Error creating WebSocket connection:", error);
//       isConnectingRef.current = false;
//       reconnectTimeoutRef.current = window.setTimeout(() => {
//         connectWebSocket();
//       }, 5000);
//     }
//   };

//   const disconnectWebSocket = () => {
//     if (reconnectTimeoutRef.current) {
//       clearTimeout(reconnectTimeoutRef.current);
//       reconnectTimeoutRef.current = null;
//     }
//     if (pingIntervalRef.current) {
//       clearInterval(pingIntervalRef.current);
//       pingIntervalRef.current = null;
//     }
//     if (socketRef.current) {
//       socketRef.current.close(1000, "Component unmounting");
//       socketRef.current = null;
//     }

//     isConnectingRef.current = false;
//   };

//   useEffect(() => {
//     const fetchMeetingAndSubTopics = async () => {
//       try {
//         const userData = localStorage.getItem("user");
//         let bearerToken = "";

//         if (userData) {
//           try {
//             const parsedUserData = JSON.parse(userData);
//             bearerToken = parsedUserData.token || "";
//           } catch (error) {
//             console.error("Error parsing user data:", error);
//           }
//         }

//         if (!bearerToken) {
//           console.error("No bearer token found in localStorage");
//           setLoading(false);
//           return;
//         }

//         console.log("📡 Fetching data from myclassdetails API...");
//         const res = await axios.get(
//           `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//           {
//             headers: { Authorization: `Bearer ${bearerToken}` },
//           }
//         );

//         console.log("✅ API response for myclassdetails:", res.data);

//         if (res.data?.success) {
//           const liveClassDetails = res.data?.data?.liveClassDetails;
          
//           if (liveClassDetails) {
//             const apiMeetingId = liveClassDetails.meeting_id;
//             console.log("📌 Meeting ID from API:", apiMeetingId);
//             setMeetingId(apiMeetingId);
//             const apiMeetingSourceId = liveClassDetails.meeting_source_id;
//             console.log("📌 Meeting Source ID from API:", apiMeetingSourceId);
//             setMeetingSourceId(apiMeetingSourceId);
          
//             setSubTopics(liveClassDetails.my_sub_topic_list || []);
//             console.log("📌 Subtopics from API:", liveClassDetails.my_sub_topic_list || []);
            
//             if (apiMeetingSourceId === 0) {
//               console.log("🎯 Using Dyte for meeting (meeting_source_id: 0)");
            
//               const dyteToken = liveClassDetails.token;
//               if (dyteToken) {
//                 console.log("✅ Dyte token from API:", dyteToken);
                
//                 try {
//                   const meetingInstance = await initDyteClient({
//                     authToken: dyteToken,
//                     defaults: { audio: true, video: true },
//                   });

//                   if (!meetingInstance) throw new Error("Failed to init Dyte client");

//                   await meetingInstance.join();
//                   setMeeting(meetingInstance);
//                   console.log("✅ Dyte meeting initialized successfully");
//                 } catch (error) {
//                   console.error("❌ Error initializing Dyte meeting:", error);
//                 }
//               } else {
//                 console.error("❌ No token found for Dyte meeting");
//               }
//             } else if (apiMeetingSourceId === 1) {
//               console.log("🎯 Using LiveKit for meeting (meeting_source_id: 1)");
            
//               const liveClassDetailsToken = liveClassDetails.token;
//               if (liveClassDetailsToken) {
//                 console.log("✅ Token from myclassdetails API for LiveKit:", liveClassDetailsToken);
                
//                 // First, try to use the token directly from myclassdetails
//                 setLkToken(liveClassDetailsToken);
                
//                 // Note: We'll need to validate this token when connecting to LiveKit
//                 // The validation happens when LiveKitRoom component tries to connect
//               } else {
//                 console.error("❌ No token found in API response for LiveKit");
//                 // Try to get token from LiveKit backend
//                 const backendToken = await getLiveKitTokenFromBackend(bearerToken);
//                 if (backendToken) {
//                   setLkToken(backendToken);
//                 }
//               }
//             } else {
//               console.error("❌ Unknown meeting_source_id:", apiMeetingSourceId);
//             }
//           } else {
//             console.error("❌ No liveClassDetails found in API response");
//           }
//         } else {
//           console.error("❌ API call not successful");
//         }
//       } catch (err) {
//         console.error("❌ Error fetching meeting or sub-topics:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMeetingAndSubTopics();
//   }, [initDyteClient, classInfo]);

//   useEffect(() => {
//     if (meetingId) {
//       connectWebSocket();
//     }
//     return () => {
//       disconnectWebSocket();
//     };
//   }, [meetingId]);

//   // Function to handle LiveKit connection error and try getting token from backend
//   const handleLiveKitError = async () => {
//     console.log("🔄 LiveKit connection failed, attempting to get token from backend...");
    
//     const userData = localStorage.getItem("user");
//     let bearerToken = "";

//     if (userData) {
//       try {
//         const parsedUserData = JSON.parse(userData);
//         bearerToken = parsedUserData.token || "";
//       } catch (error) {
//         console.error("Error parsing user data:", error);
//       }
//     }

//     if (!bearerToken) {
//       console.error("No bearer token found for LiveKit backend request");
//       return;
//     }

//     // Get the myclassdetails token first
//     const res = await axios.get(
//       `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
//       {
//         headers: { Authorization: `Bearer ${bearerToken}` },
//       }
//     );

//     if (res.data?.success) {
//       const liveClassDetails = res.data?.data?.liveClassDetails;
//       const myClassDetailsToken = liveClassDetails?.token;
      
//       if (myClassDetailsToken) {
//         // Use this token to get LiveKit token from backend
//         const backendToken = await getLiveKitTokenFromBackend(myClassDetailsToken);
//         if (backendToken) {
//           setLkToken(backendToken);
//           console.log("✅ Updated LiveKit token from backend");
//         }
//       }
//     }
//   };

//   const handleSubTopicClick = (sub: any) => {
//     history.push('/doubt-class', { 
//       subclassInfo: {
//         meetingId: sub.meeting_id,
//         meeting_source_id: classInfo.meeting_source_id,
//         token: sub.token,
//         sub_topic: sub.id
//       }
//     });
//   };

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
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
//   if (meetingSourceId === 0 && (!meeting || !dyteClient)) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent ">
//         <div className="text-center p-8 max-w-[90%] w-[400px] ">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>

//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             LOADING DYTE
//           </div>
//         </div>
//       </div>
//     );
//   }
//   if (meetingSourceId === 1 && !lkToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5">
//             GENERATING LIVEKIT TOKEN...
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Main rendering logic
//   const MainMeetingInterface = () => (
//     <div className="md:mt-10 mb-20 md:mb-0">
//       {meetingSourceId === 1 ? (
//         // LiveKit Meeting (for meeting_source_id: 1)
//         <div className="h-screen w-full flex bg-transparent relative">
//           <div
//             className={`h-full transition-all duration-300 ${
//               showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//             }`}
//           >
//             <div data-lk-theme="default" className="h-full">
//               <LiveKitRoom
//                 video={true}
//                 audio={true}
//                 token={lkToken}
//                 serverUrl={LIVEKIT_SERVER_URL}
//                 onDisconnected={() => {
//                   console.log("Disconnected from LiveKit room");
//                   // Try to get a new token from backend when disconnected
//                   handleLiveKitError();
//                 }}
//                 onError={(error) => {
//                   console.error("LiveKit connection error:", error);
//                   // Try to get a new token from backend on error
//                   handleLiveKitError();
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
          
//           {/* Sidebar buttons and content */}
//           {!showSidebar && isPaused && (
//             <button
//               onClick={() => setShowSidebar(true)}
//               className="absolute right-9 bottom-20"
//               aria-label="Open meeting info"
//             >
//               <FileText className="text-white" size={28} />
//             </button>
//           )}
          
//           {isPaused && showSidebar && (
//             <div
//               className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//               style={{ height: `calc(100% - 0px)` }}
//             >
//               <div className="flex justify-between items-start mb-4">
//                 <div>
//                   <h2 className="text-lg font-bold">Meeting Paused</h2>
//                   <p></p>
//                   <p className="mt-4 text-sm">
                    
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowSidebar(false)}
//                   className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                   aria-label="Close sidebar"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//               <div className="flex flex-col gap-2">
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => history.push("/queue")}
//                 >
//                   <List size={20} />
//                   Practice Section
//                 </button>
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => setShowSubTopics(!showSubTopics)}
//                 >
//                   <HelpCircle size={20} />
//                   Ask Doubt
//                 </button>

//                 {showSubTopics && (
//                   <div className="ml-6 flex flex-col gap-1 mt-1">
//                     {subTopics.length > 0 ? (
//                       subTopics.map((sub) => (
//                         <button
//                           key={sub.sub_topic_id}
//                           className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                           onClick={() => handleSubTopicClick(sub)}
//                         >
//                           {sub.sub_topic_name}
//                         </button>
//                       ))
//                     ) : (
//                       <p className="text-sm text-gray-500">
//                         No subtopics available
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         // Dyte Meeting (for meeting_source_id: 0)
//         <DyteProvider value={meeting}>
//           <DyteUiProvider>
//             <div className="h-screen w-full flex bg-transparent relative">
//               <div
//                 className={`h-full transition-all duration-300 ${
//                   showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//                 }`}
//               >
//                 <DyteMeeting mode="fill" meeting={dyteClient} />
//               </div>
              
//               {!showSidebar && isPaused && (
//                 <button
//                   onClick={() => setShowSidebar(true)}
//                   className="absolute right-9 bottom-20"
//                   aria-label="Open meeting info"
//                 >
//                   <FileText className="text-white" size={28} />
//                 </button>
//               )}
              
//               {isPaused && showSidebar && (
//                 <div
//                   className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//                   style={{ height: `calc(100% - 0px)` }}
//                 >
//                   <div className="flex justify-between items-start mb-4">
//                     <div>
//                       <h2 className="text-lg font-bold">Meeting Paused</h2>
//                       <p></p>
//                       <p className="mt-4 text-sm">
                        
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setShowSidebar(false)}
//                       className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                       aria-label="Close sidebar"
//                     >
//                       <X size={20} />
//                     </button>
//                   </div>
//                   <div className="flex flex-col gap-2">
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => history.push("/queue")}
//                     >
//                       <List size={20} />
//                       Practice Section
//                     </button>
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => setShowSubTopics(!showSubTopics)}
//                     >
//                       <HelpCircle size={20} />
//                       Ask Doubt
//                     </button>

//                     {showSubTopics && (
//                       <div className="ml-6 flex flex-col gap-1 mt-1">
//                         {subTopics.length > 0 ? (
//                           subTopics.map((sub) => (
//                             <button
//                               key={sub.sub_topic_id}
//                               className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                               onClick={() => handleSubTopicClick(sub)}
//                             >
//                               {sub.sub_topic_name}
//                             </button>
//                           ))
//                         ) : (
//                           <p className="text-sm text-gray-500">
//                             No subtopics available
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </DyteUiProvider>
//         </DyteProvider>
//       )}
//     </div>
//   );

//   return <MainMeetingInterface />;
// };

// export default UnifiedMeetingPage;




















// "use client";

// import React, { useEffect, useState, useRef, useCallback } from "react";
// import axios from "axios";
// import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
// import { DyteUiProvider, DyteMeeting } from "@dytesdk/react-ui-kit";
// import { X, FileText, HelpCircle, List } from "lucide-react";
// import { useHistory, useLocation } from "react-router-dom";
// import logo from "../assets/logo.png";

// // LiveKit imports
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";

// interface ClassInfo {
//   id: number;
//   subject: string;
//   topic: string;
//   longTopic: string;
//   time: string;
//   date: string;
//   description: string;
//   image: string;
//   videoUrl: string;
//   language: string;
//   meetingId: string;
//   meeting_source_id: number;
//   token: string | string[];
// }

// interface LocationState {
//   classInfo: ClassInfo;
// }

// interface LiveKitTokenResponse {
//   token: string;
// }

// interface MyClassDetailsResponse {
//   success: boolean;
//   data: {
//     liveClassDetails: {
//       meeting_id: string;
//       meeting_source_id: number;
//       token: string;
//       my_sub_topic_list: any[];
//     };
//   };
// }

// // Custom hook to fetch and cache myclassdetails data
// const useMyClassDetails = (classId: number) => {
//   const [data, setData] = useState<MyClassDetailsResponse['data'] | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<Error | null>(null);
//   const fetchedRef = useRef(false);

//   const fetchData = useCallback(async () => {
//     if (fetchedRef.current && data) {
//       return data;
//     }

//     try {
//       setLoading(true);
//       const userData = localStorage.getItem("user");
//       let bearerToken = "";

//       if (userData) {
//         try {
//           const parsedUserData = JSON.parse(userData);
//           bearerToken = parsedUserData.token || "";
//         } catch (error) {
//           console.error("Error parsing user data:", error);
//         }
//       }

//       if (!bearerToken) {
//         throw new Error("No bearer token found in localStorage");
//       }

//       console.log("📡 Fetching data from myclassdetails API...");
//       const res = await axios.get<MyClassDetailsResponse>(
//         `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classId}`,
//         {
//           headers: { Authorization: `Bearer ${bearerToken}` },
//         }
//       );

//       console.log("✅ API response for myclassdetails:", res.data);

//       if (res.data?.success) {
//         setData(res.data.data);
//         fetchedRef.current = true;
//         return res.data.data;
//       } else {
//         throw new Error("API call not successful");
//       }
//     } catch (err) {
//       setError(err as Error);
//       throw err;
//     } finally {
//       setLoading(false);
//     }
//   }, [classId, data]);

//   return { data, loading, error, fetchData };
// };

// const getLiveKitTokenFromBackend = async (bearerToken: string, meetingId: string): Promise<string | null> => {
//   try {
//     console.log("🔑 Getting LiveKit token from backend API...");
    
//     const response = await axios.post<LiveKitTokenResponse>(
//       "https://livekitbackend.hawc.in/api/livekit/token",
//       { meetingId },
//       {
//         headers: {
//           Authorization: `Bearer ${bearerToken}`
//         }
//       }
//     );

//     console.log("✅ LiveKit backend API response:", response.data);

//     if (response.data?.token) {
//       console.log("✅ LiveKit token retrieved from backend");
//       return response.data.token;
//     } else {
//       console.error("❌ No token found in LiveKit backend response");
//       return null;
//     }
//   } catch (err) {
//     console.error("❌ Failed to get LiveKit token from backend:", err);
//     return null;
//   }
// };

// const UnifiedMeetingPage: React.FC = () => {
//   const [meeting, setMeeting] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showSidebar, setShowSidebar] = useState(false);
//   const [meetingId, setMeetingId] = useState<string | null>(null);
//   const [dyteClient, initDyteClient] = useDyteClient();
//   const [showSubTopics, setShowSubTopics] = useState(false);
//   const [subTopics, setSubTopics] = useState<any[]>([]);
//   const [lkToken, setLkToken] = useState<string>("");
//   const [meetingSourceId, setMeetingSourceId] = useState<number>(0);
//   const [initializing, setInitializing] = useState(true);
//   const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL;

//   const socketRef = useRef<WebSocket | null>(null);
//   const pingIntervalRef = useRef<number | null>(null);
//   const reconnectTimeoutRef = useRef<number | null>(null);
//   const isConnectingRef = useRef<boolean>(false);

//   const history = useHistory();
//   const location = useLocation();
//   const { classInfo } = location.state as LocationState;

//   const { data: myClassDetails, fetchData: fetchMyClassDetails } = useMyClassDetails(classInfo.id);

//   const connectWebSocket = () => {
//     if (!meetingId || isConnectingRef.current) return;

//     isConnectingRef.current = true;

//     try {
//       if (socketRef.current) {
//         socketRef.current.close();
//       }
//       if (pingIntervalRef.current) {
//         clearInterval(pingIntervalRef.current);
//         pingIntervalRef.current = null;
//       }

//       const socket = new WebSocket("wss://livesocket.hawc.in");
//       socketRef.current = socket;

//       socket.onopen = () => {
//         console.log("WebSocket connected successfully");
//         isConnectingRef.current = false;
//         socket.send(
//           JSON.stringify({
//             type: "join_notification",
//             meetingId: meetingId,
//             userRole: "participant",
//           })
//         );
//         pingIntervalRef.current = window.setInterval(() => {
//           if (socket.readyState === WebSocket.OPEN) {
//             socket.send(JSON.stringify({ type: "PING" }));
//           }
//         }, 30000);
//       };

//       socket.onmessage = (event) => {
//         try {
//           const data = JSON.parse(event.data);
//           if (data.type === "PONG") {
//             return;
//           }
          
//           if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           } else if (data.type === "PAUSE_STATE") {
//             setIsPaused(data.isPaused);
//             if (data.isPaused) {
//               setShowSidebar(true);
//             } else {
//               setShowSidebar(false);
//             }
//           }
//         } catch (err) {
//           console.error("WebSocket message error:", err);
//         }
//       };

//       socket.onclose = (event) => {
//         console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
//         isConnectingRef.current = false;
//         if (pingIntervalRef.current) {
//           clearInterval(pingIntervalRef.current);
//           pingIntervalRef.current = null;
//         }
//         if (event.code !== 1000) {
//           console.log("Attempting to reconnect WebSocket...");
//           reconnectTimeoutRef.current = window.setTimeout(() => {
//             connectWebSocket();
//           }, 3000);
//         }
//       };

//       socket.onerror = (error) => {
//         console.error("WebSocket error:", error);
//         isConnectingRef.current = false;
//       };

//     } catch (error) {
//       console.error("Error creating WebSocket connection:", error);
//       isConnectingRef.current = false;
//       reconnectTimeoutRef.current = window.setTimeout(() => {
//         connectWebSocket();
//       }, 5000);
//     }
//   };

//   const disconnectWebSocket = () => {
//     if (reconnectTimeoutRef.current) {
//       clearTimeout(reconnectTimeoutRef.current);
//       reconnectTimeoutRef.current = null;
//     }
//     if (pingIntervalRef.current) {
//       clearInterval(pingIntervalRef.current);
//       pingIntervalRef.current = null;
//     }
//     if (socketRef.current) {
//       socketRef.current.close(1000, "Component unmounting");
//       socketRef.current = null;
//     }

//     isConnectingRef.current = false;
//   };

//   const fetchLiveKitToken = async (meetingIdParam: string): Promise<string | null> => {
//     const userData = localStorage.getItem("user");
//     if (!userData) {
//       console.error("No user data found in localStorage");
//       return null;
//     }

//     try {
//       const parsedUserData = JSON.parse(userData);
//       const bearerToken = parsedUserData.token || "";
      
//       if (!bearerToken) {
//         console.error("No bearer token found in user data");
//         return null;
//       }

//       return await getLiveKitTokenFromBackend(bearerToken, meetingIdParam);
//     } catch (error) {
//       console.error("Error fetching LiveKit token:", error);
//       return null;
//     }
//   };

//   useEffect(() => {
//     const initializeMeeting = async () => {
//       try {
//         console.log("🎯 Initializing meeting...");

//         // Always fetch myclassdetails to get meeting_source_id
//         console.log("📡 Fetching myclassdetails...");
//         const fetchedData = await fetchMyClassDetails();
        
//         if (!fetchedData) {
//           throw new Error("Failed to fetch myclassdetails");
//         }

//         const liveClassDetails = fetchedData.liveClassDetails;
        
//         if (!liveClassDetails) {
//           throw new Error("No liveClassDetails found");
//         }

//         const apiMeetingId = liveClassDetails.meeting_id;
//         console.log("📌 Meeting ID from API:", apiMeetingId);
//         setMeetingId(apiMeetingId);
        
//         const apiMeetingSourceId = liveClassDetails.meeting_source_id;
//         console.log("📌 Meeting Source ID from API:", apiMeetingSourceId);
//         setMeetingSourceId(apiMeetingSourceId);
        
//         setSubTopics(liveClassDetails.my_sub_topic_list || []);
//         console.log("📌 Subtopics from API:", liveClassDetails.my_sub_topic_list || []);
        
//         if (apiMeetingSourceId === 0) {
//           console.log("🎯 Using Dyte for meeting (meeting_source_id: 0)");
          
//           const dyteToken = liveClassDetails.token;
//           if (dyteToken) {
//             console.log("✅ Dyte token from API:", dyteToken);
            
//             try {
//               const meetingInstance = await initDyteClient({
//                 authToken: dyteToken,
//                 defaults: { audio: true, video: true },
//               });

//               if (!meetingInstance) throw new Error("Failed to init Dyte client");

//               await meetingInstance.join();
//               setMeeting(meetingInstance);
//               console.log("✅ Dyte meeting initialized successfully");
//             } catch (error) {
//               console.error("❌ Error initializing Dyte meeting:", error);
//             }
//           } else {
//             console.error("❌ No token found for Dyte meeting");
//           }
//         } else if (apiMeetingSourceId === 1) {
//           console.log("🎯 Using LiveKit for meeting (meeting_source_id: 1)");
          
//           // Always fetch LiveKit token from the backend API
//           // Pass the meetingId directly instead of using state
//           const token = await fetchLiveKitToken(apiMeetingId);
//           if (token) {
//             setLkToken(token);
//           } else {
//             console.error("❌ Failed to get LiveKit token from backend");
//           }
//         } else {
//           console.error("❌ Unknown meeting_source_id:", apiMeetingSourceId);
//         }
//       } catch (err) {
//         console.error("❌ Error initializing meeting:", err);
//       } finally {
//         setInitializing(false);
//         setLoading(false);
//       }
//     };

//     initializeMeeting();
//   }, []); // Remove dependencies to run only once

//   useEffect(() => {
//     if (meetingId) {
//       connectWebSocket();
//     }
//     return () => {
//       disconnectWebSocket();
//     };
//   }, [meetingId]);

//   const handleLiveKitError = async () => {
//     console.log("🔄 LiveKit connection failed, attempting to get new token...");
    
//     if (!meetingId) {
//       console.error("No meeting ID available for LiveKit token request");
//       return;
//     }
    
//     const token = await fetchLiveKitToken(meetingId);
//     if (token) {
//       setLkToken(token);
//       console.log("✅ Updated LiveKit token from backend");
//     }
//   };

//   const handleSubTopicClick = (sub: any) => {
//     history.push('/doubt-class', { 
//       subclassInfo: {
//         meetingId: sub.meeting_id,
//         meeting_source_id: classInfo.meeting_source_id,
//         token: sub.token,
//         sub_topic: sub.id
//       }
//     });
//   };

//   if (initializing) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             INITIALIZING...
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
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
  
//   if (meetingSourceId === 0 && (!meeting || !dyteClient)) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
//             LOADING DYTE
//           </div>
//         </div>
//       </div>
//     );
//   }
  
//   if (meetingSourceId === 1 && !lkToken) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-transparent">
//         <div className="text-center p-8 max-w-[90%] w-[400px]">
//           <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
//             <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
//             <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
//               <img src={logo} alt="Loader Logo" className="w-[80%] h-[80%] object-contain" />
//             </div>
//           </div>
//           <div className="text-blue-400 font-medium mt-5">
//             GENERATING LIVEKIT TOKEN...
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const MainMeetingInterface = () => (
//     <div className="md:mt-10 mb-20 md:mb-0">
//       {meetingSourceId === 1 ? (
//         <div className="h-screen w-full flex bg-transparent relative">
//           <div
//             className={`h-full transition-all duration-300 ${
//               showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//             }`}
//           >
//             <div data-lk-theme="default" className="h-full">
//               <LiveKitRoom
//                 video={true}
//                 audio={true}
//                 token={lkToken}
//                 serverUrl={LIVEKIT_SERVER_URL}
//                 onDisconnected={() => {
//                   console.log("Disconnected from LiveKit room");
//                   handleLiveKitError();
//                 }}
//                 onError={(error) => {
//                   console.error("LiveKit connection error:", error);
//                   handleLiveKitError();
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
          
//           {!showSidebar && isPaused && (
//             <button
//               onClick={() => setShowSidebar(true)}
//               className="absolute right-9 bottom-20"
//               aria-label="Open meeting info"
//             >
//               <FileText className="text-white" size={28} />
//             </button>
//           )}
          
//           {isPaused && showSidebar && (
//             <div
//               className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//               style={{ height: `calc(100% - 0px)` }}
//             >
//               <div className="flex justify-between items-start mb-4">
//                 <div>
//                   <h2 className="text-lg font-bold">Meeting Paused</h2>
//                   <p></p>
//                   <p className="mt-4 text-sm">
                    
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowSidebar(false)}
//                   className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                   aria-label="Close sidebar"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//               <div className="flex flex-col gap-2">
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => history.push("/queue")}
//                 >
//                   <List size={20} />
//                   Practice Section
//                 </button>
//                 <button
//                   className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                   onClick={() => setShowSubTopics(!showSubTopics)}
//                 >
//                   <HelpCircle size={20} />
//                   Ask Doubt
//                 </button>

//                 {showSubTopics && (
//                   <div className="ml-6 flex flex-col gap-1 mt-1">
//                     {subTopics.length > 0 ? (
//                       subTopics.map((sub) => (
//                         <button
//                           key={sub.sub_topic_id}
//                           className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                           onClick={() => handleSubTopicClick(sub)}
//                         >
//                           {sub.sub_topic_name}
//                         </button>
//                       ))
//                     ) : (
//                       <p className="text-sm text-gray-500">
//                         No subtopics available
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       ) : (
//         <DyteProvider value={meeting}>
//           <DyteUiProvider>
//             <div className="h-screen w-full flex bg-transparent relative">
//               <div
//                 className={`h-full transition-all duration-300 ${
//                   showSidebar ? "w-[calc(100%-384px)]" : "w-full"
//                 }`}
//               >
//                 <DyteMeeting mode="fill" meeting={dyteClient} />
//               </div>
              
//               {!showSidebar && isPaused && (
//                 <button
//                   onClick={() => setShowSidebar(true)}
//                   className="absolute right-9 bottom-20"
//                   aria-label="Open meeting info"
//                 >
//                   <FileText className="text-white" size={28} />
//                 </button>
//               )}
              
//               {isPaused && showSidebar && (
//                 <div
//                   className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col"
//                   style={{ height: `calc(100% - 0px)` }}
//                 >
//                   <div className="flex justify-between items-start mb-4">
//                     <div>
//                       <h2 className="text-lg font-bold">Meeting Paused</h2>
//                       <p></p>
//                       <p className="mt-4 text-sm">
                        
//                       </p>
//                     </div>
//                     <button
//                       onClick={() => setShowSidebar(false)}
//                       className="p-1 rounded-full hover:bg-gray-200 transition-colors"
//                       aria-label="Close sidebar"
//                     >
//                       <X size={20} />
//                     </button>
//                   </div>
//                   <div className="flex flex-col gap-2">
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => history.push("/queue")}
//                     >
//                       <List size={20} />
//                       Practice Section
//                     </button>
//                     <button
//                       className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
//                       onClick={() => setShowSubTopics(!showSubTopics)}
//                     >
//                       <HelpCircle size={20} />
//                       Ask Doubt
//                     </button>

//                     {showSubTopics && (
//                       <div className="ml-6 flex flex-col gap-1 mt-1">
//                         {subTopics.length > 0 ? (
//                           subTopics.map((sub) => (
//                             <button
//                               key={sub.sub_topic_id}
//                               className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
//                               onClick={() => handleSubTopicClick(sub)}
//                             >
//                               {sub.sub_topic_name}
//                             </button>
//                           ))
//                         ) : (
//                           <p className="text-sm text-gray-500">
//                             No subtopics available
//                           </p>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </DyteUiProvider>
//         </DyteProvider>
//       )}
//     </div>
//   );

//   return <MainMeetingInterface />;
// };

// export default UnifiedMeetingPage;




















// import { useState, useEffect } from "react";
// import { LiveKitRoom, VideoConference } from "@livekit/components-react";
// import "@livekit/components-styles";
// import axios from "axios";

// export default function MeetingRoom() {
//   const meetingId = "cmjez8k0700zmtl1qggyhleeo";

//   const authToken =
//     "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtamt1N2FrMDAyMW10bDFxNjFmZmQxbjAiLCJpYXQiOjE3NjcxMjA3NDcsImV4cCI6MTc2NzIwNzE0N30.Z2_1_MDrcjsURNrAqHQG8VeS0Qq3PG8kWje1Pzp5wzs";

//   const [lkToken, setLkToken] = useState("");
//   const [error, setError] = useState("");

//   const serverUrl = import.meta.env.VITE_LIVEKIT_URL;
//   useEffect(() => {
//     const fetchToken = async () => {
//       try {
//         const response = await axios.post(
//           "https://livekitbackend.hawc.in/api/livekit/token",
//           { meetingId },
//           {
//             headers: {
//               Authorization: `Bearer ${authToken}`,
//               "Content-Type": "application/json",
//             },
//           }
//         );

//         setLkToken(response.data.token);
//       } catch (err) {
//         console.error("Failed to fetch LiveKit token", err);
//         setError("Could not join the room. Token invalid or expired.");
//       }
//     };

//     fetchToken();
//   }, []);
//   if (error) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
//         <p className="text-red-500">{error}</p>
//       </div>
//     );
//   }
//   if (!lkToken) {
//     return (
//       <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
//         <p>Loading and joining room...</p>
//       </div>
//     );
//   }
//   return (
//     <div data-lk-theme="default" style={{ height: "100vh" }}>
//       <LiveKitRoom
//         video
//         audio
//         token={lkToken}
//         serverUrl={serverUrl}
//         onDisconnected={() => {
//           window.location.href = "/";
//         }}
//       >
//         <VideoConference />
//       </LiveKitRoom>
//     </div>
//   );
// }



















"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useDyteClient, DyteProvider } from "@dytesdk/react-web-core";
import { DyteUiProvider, DyteMeeting } from "@dytesdk/react-ui-kit";
import { X, FileText, HelpCircle, List } from "lucide-react";
import { useHistory, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

// LiveKit imports
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";

interface ClassInfo {
  id: number;
  subject: string;
  topic: string;
  longTopic: string;
  time: string;
  date: string;
  description: string;
  image: string;
  videoUrl: string;
  language: string;
  meetingId: string;
  meeting_source_id: number;
  token: string | string[];
}

interface LocationState {
  classInfo: ClassInfo;
}

interface LiveKitTokenResponse {
  token: string;
}

interface SubTopic {
  id: number;
  sub_topic_id: number;
  sub_topic_name: string;
  meeting_id: string;
  token: string;
}

const UnifiedMeetingPage: React.FC = () => {
  const [meeting, setMeeting] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [dyteClient, initDyteClient] = useDyteClient();

  const [showSubTopics, setShowSubTopics] = useState(false);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [lkToken, setLkToken] = useState<string>("");
  const [meetingSourceId, setMeetingSourceId] = useState<number>(0);

  const LIVEKIT_SERVER_URL = import.meta.env.VITE_LIVEKIT_URL || "";

  const socketRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isConnectingRef = useRef<boolean>(false);
  const history = useHistory();
  const location = useLocation();
  const locationState = location.state as LocationState;
  const classInfo = locationState?.classInfo;

  useEffect(() => {
    if (!classInfo) {
      console.error("No class info provided in navigation state");
      setLoading(false);
    } else {
      console.log("📦 Class Info:", classInfo);
    }
  }, [classInfo]);
  const getLiveKitTokenFromBackend = React.useCallback(async (authToken: string, meetingId: string): Promise<string | null> => {
    try {
      console.log("🔑 Getting LiveKit token from backend API...");
      const response = await axios.post<LiveKitTokenResponse>(
        "https://livekitbackend.hawc.in/api/livekit/token",
        { meetingId },
        {
          headers: {
            Authorization: `Bearer ${authToken}`
          }
        }
      );

      console.log("✅ LiveKit backend API response:", response.data);

      if (response.data?.token) {
        return response.data.token;
      } else {
        console.error("❌ No token found in LiveKit backend response");
        return null;
      }
    } catch (err) {
      console.error("❌ Failed to get LiveKit token from backend:", err);
      return null;
    }
  }, []);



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

      const socket = new WebSocket("wss://livesocket.hawc.in");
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

          if ((data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) || data.type === "PAUSE_STATE") {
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
  const handleLiveKitError = async () => {
    console.log("🔄 LiveKit connection failed, attempting to get token from backend...");

    const userData = localStorage.getItem("user");
    if (!userData) return;

    try {
      const parsedUserData = JSON.parse(userData);
      const bearerToken = parsedUserData.token || "";
      if (!bearerToken || !classInfo?.id) return;

      const res = await axios.get(
        `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
        { headers: { Authorization: `Bearer ${bearerToken}` } }
      );

      if (res.data?.success) {
        const liveClassDetails = res.data?.data?.liveClassDetails;
        const myClassDetailsToken = liveClassDetails?.token;
        const currentMeetingId = liveClassDetails?.meeting_id || classInfo.meetingId;

        if (myClassDetailsToken) {
          const backendToken = await getLiveKitTokenFromBackend(myClassDetailsToken, currentMeetingId);
          if (backendToken) {
            setLkToken(backendToken);
            console.log("✅ Updated LiveKit token from backend");
          }
        }
      }
    } catch (e) {
      console.error("Error handling LiveKit error:", e);
    }
  };
  useEffect(() => {
    if (!classInfo) return; 

    const generateDyteToken = async (bearerToken: string): Promise<string | null> => {
      if (!classInfo) return null;
      try {
        const requestBody = {
          live_class_id: classInfo.id,
          meeting_id: classInfo.meetingId,
          meeting_type: 1,
          preset: "webinar_viewer"
        };

        console.log("Request body for Dyte token API:", requestBody);

        const response = await axios.post(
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

        if (response.data?.response?.token) {
          return response.data.response.token;
        } else {
          console.error("No token found in Dyte API response");
          return null;
        }
      } catch (error) {
        console.error("Error generating Dyte token:", error);
        return null;
      }
    };

    const fetchMeetingAndSubTopics = async () => {
      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";

        if (userData) {
          try {
            const parsedUserData = JSON.parse(userData);
            bearerToken = parsedUserData.token || "";
          } catch (error) {
            console.error("Error parsing user data:", error);
          }
        }

        if (!bearerToken) {
          console.error("No bearer token found in localStorage");
          setLoading(false);
          return;
        }

        console.log("📡 Fetching data from myclassdetails API...");
        const res = await axios.get(
          `https://lms.hawc.in/api/student/myclassdetails?live_class_id=${classInfo.id}`,
          { headers: { Authorization: `Bearer ${bearerToken}` } }
        );

        console.log("✅ API response for myclassdetails:", res.data);

        if (res.data?.success) {
          const liveClassDetails = res.data?.data?.liveClassDetails;

          if (liveClassDetails) {
            const apiMeetingId = liveClassDetails.meeting_id;
            setMeetingId(apiMeetingId);

            const apiMeetingSourceId = liveClassDetails.meeting_source_id;
            setMeetingSourceId(apiMeetingSourceId);

            setSubTopics(liveClassDetails.my_sub_topic_list || []);

            let apiToken = liveClassDetails.token;
            console.log("📌 Meeting Source ID:", apiMeetingSourceId);

            if (apiMeetingSourceId === 0) {
              if (!apiToken) {
                console.log("⚠️ No Dyte token in myclassdetails, generating one...");
                apiToken = await generateDyteToken(bearerToken);
              }

              if (apiToken) {
                console.log("✅ Initializing Dyte with token");
                const meetingInstance = await initDyteClient({
                  authToken: apiToken,
                  defaults: { audio: true, video: true },
                });

                if (meetingInstance) {
                  await meetingInstance.join();
                  setMeeting(meetingInstance);
                }
              } else {
                console.error("❌ Failed to obtain or generate Dyte token");
              }

            } else if (apiMeetingSourceId === 1) {
              if (apiToken) {
                console.log("✅ Token found for LiveKit logic");
                const backendToken = await getLiveKitTokenFromBackend(apiToken, apiMeetingId);
                if (backendToken) {
                  setLkToken(backendToken);
                } else {
                  setLkToken(apiToken);
                }
              } else {
                console.error("❌ No token found in API response for LiveKit");
                const backendToken = await getLiveKitTokenFromBackend(bearerToken, apiMeetingId);
                if (backendToken) {
                  setLkToken(backendToken);
                }
              }
            } else {
              console.error("❌ Unknown meeting_source_id:", apiMeetingSourceId);
            }
          } else {
            console.error("❌ No liveClassDetails found in API response");
          }
        } else {
          console.error("❌ API call not successful");
        }
      } catch (err) {
        console.error("❌ Error fetching meeting or sub-topics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetingAndSubTopics();
  }, [classInfo, initDyteClient, getLiveKitTokenFromBackend]);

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
      subclassInfo: {
        meetingId: sub.meeting_id,
        meeting_source_id: classInfo?.meeting_source_id,
        token: sub.token,
        sub_topic: sub.id
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent ">
        <div className="text-center p-8 max-w-[90%] w-[400px] ">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
            LOADING
          </div>
        </div>
      </div>
    );
  }
  if (meetingSourceId === 0 && (!meeting || !dyteClient)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent ">
        <div className="text-center p-8 max-w-[90%] w-[400px] ">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5 tracking-widest animate-pulse">
            LOADING DYTE
          </div>
        </div>
      </div>
    );
  }

  if (meetingSourceId === 1 && !lkToken) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-transparent">
        <div className="text-center p-8 max-w-[90%] w-[400px]">
          <div className="relative mx-auto mb-8 w-[150px] h-[150px]">
            <div className="absolute top-0 left-0 w-full h-full rounded-full border-10 border-t-10 border-blue-400 border-opacity-20 animate-spinLoader"></div>
            <div className="absolute top-1/2 left-1/2 w-[70px] h-[70px] rounded-full bg-white flex items-center justify-center -translate-x-1/2 -translate-y-1/2 overflow-hidden">
              <img src={logo} alt="Loader" className="w-[80%] h-[80%] object-contain" />
            </div>
          </div>
          <div className="text-blue-400 font-medium mt-5">
            CONNECTING TO LIVE CLASS...
          </div>
        </div>
      </div>
    );
  }
  const Sidebar = () => (
    <div
      className="w-96 bg-[#141414] text-white p-4 shadow-xl flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-lg font-bold">Meeting Paused</h2>
          <p className="mt-4 text-sm">The instructor has paused the class to answer doubts or break.</p>
        </div>
        <button
          onClick={() => setShowSidebar(false)}
          className="p-1 rounded-full hover:bg-gray-200 hover:text-black transition-colors"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <button
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
          onClick={() => history.push("/queue")}
        >
          <List size={20} />
          Practice Section
        </button>
        <button
          className="flex items-center gap-2 p-2 rounded hover:bg-gray-100 hover:text-black"
          onClick={() => setShowSubTopics(!showSubTopics)}
        >
          <HelpCircle size={20} />
          Ask Doubt
        </button>

        {showSubTopics && (
          <div className="ml-6 flex flex-col gap-1 mt-1">
            {subTopics.length > 0 ? (
              subTopics.map((sub) => (
                <button
                  key={sub.sub_topic_id}
                  className="text-sm text-left p-1 rounded hover:bg-gray-200 hover:text-black"
                  onClick={() => handleSubTopicClick(sub)}
                >
                  {sub.sub_topic_name}
                </button>
              ))
            ) : (
              <p className="text-sm text-gray-500">
                No subtopics available
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="md:mt-10 mb-20 md:mb-0">
      {meetingSourceId === 1 ? (
        <div className="h-screen w-full flex bg-transparent relative">
          <div
            className={`h-full transition-all duration-300 ${showSidebar ? "w-[calc(100%-384px)]" : "w-full"
              }`}
          >
            <div data-lk-theme="default" className="h-full">
              <LiveKitRoom
                video={true}
                audio={true}
                token={lkToken}
                serverUrl={LIVEKIT_SERVER_URL}
                onDisconnected={() => {
                  console.log("Disconnected from LiveKit room");
                  handleLiveKitError();
                }}
                onError={(error) => {
                  console.error("LiveKit connection error:", error);
                  handleLiveKitError();
                }}
                options={{
                  adaptiveStream: true,
                  dynacast: true,
                  publishDefaults: { simulcast: true },
                }}
              >
                <VideoConference
                  chatMessageFormatter={(msg) => msg}
                />
              </LiveKitRoom>
            </div>
          </div>
          {!showSidebar && isPaused && (
            <button
              onClick={() => setShowSidebar(true)}
              className="absolute right-9 bottom-20 bg-black/50 p-2 rounded-full"
              aria-label="Open meeting info"
            >
              <FileText className="text-white" size={28} />
            </button>
          )}
          {isPaused && showSidebar && <Sidebar />}
        </div>
      ) : (
        <DyteProvider value={meeting}>
          <DyteUiProvider>
            <div className="h-screen w-full flex bg-transparent relative">
              <div
                className={`h-full transition-all duration-300 ${showSidebar ? "w-[calc(100%-384px)]" : "w-full"
                  }`}
              >
                <DyteMeeting mode="fill" meeting={dyteClient} />
              </div>

              {!showSidebar && isPaused && (
                <button
                  onClick={() => setShowSidebar(true)}
                  className="absolute right-9 bottom-20 bg-black/50 p-2 rounded-full"
                  aria-label="Open meeting info"
                >
                  <FileText className="text-white" size={28} />
                </button>
              )}

              {isPaused && showSidebar && <Sidebar />}
            </div>
          </DyteUiProvider>
        </DyteProvider>
      )}
    </div>
  );
};

export default UnifiedMeetingPage;