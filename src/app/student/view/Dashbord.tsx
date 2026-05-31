import React, { useState } from "react";
import LiveClass from "../components/LiveClass";
import Recommendations from "../components/Recommendations";
import ContinueWatching from "../components/ContinueWatching";
import SubjectTopic from "../components/SubjectTopic";
import { useAuth } from "../../auth/AuthContext";

interface HomeProps {
  isDarkMode: boolean;
}

const Home: React.FC<HomeProps> = ({ isDarkMode }) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | number | null>(null);

  const { isLoggedIn } = useAuth();

  return (
    <div className="w-full overflow-x-hidden">
      <LiveClass
        isDarkMode={isDarkMode}
        selectedSubjectId={selectedSubjectId} 
        onSubjectSelect={(id) => setSelectedSubjectId(id)}
      />
      <ContinueWatching isDarkMode={isDarkMode} />
      <Recommendations isDarkMode={isDarkMode} />
      {!isLoggedIn && (
        <SubjectTopic
          selectedSubjectId={selectedSubjectId}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

export default Home;
