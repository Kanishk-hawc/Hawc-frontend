import { useState, useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";

interface TokenResponse {
  token: string;
}

export default function MeetingRoom() {
  const meetingId = "cmfpj64lu0009dxm48b5jfrw5"; 
  const authToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtZmk2cTRqNzAwMDZkeGtvdjVibncwMnoiLCJpYXQiOjE3NTgyMDYzNDMsImV4cCI6MTc1ODI5Mjc0M30.XBWtql7VaobDmZxsfnckWaLoVQr21ofFuWlKUDMjB38";

  const [lkToken, setLkToken] = useState<string>("");
  const [error, setError] = useState<string>("");
  const serverUrl = import.meta.env.VITE_LIVEKIT_URL;

  useEffect(() => {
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
  }, [meetingId]);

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
    <div data-lk-theme="default" className="h-screen">
      <LiveKitRoom
        video={true}
        audio={true}
        token={lkToken}
        serverUrl={serverUrl}
        onDisconnected={() => {
          window.location.href = "/";
        }}
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
}
