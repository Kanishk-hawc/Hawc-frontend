// import React, { useState, useEffect } from "react";
// import { BrowserRouter as Router, Route, Switch, Redirect } from "react-router-dom";
// import { AuthProvider, useAuth } from "../auth/AuthContext";
// import LecturerHeader from "./view/Header";
// import LecturerDashboard from "./view/Dashboard";
// import LecturerCourses from "./view/Courses";
// import LecturerSchedule from "./view/Schedule"; 
// import LecturerStudents from "./view/Students";
// import DyteMain from "./view/components/dyte_main";
// import DyteJr from "./view/components/dyte_jr"
// import ProfilePage from "./view/Profile";
// import MainJrClass from "./view/components/main_jr_dyte";


// const LecturerAppContent: React.FC = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [isDarkMode, setIsDarkMode] = useState(false);
//   const {  } = useAuth();

//   useEffect(() => {
//     if (isDarkMode) {
//       document.documentElement.classList.add('dark');
//     } else {
//       document.documentElement.classList.remove('dark');
//     }
//   }, [isDarkMode]);

//   const toggleTheme = () => {
//     setIsDarkMode(!isDarkMode);
//   };

//   return (
//     <div className={`min-h-screen ${isDarkMode ? "bg-[radial-gradient(circle,_rgba(26,_92,_173,_1)_0%,_rgba(2,_8,_41,_1)_100%)]" : "bg-white"} transition-colors duration-300`}>
//       <LecturerHeader 
//         sidebarOpen={sidebarOpen} 
//         setSidebarOpen={setSidebarOpen}
//         isDarkMode={isDarkMode}
//         toggleTheme={toggleTheme}
//       />
//       <div className="flex pt-14">
//         <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? "md:ml-72" : "md:ml-8"}`}>
//           <div className=" mx-auto  px-4 md:px-6">
//             <Switch>
//               <Route exact path="/" render={() => <Redirect to="/lecturer" />} />
//               <Route exact path="/lecturer">
//                 <LecturerDashboard  />
//               </Route>
//               <Route path="/courses">
//                 <LecturerCourses  />
//               </Route>
//               <Route path="/schedule">
//                 <LecturerSchedule  />
//               </Route>
//               <Route path="/students">
//                 <LecturerStudents />
//               </Route>
//               <Route path="/live">
//                 <DyteMain />
//               </Route>
//               <Route path="/live-doubt">
//                 <DyteJr />
//               </Route>
//               <Route path="/profile">
//                 <ProfilePage isDarkMode={isDarkMode} />
//               </Route>
//               <Route path="/main_jr_class">
//                 <MainJrClass />
//               </Route>
//             </Switch>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// };

// const LecturerApp: React.FC = () => {
//   return (
//     <AuthProvider>
//       <Router>
//         <LecturerAppContent />
//       </Router>
//     </AuthProvider>
//   );
// };

// export default LecturerApp;



















import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Route, Switch, Redirect } from "react-router-dom";
import { AuthProvider, useAuth } from "../auth/AuthContext";
import LecturerHeader from "./view/Header";
import LecturerDashboard from "./view/Dashboard";
import LecturerCourses from "./view/Courses";
import LecturerSchedule from "./view/Schedule";
import LecturerStudents from "./view/Students";
import DyteMain from "./view/components/dyte_main";
import DyteJr from "./view/components/dyte_jr"
import ProfilePage from "./view/Profile";
import MainJrClass from "./view/components/main_jr_dyte";
import CompletedClasses from "./view/CompletedClasses";
import axios from "axios";
import VideoPlayer from "../student/cards/VideoPlayer";

interface LiveClass {
  id: number;
  topic_id?: number;
  sub_topic_id?: number;
  staff_user_id: number;
  short_name: string;
  long_name: string;
  description: string;
  image_url: string | null;
  live_lecture_url: string | null;
  start_date: string;
  end_date: string;
  duration: number;
  lecture_type: string | null;
  tags: string | null;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  meeting_id: string;
  token: string | string[];
  main_meetingId: string;
  preset?: string;
  topic_short_name?: string;
  topic_long_name?: string;
}

interface ApiResponse {
  success?: boolean;
  status?: boolean;
  data?: {
    liveClasses?: LiveClass[];
  } | any;
  liveClasses?: LiveClass[];
  message?: string;
}

const LecturerAppContent: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [upcomingClass, setUpcomingClass] = useState<LiveClass | null>(null);
  const [showPauseNotification, setShowPauseNotification] = useState(false);
  const [showResumeNotification, setShowResumeNotification] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const isConnectingRef = useRef(false);
  const notificationTimeoutRef = useRef<number | null>(null);
  const resumeNotificationTimeoutRef = useRef<number | null>(null);
  const hasReceivedFirstMessage = useRef(false);

  const { } = useAuth();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const fetchUserDataAndClasses = async () => {
      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";
        let role = "";

        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            bearerToken = parsed.token || "";
            role = parsed.role || "";
            setUserRole(role);
          } catch (err) {
            console.error("Error parsing user data:", err);
          }
        }
        const normalizedRole = role.toLowerCase();
        if (!bearerToken || (normalizedRole !== "jr_lecturer" && normalizedRole !== "teacher" && normalizedRole !== "main_lecturer")) return;
        const apiUrl = (role === "jr_lecturer") 
          ? `${import.meta.env.VITE_API_URL}/api/staff/mydoubtclasses`
          : `${import.meta.env.VITE_API_URL}/api/staff/myclasses`;
        const response = await axios.get<ApiResponse>(apiUrl, {
          headers: { Authorization: `Bearer ${bearerToken}` },
        });

        if (response.data.success) {
          const now = new Date();
          const upcomingClasses = (response.data.data?.liveClasses || [])
            .filter((liveClass: LiveClass) => new Date(liveClass.end_date) > now)
            .sort((a: LiveClass, b: LiveClass) => {
              return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
            });

          setUpcomingClass(upcomingClasses.length > 0 ? upcomingClasses[0] : null);
        }
      } catch (err) {
        console.error("Error fetching live classes:", err);
      }
    };

    fetchUserDataAndClasses();
  }, []);

  const showPauseAlert = () => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    setShowPauseNotification(true);

    notificationTimeoutRef.current = window.setTimeout(() => {
      setShowPauseNotification(false);
    }, 5000);
  };

  const showResumeAlert = () => {
    if (resumeNotificationTimeoutRef.current) {
      clearTimeout(resumeNotificationTimeoutRef.current);
    }
    setShowResumeNotification(true);

    resumeNotificationTimeoutRef.current = window.setTimeout(() => {
      setShowResumeNotification(false);
    }, 5000);
  };

  const closePauseNotification = () => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    setShowPauseNotification(false);
  };

  const closeResumeNotification = () => {
    if (resumeNotificationTimeoutRef.current) {
      clearTimeout(resumeNotificationTimeoutRef.current);
    }
    setShowResumeNotification(false);
  };

  const connectWebSocket = () => {
    const normalizedRole = userRole.toLowerCase();
    if ((normalizedRole !== "jr_lecturer" && normalizedRole !== "teacher" && normalizedRole !== "main_lecturer") || isConnectingRef.current || !upcomingClass) return;

    isConnectingRef.current = true;
    const meetingId = upcomingClass.main_meetingId;

    try {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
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

          if (data.type === "PONG") {
            return;
          }

          console.log("WebSocket message received:", data);
          if (!hasReceivedFirstMessage.current) {
            hasReceivedFirstMessage.current = true;
            console.log("First WebSocket message received, skipping notification");
            return;
          }

          if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
            console.log("PAUSE_TOGGLE received - Paused:", data.isPaused);
            if (data.isPaused) {
              showPauseAlert();
            } else {
              showResumeAlert();
            }
          } else if (data.type === "PAUSE_STATE") {
            if (data.isPaused) {
              showPauseAlert();
            } else {
              showResumeAlert();
            }
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      };

      socket.onerror = (error) => {
        console.error("WebSocket error:", error);
        isConnectingRef.current = false;
      };

      socket.onclose = (event) => {
        console.log("WebSocket connection closed:", event.code, event.reason);
        isConnectingRef.current = false;
        hasReceivedFirstMessage.current = false;
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
        }
      };

    } catch (error) {
      console.error("Error creating WebSocket connection:", error);
      isConnectingRef.current = false;
    }
  };

  const disconnectWebSocket = () => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
      notificationTimeoutRef.current = null;
    }
    if (resumeNotificationTimeoutRef.current) {
      clearTimeout(resumeNotificationTimeoutRef.current);
      resumeNotificationTimeoutRef.current = null;
    }
    isConnectingRef.current = false;
    hasReceivedFirstMessage.current = false;
  };

  useEffect(() => {
    const normalizedRole = userRole.toLowerCase();
    if ((normalizedRole === "jr_lecturer" || normalizedRole === "teacher" || normalizedRole === "main_lecturer") && upcomingClass) {
      connectWebSocket();
    }

    return () => {
      disconnectWebSocket();
    };
  }, [userRole, upcomingClass]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? "bg-dark-gradient" : "bg-white"} transition-colors duration-300`}>
      {showPauseNotification && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg max-w-sm border-l-4 border-green-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div>
                  <h3 className="font-bold text-sm">Meeting Paused</h3>
                  <p className="text-xs mt-1 opacity-90">
                    Students are joining the doubt section
                  </p>
                </div>
              </div>
              <button
                onClick={closePauseNotification}
                className="relative ml-4 text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {showResumeNotification && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div className="bg-blue-500 text-white px-6 py-4 rounded-lg shadow-lg max-w-sm border-l-4 border-blue-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div>
                  <h3 className="font-bold text-sm">Meeting Resumed</h3>
                  <p className="text-xs mt-1 opacity-90">
                    Students should go to the main meeting
                  </p>
                </div>
              </div>
              <button
                onClick={closeResumeNotification}
                className="ml-4 text-white hover:text-gray-200 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <LecturerHeader
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
      />
      <div className="flex pt-14">
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? "md:ml-96" : "md:ml-14"}`}>
          <div className=" mx-auto  px-4 md:px-6">
            <Switch>
              <Route exact path="/" render={() => <Redirect to="/lecturer" />} />
              <Route exact path="/lecturer">
                <LecturerDashboard />
              </Route>
              <Route path="/courses">
                <LecturerCourses activeTab="live" />
              </Route>
              <Route path="/live-recordings">
                <LecturerCourses activeTab="live_recordings" />
              </Route>
              <Route path="/recorded-lectures">
                <LecturerCourses activeTab="recorded" />
              </Route>
              <Route path="/manage-videos">
                <LecturerCourses activeTab="manage" />
              </Route>
              <Route path="/schedule">
                <LecturerSchedule />
              </Route>
              <Route path="/students">
                <LecturerStudents />
              </Route>
              <Route path="/live">
                <DyteMain />
              </Route>
              <Route path="/live-doubt">
                <DyteJr />
              </Route>
              <Route path="/profile">
                <ProfilePage isDarkMode={isDarkMode} />
              </Route>
              <Route path="/main_jr_class">
                <MainJrClass />
              </Route>
              <Route path="/completed-classes">
                <CompletedClasses />
              </Route>
              <Route path="/play">
                <VideoPlayer />
              </Route>
            </Switch>
          </div>
        </main>
      </div>
    </div>
  );
};

const LecturerApp: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <LecturerAppContent />
      </Router>
    </AuthProvider>
  );
};

export default LecturerApp;