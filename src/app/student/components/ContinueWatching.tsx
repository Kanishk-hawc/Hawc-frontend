import React, { useState, useEffect, useCallback } from "react";
import { useHistory } from "react-router-dom";
import api from "../../auth/api";
import { useAuth } from "../../auth/AuthContext";
import { LectureCard } from "../view/sidebar_pages/RecordedLectures";
import type { ApiTopic } from "../view/sidebar_pages/RecordedLectures";

interface ContinueWatchingProps {
  isDarkMode: boolean;
}

const ContinueWatching: React.FC<ContinueWatchingProps> = ({ isDarkMode }) => {
  const { isLoggedIn } = useAuth();
  const history = useHistory();
  const [watchHistory, setWatchHistory] = useState<ApiTopic[]>([]);

  useEffect(() => {
    if (!isLoggedIn) return;
    const fetchHistory = async () => {
      try {
        const res = await api.get("/api/student/history");
        if (res.data.status) {
          setWatchHistory(res.data.data || []);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchHistory();
  }, [isLoggedIn]);

  const handlePlay = useCallback((topic: ApiTopic, chapterName?: string) => {
    const name = topic.topic_name || topic.short_name || "";
    const videoUrl = topic.video || topic.video_url || null;
    history.push({
      pathname: `/course/${(chapterName || name).replace(/\s+/g, "-")}/video/${topic.topic_id || topic.id}`,
      state: { 
        subjectName: "Resume", 
        courseName: chapterName || name, 
        topicName: name, 
        description: topic.description, 
        videoUrl, 
        thumbnail: topic.thumbnail 
      },
    });
    api.post("/api/student/history/track", {
      topic_id: topic.topic_id || topic.id, 
      chapter_id: null, 
      subject_name: null,
    }).catch(() => {});
  }, [history]);

  if (watchHistory.length === 0) return null;

  return (
    <div className={`w-full px-4 md:px-10 mt-6 ${isDarkMode ? "text-white" : "text-black"}`}>
      <h3 className="text-lg font-bold mb-4">
        Continue Watching
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
        {watchHistory.map((t, idx) => (
          <LectureCard 
            key={t.id} 
            topic={t} 
            idx={idx} 
            isDarkMode={isDarkMode} 
            subjectName={null} 
            onPlay={handlePlay} 
          />
        ))}
      </div>
    </div>
  );
};

export default ContinueWatching;
