import { useState, useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";
import { useLocation, useHistory } from "react-router-dom";

interface TokenResponse {
  token: string;
}

interface LocationState {
  meetingId: string;
  token: string;
  topic?: string;
}

export default function DoubtClass() {
  const location = useLocation<LocationState>();
  const history = useHistory();

  const { meetingId, token: authToken } = location.state || {
    meetingId: "",
    token: "",
  };

  const [lkToken, setLkToken] = useState<string>("");
  const [error, setError] = useState<string>("");
  const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
    if (!meetingId || !authToken) {
      setError("Missing meeting details. Please go back and select a topic.");
      return;
    }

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

    fetchToken();
  }, [meetingId, authToken]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
        <h2 className="text-2xl font-bold mb-4 text-red-500">Error</h2>
        <p>{error}</p>
        <button
          className="mt-4 px-4 py-2 bg-blue-600 rounded"
          onClick={() => history.push("/")}
        >
          Go Home
        </button>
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
    <div data-lk-theme="default" className="h-screen mt-10">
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
    </div>
  );
}
