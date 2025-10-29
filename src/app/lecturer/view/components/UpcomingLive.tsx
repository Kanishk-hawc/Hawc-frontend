// import { useState, useEffect } from "react";
// import { FaCalendarAlt, FaClock, FaPlay, FaVideo, FaRegPlayCircle } from "react-icons/fa";
// import axios from "axios";
// import mathsImage1 from "../../assets/images/maths.jpg";
// import mathsImage2 from "../../assets/images/biology.jpg";
// import mathsImage3 from "../../assets/images/physics.jpg";
// import mathsImage4 from "../../assets/images/chemistry.jpg";
// import image1 from "../../assets/chemistry/07.png";
// import image2 from "../../assets/chemistry/10@2x.png";
// import image3 from "../../assets/chemistry/13.png";
// import image4 from "../../assets/chemistry/Lecture 04.png";
// import image5 from "../../assets/chemistry/Lecture 05.png";
// import image6 from "../../assets/chemistry/20@2x.png";

// interface LiveClass {
//   id: number;
//   topic_id?: number;
//   sub_topic_id?: number;
//   staff_user_id: number;
//   short_name: string;
//   long_name: string;
//   description: string;
//   image_url: string | null;
//   live_lecture_url: string | null;
//   start_date: string;
//   end_date: string;
//   duration: number;
//   lecture_type: string | null;
//   tags: string | null;
//   is_active: boolean;
//   created_by: number;
//   created_at: string;
//   updated_at: string;
//   meeting_id: string;
//   token: string | string[];
//   preset?: string;
//   topic_short_name?: string;
//   topic_long_name?: string;
// }

// interface ApiResponse {
//   success: boolean;
//   data: {
//     liveClasses: LiveClass[];
//   };
//   message: string;
// }

// const UpcomingLive = () => {
//   const [activeTab, setActiveTab] = useState("upcoming");
//   const [upcomingClasses, setUpcomingClasses] = useState<LiveClass[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchLiveClasses = async () => {
//       try {
//         const userData = localStorage.getItem("user");
//         let bearerToken = "";
//         let role = "";

//         if (userData) {
//           try {
//             const parsed = JSON.parse(userData);
//             bearerToken = parsed.token || "";
//             role = parsed.role || "";
//           } catch (err) {
//             console.error("Error parsing user data:", err);
//           }
//         }

//         if (!bearerToken) {
//           setError("No bearer token found");
//           setLoading(false);
//           return;
//         }

//         let apiUrl = "";
//         if (role === "jr_lecturer") {
//           apiUrl = "https://lms.hawc.in/api/staff/mydoubtclasses";
//         } else if (role === "main_lecturer") {
//           apiUrl = "https://lms.hawc.in/api/staff/myclasses";
//         } else {
//           setError("Unknown user role");
//           setLoading(false);
//           return;
//         }

//         const response = await axios.get<ApiResponse>(apiUrl, {
//           headers: { Authorization: `Bearer ${bearerToken}` },
//         });

//         if (response.data.success) {
//           const sortedClasses = response.data.data.liveClasses.sort((a, b) => {
//             return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
//           });
//           const remainingClasses = sortedClasses.slice(1);
//           setUpcomingClasses(remainingClasses);
//         } else {
//           setError("Failed to fetch live classes");
//         }
//       } catch (err) {
//         console.error("Error fetching live classes:", err);
//         setError("Error fetching live classes");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchLiveClasses();
//   }, []);
//   const LiveCourses = [
//     {
//       id: 1,
//       src: image1,
//       alt: "Advanced Calculus",
//       subject: "Maths",
//       duration: "2h 15m",
//       language: "English",
//       topic: "Advanced Calculus Techniques",
//       date: "Dec 20, 2024",
//       genres: ["Mathematics", "Calculus", "Integration"],
//       description: "Deep dive into integration techniques and their applications in solving complex problems.",
//       viewers: 245
//     },
//     {
//       id: 2,
//       src: mathsImage3,
//       alt: "Number Theory",
//       subject: "Maths",
//       duration: "1h 45m",
//       language: "Hindi",
//       topic: "Number Theory Fundamentals",
//       date: "Dec 21, 2024",
//       genres: ["Mathematics", "Number Theory", "Prime Numbers"],
//       description: "Explore the fascinating world of numbers, primes, and divisibility rules.",
//       viewers: 187
//     },
//     {
//       id: 3,
//       src: image3,
//       alt: "Trigonometry",
//       subject: "Maths",
//       duration: "2h 30m",
//       language: "English",
//       topic: "Advanced Trigonometry",
//       date: "Dec 22, 2024",
//       genres: ["Mathematics", "Trigonometry", "Identities"],
//       description: "Master trigonometric functions, identities, and their applications in various fields.",
//       viewers: 312
//     },
//     {
//       id: 4,
//       src: image2,
//       alt: "Differential Equations",
//       subject: "Maths",
//       duration: "2h 05m",
//       language: "Hindi",
//       topic: "Solving Differential Equations",
//       date: "Dec 23, 2024",
//       genres: ["Mathematics", "Calculus", "Differential Equations"],
//       description: "Learn methods to solve various types of differential equations with practical examples.",
//       viewers: 276
//     },
//   ];

//   const RecordedCourses = [
//     {
//       id: 1,
//       src: image2,
//       alt: "Basic Algebra",
//       subject: "Maths",
//       duration: "3h 20m",
//       language: "English",
//       topic: "Algebra Fundamentals",
//       date: "Dec 15, 2024",
//       genres: ["Mathematics", "Algebra", "Basics"],
//       description: "Comprehensive guide to algebraic expressions, equations, and problem-solving strategies.",
//       views: 1245
//     },
//     {
//       id: 2,
//       src: image4,
//       alt: "Geometry Masterclass",
//       subject: "Maths",
//       duration: "4h 10m",
//       language: "Hindi",
//       topic: "Geometry Complete Course",
//       date: "Dec 16, 2024",
//       genres: ["Mathematics", "Geometry", "Shapes"],
//       description: "Complete course covering all aspects of geometry from basic to advanced concepts.",
//       views: 987
//     },
//     {
//       id: 3,
//       src: image4,
//       alt: "Calculus Essentials",
//       subject: "Maths",
//       duration: "5h 15m",
//       language: "English",
//       topic: "Calculus Complete Course",
//       date: "Dec 17, 2024",
//       genres: ["Mathematics", "Calculus", "Fundamentals"],
//       description: "From limits to derivatives to integrals - everything you need to master calculus.",
//       views: 1567
//     },
//     {
//       id: 4,
//       src: image6,
//       alt: "Statistics Simplified",
//       subject: "Maths",
//       duration: "3h 45m",
//       language: "Hindi",
//       topic: "Statistics for Beginners",
//       date: "Dec 18, 2024",
//       genres: ["Mathematics", "Statistics", "Data Analysis"],
//       description: "Learn statistical concepts, data interpretation, and analysis techniques from scratch.",
//       views: 1123
//     },
//   ];
//   const formatDateTime = (startDate: string) => {
//     const date = new Date(startDate);
//     const formattedDate = date.toLocaleDateString("en-US", {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//     });
//     const formattedTime = date.toLocaleTimeString("en-US", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     });
//     return { formattedDate, formattedTime };
//   };
//   const getStaticImage = (index: number) => {
//     const images = [mathsImage1, mathsImage2, mathsImage3, mathsImage4, image5, image3];
//     return images[index % images.length];
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen mb-14 md:mb-0 flex justify-center items-center">
//         <div className="text-white">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
//           <span className="ml-4">Loading upcoming classes...</span>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen mb-14 md:mb-0 flex justify-center items-center">
//         <div className="text-red-500">Error: {error}</div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen mb-14 md:mb-0">
//       <div className="flex justify-center mb-8">
//         <div className="flex rounded-lg gap-2 p-1">
//           <button
//             className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
//               activeTab === "upcoming"
//                 ? "bg-[#1a1a1a] text-white"
//                 : "text-gray-300 hover:text-white"
//             }`}
//             onClick={() => setActiveTab("upcoming")}
//           >
//             <FaCalendarAlt className="text-xs" />
//             {activeTab === "upcoming" && "Upcoming"}
//           </button>
//           <button
//             className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
//               activeTab === "live"
//                 ? "bg-[#1a1a1a] text-white"
//                 : "text-gray-300 hover:text-white"
//             }`}
//             onClick={() => setActiveTab("live")}
//           >
//             <FaVideo className="text-xs" />
//             {activeTab === "live" && "Live Courses"}
//           </button>
//           <button
//             className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
//               activeTab === "recorded"
//                 ? "bg-[#1a1a1a] text-white"
//                 : "text-gray-300 hover:text-white"
//             }`}
//             onClick={() => setActiveTab("recorded")}
//           >
//             <FaRegPlayCircle className="text-xs" />
//             {activeTab === "recorded" && "Recorded"}
//           </button>
//         </div>
//       </div>

//       {activeTab === "upcoming" && (
//         <div>
//           {upcomingClasses.length === 0 ? (
//             <div className="flex justify-center items-center h-64">
//               <div className="text-gray-400 text-lg">No upcoming live classes for you</div>
//             </div>
//           ) : (
//             <div className="flex flex-wrap gap-6 justify-center">
//               {upcomingClasses.map((classItem, index) => {
//                 const { formattedDate, formattedTime } = formatDateTime(classItem.start_date);
                
//                 return (
//                   <div 
//                     key={classItem.id}
//                     className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
//                   >
//                     <div className="relative p-4">
//                       <img
//                         src={getStaticImage(index)}
//                         alt={classItem.short_name}
//                         className="w-full h-44 object-cover"
//                       />
//                       {/* <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
//                         {classItem.topic_short_name || "Maths"}
//                       </div> */}
//                       <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
//                         Upcoming
//                       </div>
//                     </div>
//                     <div className="p-5 flex-1">
//                       <div className="flex gap-2 mb-3 flex-wrap">
//                         <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
//                           Mathematics
//                         </span>
//                         <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
//                           {classItem.topic_short_name || "General"}
//                         </span>
//                         <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
//                           Live Class
//                         </span>
//                       </div>
                      
//                       <h3 className="text-lg font-semibold mb-2 text-white">{classItem.long_name}</h3>
//                       <p className="text-sm text-gray-400 leading-relaxed mb-4">
//                         {classItem.description || "Join this live class to enhance your knowledge and skills."}
//                       </p>

//                       <div className="flex items-center gap-4 text-sm text-gray-400">
//                         <span className="flex items-center gap-1">
//                           <FaCalendarAlt className="text-xs" /> {formattedDate}
//                         </span>
//                         <span className="flex items-center gap-1">
//                           <FaClock className="text-xs" /> {formattedTime}
//                         </span>
//                       </div>
                      
//                       <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
//                         <span>🌐</span>
//                         <span>English</span> 
//                       </div>

//                       <div className="mt-3 text-sm text-gray-400">
//                         <span>Duration: {classItem.duration} minutes</span>
//                       </div>
//                     </div>
//                     <div className="flex justify-center p-4 border-t border-gray-700">
//                       <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
//                         <FaPlay className="mr-2 text-xs" /> Need to Make Changes
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       )}

//       {activeTab === "live" && (
//         <div className="flex flex-wrap gap-6 justify-center">
//           {LiveCourses.map((classItem) => (
//             <div 
//               key={classItem.id}
//               className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
//             >
//               <div className="relative p-4">
//                 <img
//                   src={classItem.src}
//                   alt={classItem.alt}
//                   className="w-full h-44 object-cover"
//                 />
//                 <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
//                   {classItem.subject}
//                 </div>
//                 <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
//                   Uploaded
//                 </div>
//               </div>
//               <div className="p-5 flex-1">
//                 <div className="flex gap-2 mb-3 flex-wrap">
//                   {classItem.genres.map((genre, index) => (
//                     <span 
//                       key={index} 
//                       className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs"
//                     >
//                       {genre}
//                     </span>
//                   ))}
//                 </div>
                
//                 <h3 className="text-lg font-semibold mb-2 text-white">{classItem.topic}</h3>
//                 <p className="text-sm text-gray-400 leading-relaxed mb-4">{classItem.description}</p>

//                 <div className="flex items-center gap-4 text-sm text-gray-400">
//                   <span className="flex items-center gap-1">
//                     <FaCalendarAlt className="text-xs" /> {classItem.date}
//                   </span>
//                   <span className="flex items-center gap-1">
//                     <FaClock className="text-xs" /> {classItem.duration}
//                   </span>
//                 </div>
                
//                 <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
//                   <span>🌐</span>
//                   <span>{classItem.language}</span>
//                 </div>
                
//                 <div className="mt-3 text-sm text-gray-400">
//                   <span>{classItem.viewers} viewers</span>
//                 </div>
//               </div>

//               <div className="flex justify-center p-4 border-t border-gray-700">
//                 <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
//                   <FaPlay className="mr-2 text-xs" /> Watch Now
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {activeTab === "recorded" && (
//         <div className="flex flex-wrap gap-6 justify-center">
//           {RecordedCourses.map((classItem) => (
//             <div 
//               key={classItem.id}
//               className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
//             >
//               <div className="relative p-4">
//                 <img
//                   src={classItem.src}
//                   alt={classItem.alt}
//                   className="w-full h-44 object-cover"
//                 />
//                 <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
//                   {classItem.subject}
//                 </div>
//               </div>
//               <div className="p-5 flex-1">
//                 <div className="flex gap-2 mb-3 flex-wrap">
//                   {classItem.genres.map((genre, index) => (
//                     <span 
//                       key={index} 
//                       className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs"
//                     >
//                       {genre}
//                     </span>
//                   ))}
//                 </div>
                
//                 <h3 className="text-lg font-semibold mb-2 text-white">{classItem.topic}</h3>
//                 <p className="text-sm text-gray-400 leading-relaxed mb-4">{classItem.description}</p>

//                 <div className="flex items-center gap-4 text-sm text-gray-400">
//                   <span className="flex items-center gap-1">
//                     <FaCalendarAlt className="text-xs" /> {classItem.date}
//                   </span>
//                   <span className="flex items-center gap-1">
//                     <FaClock className="text-xs" /> {classItem.duration}
//                   </span>
//                 </div>
                
//                 <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
//                   <span>🌐</span>
//                   <span>{classItem.language}</span>
//                 </div>
                
//                 <div className="mt-3 text-sm text-gray-400">
//                   <span>{classItem.views} views</span>
//                 </div>
//               </div>
//               <div className="flex justify-center p-4 border-t border-gray-700">
//                 <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
//                   <FaPlay className="mr-2 text-xs" /> Watch Now
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default UpcomingLive;











import { useState, useEffect } from "react";
import { FaCalendarAlt, FaClock, FaPlay, FaVideo, FaRegPlayCircle } from "react-icons/fa";
import axios from "axios";
import mathsImage1 from "../../assets/images/maths.jpg";
import mathsImage2 from "../../assets/images/biology.jpg";
import mathsImage3 from "../../assets/images/physics.jpg";
import mathsImage4 from "../../assets/images/chemistry.jpg";
import image1 from "../../assets/chemistry/07.png";
import image2 from "../../assets/chemistry/10@2x.png";
import image3 from "../../assets/chemistry/13.png";
import image4 from "../../assets/chemistry/Lecture 04.png";
import image5 from "../../assets/chemistry/Lecture 05.png";
import image6 from "../../assets/chemistry/20@2x.png";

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
  preset?: string;
  topic_short_name?: string;
  topic_long_name?: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    liveClasses: LiveClass[];
  };
  message: string;
}

const UpcomingLive = () => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [upcomingClasses, setUpcomingClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLiveClasses = async () => {
      try {
        const userData = localStorage.getItem("user");
        let bearerToken = "";
        let role = "";

        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            bearerToken = parsed.token || "";
            role = parsed.role || "";
          } catch (err) {
            console.error("Error parsing user data:", err);
          }
        }

        if (!bearerToken) {
          setError("No bearer token found");
          setLoading(false);
          return;
        }

        let apiUrl = "";
        if (role === "jr_lecturer") {
          apiUrl = "https://lms.hawc.in/api/staff/mydoubtclasses";
        } else if (role === "main_lecturer") {
          apiUrl = "https://lms.hawc.in/api/staff/myclasses";
        } else {
          setError("Unknown user role");
          setLoading(false);
          return;
        }

        const response = await axios.get<ApiResponse>(apiUrl, {
          headers: { Authorization: `Bearer ${bearerToken}` },
        });

        if (response.data.success) {
          const now = new Date();
          
          // Filter out expired classes and remove the first upcoming class
          const filteredClasses = response.data.data.liveClasses.filter(classItem => {
            const endDate = new Date(classItem.end_date);
            return endDate > now; // Only keep classes that haven't ended
          });

          // Sort by start date and remove the first one (which will be displayed on another page)
          const sortedClasses = filteredClasses.sort((a, b) => {
            return new Date(a.start_date).getTime() - new Date(b.start_date).getTime();
          });
          
          const remainingClasses = sortedClasses.slice(1); // Remove the first upcoming class
          setUpcomingClasses(remainingClasses);
        } else {
          setError("Failed to fetch live classes");
        }
      } catch (err) {
        console.error("Error fetching live classes:", err);
        setError("Error fetching live classes");
      } finally {
        setLoading(false);
      }
    };

    fetchLiveClasses();
  }, []);
  
  const LiveCourses = [
    {
      id: 1,
      src: image1,
      alt: "Advanced Calculus",
      subject: "Maths",
      duration: "2h 15m",
      language: "English",
      topic: "Advanced Calculus Techniques",
      date: "Dec 20, 2024",
      genres: ["Mathematics", "Calculus", "Integration"],
      description: "Deep dive into integration techniques and their applications in solving complex problems.",
      viewers: 245
    },
    {
      id: 2,
      src: mathsImage3,
      alt: "Number Theory",
      subject: "Maths",
      duration: "1h 45m",
      language: "Hindi",
      topic: "Number Theory Fundamentals",
      date: "Dec 21, 2024",
      genres: ["Mathematics", "Number Theory", "Prime Numbers"],
      description: "Explore the fascinating world of numbers, primes, and divisibility rules.",
      viewers: 187
    },
    {
      id: 3,
      src: image3,
      alt: "Trigonometry",
      subject: "Maths",
      duration: "2h 30m",
      language: "English",
      topic: "Advanced Trigonometry",
      date: "Dec 22, 2024",
      genres: ["Mathematics", "Trigonometry", "Identities"],
      description: "Master trigonometric functions, identities, and their applications in various fields.",
      viewers: 312
    },
    {
      id: 4,
      src: image2,
      alt: "Differential Equations",
      subject: "Maths",
      duration: "2h 05m",
      language: "Hindi",
      topic: "Solving Differential Equations",
      date: "Dec 23, 2024",
      genres: ["Mathematics", "Calculus", "Differential Equations"],
      description: "Learn methods to solve various types of differential equations with practical examples.",
      viewers: 276
    },
  ];

  const RecordedCourses = [
    {
      id: 1,
      src: image2,
      alt: "Basic Algebra",
      subject: "Maths",
      duration: "3h 20m",
      language: "English",
      topic: "Algebra Fundamentals",
      date: "Dec 15, 2024",
      genres: ["Mathematics", "Algebra", "Basics"],
      description: "Comprehensive guide to algebraic expressions, equations, and problem-solving strategies.",
      views: 1245
    },
    {
      id: 2,
      src: image4,
      alt: "Geometry Masterclass",
      subject: "Maths",
      duration: "4h 10m",
      language: "Hindi",
      topic: "Geometry Complete Course",
      date: "Dec 16, 2024",
      genres: ["Mathematics", "Geometry", "Shapes"],
      description: "Complete course covering all aspects of geometry from basic to advanced concepts.",
      views: 987
    },
    {
      id: 3,
      src: image4,
      alt: "Calculus Essentials",
      subject: "Maths",
      duration: "5h 15m",
      language: "English",
      topic: "Calculus Complete Course",
      date: "Dec 17, 2024",
      genres: ["Mathematics", "Calculus", "Fundamentals"],
      description: "From limits to derivatives to integrals - everything you need to master calculus.",
      views: 1567
    },
    {
      id: 4,
      src: image6,
      alt: "Statistics Simplified",
      subject: "Maths",
      duration: "3h 45m",
      language: "Hindi",
      topic: "Statistics for Beginners",
      date: "Dec 18, 2024",
      genres: ["Mathematics", "Statistics", "Data Analysis"],
      description: "Learn statistical concepts, data interpretation, and analysis techniques from scratch.",
      views: 1123
    },
  ];
  
  const formatDateTime = (startDate: string) => {
    const date = new Date(startDate);
    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return { formattedDate, formattedTime };
  };
  
  const getStaticImage = (index: number) => {
    const images = [mathsImage1, mathsImage2, mathsImage3, mathsImage4, image5, image3];
    return images[index % images.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen mb-14 md:mb-0 flex justify-center items-center">
        <div className="text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          <span className="ml-4">Loading upcoming classes...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen mb-14 md:mb-0 flex justify-center items-center">
        <div className="text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen mb-14 md:mb-0">
      <div className="flex justify-center mb-8">
        <div className="flex rounded-lg gap-2 p-1">
          <button
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
              activeTab === "upcoming"
                ? "bg-[#1a1a1a] text-white"
                : "text-gray-300 hover:text-white"
            }`}
            onClick={() => setActiveTab("upcoming")}
          >
            <FaCalendarAlt className="text-xs" />
            {activeTab === "upcoming" && "Upcoming"}
          </button>
          <button
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
              activeTab === "live"
                ? "bg-[#1a1a1a] text-white"
                : "text-gray-300 hover:text-white"
            }`}
            onClick={() => setActiveTab("live")}
          >
            <FaVideo className="text-xs" />
            {activeTab === "live" && "Live Courses"}
          </button>
          <button
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors bg-black flex items-center gap-2 ${
              activeTab === "recorded"
                ? "bg-[#1a1a1a] text-white"
                : "text-gray-300 hover:text-white"
            }`}
            onClick={() => setActiveTab("recorded")}
          >
            <FaRegPlayCircle className="text-xs" />
            {activeTab === "recorded" && "Recorded"}
          </button>
        </div>
      </div>

      {activeTab === "upcoming" && (
        <div>
          {upcomingClasses.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-gray-400 text-lg">No upcoming live classes for you</div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-6 justify-center">
              {upcomingClasses.map((classItem, index) => {
                const { formattedDate, formattedTime } = formatDateTime(classItem.start_date);
                
                return (
                  <div 
                    key={classItem.id}
                    className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
                  >
                    <div className="relative p-4">
                      <img
                        src={getStaticImage(index)}
                        alt={classItem.short_name}
                        className="w-full h-44 object-cover"
                      />
                      {/* <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {classItem.topic_short_name || "Maths"}
                      </div> */}
                      <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        Upcoming
                      </div>
                    </div>
                    <div className="p-5 flex-1">
                      <div className="flex gap-2 mb-3 flex-wrap">
                        <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
                          Mathematics
                        </span>
                        <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
                          {classItem.topic_short_name || "General"}
                        </span>
                        <span className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs">
                          Live Class
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-semibold mb-2 text-white">{classItem.long_name}</h3>
                      <p className="text-sm text-gray-400 leading-relaxed mb-4">
                        {classItem.description || "Join this live class to enhance your knowledge and skills."}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <FaCalendarAlt className="text-xs" /> {formattedDate}
                        </span>
                        <span className="flex items-center gap-1">
                          <FaClock className="text-xs" /> {formattedTime}
                        </span>
                      </div>
                      
                      <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
                        <span>🌐</span>
                        <span>English</span> 
                      </div>

                      <div className="mt-3 text-sm text-gray-400">
                        <span>Duration: {classItem.duration} minutes</span>
                      </div>
                    </div>
                    <div className="flex justify-center p-4 border-t border-gray-700">
                      <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
                        <FaPlay className="mr-2 text-xs" /> Need to Make Changes
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "live" && (
        <div className="flex flex-wrap gap-6 justify-center">
          {LiveCourses.map((classItem) => (
            <div 
              key={classItem.id}
              className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
            >
              <div className="relative p-4">
                <img
                  src={classItem.src}
                  alt={classItem.alt}
                  className="w-full h-44 object-cover"
                />
                <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {classItem.subject}
                </div>
                <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Uploaded
                </div>
              </div>
              <div className="p-5 flex-1">
                <div className="flex gap-2 mb-3 flex-wrap">
                  {classItem.genres.map((genre, index) => (
                    <span 
                      key={index} 
                      className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                
                <h3 className="text-lg font-semibold mb-2 text-white">{classItem.topic}</h3>
                <p className="text-sm text-gray-400 leading-relaxed mb-4">{classItem.description}</p>

                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <FaCalendarAlt className="text-xs" /> {classItem.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaClock className="text-xs" /> {classItem.duration}
                  </span>
                </div>
                
                <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
                  <span>🌐</span>
                  <span>{classItem.language}</span>
                </div>
                
                <div className="mt-3 text-sm text-gray-400">
                  <span>{classItem.viewers} viewers</span>
                </div>
              </div>

              <div className="flex justify-center p-4 border-t border-gray-700">
                <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
                  <FaPlay className="mr-2 text-xs" /> Watch Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "recorded" && (
        <div className="flex flex-wrap gap-6 justify-center">
          {RecordedCourses.map((classItem) => (
            <div 
              key={classItem.id}
              className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden w-80 flex flex-col"
            >
              <div className="relative p-4">
                <img
                  src={classItem.src}
                  alt={classItem.alt}
                  className="w-full h-44 object-cover"
                />
                <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {classItem.subject}
                </div>
              </div>
              <div className="p-5 flex-1">
                <div className="flex gap-2 mb-3 flex-wrap">
                  {classItem.genres.map((genre, index) => (
                    <span 
                      key={index} 
                      className="px-2 py-1 bg-gray-700 text-gray-200 rounded-full text-xs"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                
                <h3 className="text-lg font-semibold mb-2 text-white">{classItem.topic}</h3>
                <p className="text-sm text-gray-400 leading-relaxed mb-4">{classItem.description}</p>

                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <FaCalendarAlt className="text-xs" /> {classItem.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaClock className="text-xs" /> {classItem.duration}
                  </span>
                </div>
                
                <div className="mt-3 text-sm text-gray-400 flex items-center gap-1">
                  <span>🌐</span>
                  <span>{classItem.language}</span>
                </div>
                
                <div className="mt-3 text-sm text-gray-400">
                  <span>{classItem.views} views</span>
                </div>
              </div>
              <div className="flex justify-center p-4 border-t border-gray-700">
                <button className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 font-semibold text-sm flex items-center">
                  <FaPlay className="mr-2 text-xs" /> Watch Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingLive;