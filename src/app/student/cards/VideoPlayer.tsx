import React from "react";
import { useLocation, useHistory } from "react-router-dom";

interface VideoPlayerProps {
  url?: string;
}

interface LocationState {
  videoUrl: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = () => {
  const location = useLocation<LocationState>();
  const history = useHistory();
  const videoUrl = location.state?.videoUrl;

  if (!videoUrl) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white">
        <p>No video URL provided. <button className="text-blue-500 ml-2 hover:underline" onClick={() => history.goBack()}>Go back</button></p>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 w-screen h-screen bg-black z-[9999] flex items-center justify-center">
      <button 
        className="absolute top-4 left-4 z-[10000] bg-black/60 text-white px-4 py-2 rounded-md hover:bg-black/90 transition border border-white/20"
        onClick={() => history.goBack()}
      >
        &larr; Back
      </button>
      <div className="w-full h-full max-h-screen flex items-center justify-center p-4">
        <video 
          className="w-full max-w-5xl h-auto max-h-[85vh] aspect-video rounded-xl shadow-2xl border border-white/10"
          controls
          autoPlay
          src={videoUrl}
          controlsList="nodownload"
          playsInline
        />
      </div>
    </div>
  );
};

export default VideoPlayer;