
import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import axios from "axios";
// import { FaCalendarAlt, FaClock } from "react-icons/fa";

interface LiveClass {
  id: number;
  sub_topic_id: number;
  staff_user_id: number;
  short_name: string;
  long_name: string;
  description: string;
  image_url: string | null;
  live_lecture_url: string | null;
  meeting_id: string;
  start_date: string;
  end_date: string;
  duration: number;
  lecture_type: number;
  tags: string | null;
  is_active: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  main_meetingId: string;
  main_id: number;
  main_class_starting_date: string;
  main_class_ending_date: string;
  token: string;
  preset: string;
  main_meeting_short_name: string;
  main_preset: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    liveClasses: LiveClass[];
  };
}

const MainJrClass: React.FC = () => {
  const history = useHistory();
  const [upcomingClasses, setUpcomingClasses] = useState<LiveClass[]>([]);
  const [, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDoubtClasses();
  }, []);

  const fetchDoubtClasses = async () => {
    try {
      const userData = localStorage.getItem("user");
      let bearerToken = "";

      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          bearerToken = parsed.token || "";
        } catch (err) {
          console.error("Error parsing user data:", err);
          setError("Error parsing user data");
          setLoading(false);
          return;
        }
      }

      if (!bearerToken) {
        setError("No bearer token found");
        setLoading(false);
        return;
      }

      const apiUrl = `${import.meta.env.VITE_API_URL}/api/staff/mydoubtclasses`;

      const response = await axios.get<ApiResponse>(apiUrl, {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });

      if (response.data.success) {
        const currentTime = new Date();
        const filteredAndSortedClasses = response.data.data.liveClasses
          .filter(classItem => new Date(classItem.end_date) > currentTime)
          .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());

        setUpcomingClasses(filteredAndSortedClasses);
      } else {
        setError("Failed to fetch classes from API");
      }
    } catch (err) {
      setError("Failed to fetch classes");
      console.error("Error fetching doubt classes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClass = (classInfo: LiveClass) => {
    history.push("/main_jr_class", {
      main_id: classInfo.main_id,
      main_meeting_className: classInfo.main_meeting_short_name,
      main_meetingId: classInfo.main_meetingId,
      main_token: " ",
      main_preset: classInfo.main_preset,
      preset: classInfo.preset,
      id: classInfo.id,
      short_name: classInfo.short_name,
      meetingId: classInfo.meeting_id,
      className: classInfo.long_name,
      token: classInfo.token,
    });
  };

  // const isClassStartingSoon = (startDate: string) => {
  //   const currentTime = new Date();
  //   const startTime = new Date(startDate);
  //   const timeDifference = startTime.getTime() - currentTime.getTime();
  //   return timeDifference <= 5 * 60 * 1000 && timeDifference > 0;
  // };

  // const isClassLive = (startDate: string, endDate: string) => {
  //   const currentTime = new Date();
  //   const startTime = new Date(startDate);
  //   const endTime = new Date(endDate);
  //   return currentTime >= startTime && currentTime <= endTime;
  // };

  const CountdownTimer: React.FC<{ startDate: string }> = ({ startDate }) => {
    const [timeLeft, setTimeLeft] = useState<string>("");
    console.log(CountdownTimer);

    useEffect(() => {
      const calculateTimeLeft = () => {
        const startTime = new Date(startDate).getTime();
        const now = new Date().getTime();
        const difference = startTime - now;

        if (difference <= 0) {
          return "Class started";
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        if (days > 0) {
          return `${days}d ${hours}h ${minutes}m ${seconds}s`;
        } else if (hours > 0) {
          return `${hours}h ${minutes}m ${seconds}s`;
        } else {
          return `${minutes}m ${seconds}s`;
        }
      };

      setTimeLeft(calculateTimeLeft());

      const timer = setInterval(() => {
        setTimeLeft(calculateTimeLeft());
      }, 1000);

      return () => clearInterval(timer);
    }, [startDate]);

    return (
      <div className="text-lg md:text-2xl text-white mt-1 ml-4 md:ml-20 relative bottom-1 font-mono">
        {timeLeft}
      </div>
    );
  };

  // if (loading) {
  //   return <div className="p-4">Loading classes...</div>;
  // }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }
  const containerClasses = upcomingClasses.length > 0
    ? "bg-[#4A3AFF] w-screen relative left-1/2 md:left-[49%] right-1/2 -mx-[50vw]"
    : "";
  return (
    <div className={containerClasses}>
      {/* <h2 className="text-xl font-bold mb-4">
        {upcomingClasses.some(classItem =>
          isClassLive(classItem.main_class_starting_date, classItem.main_class_ending_date) ||
          isClassStartingSoon(classItem.main_class_starting_date)
        ) ? " Live Main Class" : "Upcoming Live Classes"}
      </h2> */}

      {upcomingClasses.length === 0 ? (
        <div></div>
      ) : (
        <div className="space-y-4">
          {upcomingClasses.map((classItem) => {
            const currentTime = new Date();
            const classEndTime = new Date(classItem.main_class_ending_date);
            if (classEndTime <= currentTime) {
              return null;
            }

            // const startDate = new Date(classItem.main_class_starting_date);
            // const formattedDate = startDate.toLocaleDateString("en-US", {
            //   year: "numeric",
            //   month: "short",
            //   day: "numeric",
            // });
            // const formattedTime = startDate.toLocaleTimeString("en-US", {
            //   hour: "2-digit",
            //   minute: "2-digit",
            //   hour12: true,
            // });
            // const isLive = isClassLive(classItem.main_class_starting_date, classItem.main_class_ending_date);
            // const isStartingSoon = isClassStartingSoon(classItem.main_class_starting_date);
            // const isUpcoming = !isLive && !isStartingSoon;

            return (
              <div key={classItem.id} className="mx-2 md:mx-0 ">
                <div className="flex justify-center items-center mb-2">
                  <h3 className="font-semibold text-white text-base md:text-lg">{classItem.main_meeting_short_name}</h3>
                  <CountdownTimer startDate={classItem.main_class_starting_date} />
                  {/* <div className="text-right"> */}
                  {/* <span className={`px-2 py-1 rounded text-xs font-medium ${
                      isLive
                        ? "bg-red-100 text-red-800"
                        : isStartingSoon
                          ? "bg-orange-100 text-orange-800"
                          : "bg-green-100 text-green-800"
                    }`}> */}
                  {/* {isLive ? "LIVE" : isStartingSoon ? "STARTING SOON" : "UPCOMING"} */}
                  {/* </span> */}
                  {/* {isUpcoming && (
                      <CountdownTimer startDate={classItem.main_class_starting_date} />
                    )} */}
                  {/* </div> */}
                  <button
                    onClick={() => handleJoinClass(classItem)}
                    className="bg-white ml-4 md:ml-20 text-[#4A3AFF] px-3 md:px-5 py-2 rounded-3xl mt-2 mb-2 text-sm md:text-base"
                  >
                    Join Class
                  </button>
                </div>
                {/* <div className="mt-2 text-sm text-gray-500 flex space-x-4">
                  <div className="flex items-center">
                    <FaCalendarAlt className="text-blue-400 mr-1 md:mr-2" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center">
                    <FaClock className="text-blue-400 mr-1 md:mr-2" />
                    <span>{formattedTime}</span>
                  </div>
                </div> */}
                {/* <div className="mt-1">

                </div> */}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MainJrClass;