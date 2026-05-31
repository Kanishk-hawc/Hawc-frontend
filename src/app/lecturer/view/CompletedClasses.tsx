
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaCalendarAlt, FaClock, FaCheckCircle } from "react-icons/fa";
import mathsImage1 from "../assets/images/maths.jpg";
import mathsImage2 from "../assets/images/biology.jpg";
import mathsImage3 from "../assets/images/physics.jpg";
import mathsImage4 from "../assets/images/chemistry.jpg";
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
    main_meetingId?: string;
    preset?: string;
    meeting_source_id?: number;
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

const CompletedClasses: React.FC = () => {
    const [completedClasses, setCompletedClasses] = useState<LiveClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const getStaticImage = (index: number) => {
        const images = [mathsImage1, mathsImage2, mathsImage3, mathsImage4];
        return images[index % images.length];
    };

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

    useEffect(() => {
        const fetchClasses = async () => {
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
                const normalizedRole = role.toLowerCase();
                if (normalizedRole === "jr_lecturer") {
                    apiUrl = `${import.meta.env.VITE_API_URL}/api/staff/mydoubtclasses`;
                } else if (normalizedRole === "main_lecturer" || normalizedRole === "teacher") {
                    apiUrl = `${import.meta.env.VITE_API_URL}/api/staff/myclasses`;
                } else {
                    apiUrl = `${import.meta.env.VITE_API_URL}/api/staff/myclasses`;
                }

                const response = await axios.get<ApiResponse>(apiUrl, {
                    headers: { Authorization: `Bearer ${bearerToken}` },
                });

                if (response.data.success) {
                    const now = new Date();
                    const expired = response.data.data.liveClasses.filter(cls => {
                        const endDate = new Date(cls.end_date);
                        return endDate < now;
                    });

                    expired.sort((a, b) => {
                        return new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
                    });

                    setCompletedClasses(expired);
                } else {
                    setError("Failed to fetch classes");
                }
            } catch (err) {
                console.error("Error fetching classes:", err);
                setError("Error fetching classes");
            } finally {
                setLoading(false);
            }
        };

        fetchClasses();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen text-black dark:text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                <span className="ml-4">Loading completed classes...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-screen text-red-500">
                Error: {error}
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">
                Completed Classes
            </h1>

            {completedClasses.length === 0 ? (
                <div className="flex justify-center items-center h-64 text-gray-500">
                    No completed classes found.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {completedClasses.map((classItem, index) => {
                        const { formattedDate, formattedTime } = formatDateTime(classItem.start_date);

                        return (
                            <div
                                key={classItem.id}
                                className="bg-white dark:bg-[#1a1a1a] rounded-xl shadow-lg run-in-b overflow-hidden flex flex-col transition-all hover:shadow-xl"
                            >
                                <div className="relative h-44">
                                    <img
                                        src={classItem.image_url || getStaticImage(index)}
                                        alt={classItem.short_name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = getStaticImage(index);
                                        }}
                                    />
                                    <div className="absolute top-3 right-3 bg-gray-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                                        <FaCheckCircle /> Completed
                                    </div>
                                </div>

                                <div className="p-5 flex-1 flex flex-col">
                                    <div className="flex gap-2 mb-3 flex-wrap">
                                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 rounded-full text-xs">
                                            {classItem.short_name}
                                        </span>
                                    </div>

                                    <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white line-clamp-2">
                                        {classItem.long_name}
                                    </h3>

                                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4 line-clamp-3 flex-1">
                                        {classItem.description || "No description available."}
                                    </p>

                                    <div className="mt-auto space-y-2 border-t border-gray-100 dark:border-gray-700 pt-4">
                                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <FaCalendarAlt className="text-xs" /> {formattedDate}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <FaClock className="text-xs" /> {formattedTime}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                            Duration: {classItem.duration} mins
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CompletedClasses;
