import { useState, useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";
import { X, FileText, HelpCircle, List } from "lucide-react";
import { useHistory, useLocation } from "react-router-dom";

interface TokenResponse {
  token: string;
}

interface Subtopic {
  sub_topic_id: string;
  sub_topic_name: string;
  meeting_id: string;
  token: string;
}

interface ClassInfo {
  id: string;
  subject: string;
  topic: string;
  time: string;
  date: string;
  description: string;
  image: string;
  videoUrl: string;
  language: string;
  meetingId: string;
  token: string;
}

interface LocationState {
  classInfo: ClassInfo;
}

export default function MeetingRoom() {
  const location = useLocation();
  const history = useHistory();
  
  const classInfo = (location.state as LocationState)?.classInfo;
  
  const meetingId = classInfo?.meetingId; 
  const authToken = classInfo?.token;

  const [lkToken, setLkToken] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isPaused, setIsPaused] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSubTopics, setShowSubTopics] = useState(false);
  const [subTopics, setSubTopics] = useState<Subtopic[]>([]);

  const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

  const mockSubTopics: Subtopic[] = [
    {
      sub_topic_id: "1",
      sub_topic_name: "Basic maths",
      meeting_id: "cmfpj64lu0009dxm48b5jfrw5",
      token: authToken,
    },
    {
      sub_topic_id: "2",
      sub_topic_name: "Components of mathematics",
      meeting_id: "cmfpj7ab6000ddxm49fqazude",
      token: authToken,
    },
  ];

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const response = await axios.post<TokenResponse>(
          `http://13.201.236.93:4000/api/livekit/token`,
          { meetingId },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        setLkToken(response.data.token);
        setSubTopics(mockSubTopics);
      } catch (err) {
        console.error("Failed to fetch LiveKit token", err);
        setError("Could not join the room. The link may be invalid or expired.");
      }
    };

    fetchToken();
  }, [meetingId, authToken]);

  useEffect(() => {
    if (!meetingId) return;

    const socket = new WebSocket("wss://livesocket.hawc.in");

    socket.onopen = () => {
      socket.send(
        JSON.stringify({
          type: "join_notification",
          meetingId: meetingId,
          userRole: "participant",
        })
      );
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "PAUSE_TOGGLE" && data.meetingId === meetingId) {
          setIsPaused(data.isPaused);
          if (data.isPaused) {
            setShowSidebar(true);
          } else {
            setShowSidebar(false); 
          }
        } else if (data.type === "PAUSE_STATE") {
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

    socket.onclose = () => console.log("WebSocket disconnected");
    return () => socket.close();
  }, [meetingId]);

  const handleSubTopicClick = (sub: Subtopic) => {
    console.log("Sub-topic clicked:", sub);
    history.push("/doubt-class", {
      meetingId: sub.meeting_id,
      token: sub.token,
      topic: sub.sub_topic_name,
    });
  };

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
    <div className="flex h-screen bg-gray-900 overflow-hidden mt-10">
      <div
        className={`h-full transition-all duration-300 ${
          showSidebar ? "w-4/5" : "w-full"
        }`}
        data-lk-theme="default"
      >
        <LiveKitRoom
          video={true}
          audio={true}
          token={lkToken}
          serverUrl={serverUrl}
          onDisconnected={() => {
            history.push("/");
          }}
        >
          <VideoConference />
        </LiveKitRoom>

        {isPaused && !showSidebar && (
          <button
            onClick={() => setShowSidebar(true)}
            className="absolute right-9 -bottom-16 bg-blue-600 p-3 rounded-full shadow-lg z-10"
            aria-label="Open meeting info"
          >
            <FileText className="text-white" size={20} />
          </button>
        )}
      </div>

      {isPaused && showSidebar && (
        <div className="w-1/5 bg-[#141414] text-white p-4 flex flex-col min-w-[250px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Meeting Paused</h2>
            <button
              onClick={() => setShowSidebar(false)}
              className="p-1 rounded-full hover:bg-gray-700 transition-colors"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <button
              className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition-colors"
              onClick={() => history.push("/quiz")}
            >
              <List size={20} />
              Quiz
            </button>
            <button
              className="flex items-center gap-2 p-2 rounded hover:bg-gray-700 transition-colors"
              onClick={() => setShowSubTopics(!showSubTopics)}
            >
              <HelpCircle size={20} />
              Doubt Section
            </button>

            {showSubTopics && (
              <div className="ml-4 flex flex-col gap-1 mt-1">
                {subTopics.length > 0 ? (
                  subTopics.map((sub) => (
                    <button
                      key={sub.sub_topic_id}
                      className="text-sm text-left p-2 rounded hover:bg-gray-700 transition-colors"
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
          <div className="flex-1 mt-4">
            <p className="text-sm">
              The meeting has been paused.
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Please wait until it is resumed.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}