import React, { useState, useEffect, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import './RegisterPage.css';

type ContactDetails = {
    studentName: string;
    email: string;
    mobileNo: string;
    password?: string;
    confirmPassword?: string;
};

type ValidationErrors = {
    studentName?: string;
    email?: string;
    mobileNo?: string;
    password?: string;
    confirmPassword?: string;
};

type StepConfig = {
    title: string;
    type: string;
    nextLabel?: string;
    options?: string[];
    icon: React.ReactNode;
    color?: string;
    textColor?: string;
};
const GRADES = ["Class 9", "Class 10", "Class 11", "Class 12"];

const COURSE_MAPPING: Record<string, string[]> = {
    "Class 9": ["ICSE", "CBSE"],
    "Class 10": ["ICSE", "CBSE"],
    "Class 11": ["Engineering", "Medical", "CBSE"],
    "Class 12": ["Engineering", "Medical", "CBSE"],
};



const STEPS: Record<number, StepConfig> = {
    0: {
        title: "Welcome",
        type: "splash",
        icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.01 12.01 0 002.932 18.067c2.196 3.56 5.617 5.093 9.068 5.093s6.872-1.533 9.068-5.093A12.01 12.01 0 0021.618 7.984z"></path>
            </svg>
        ),
        color: 'bg-yellow-100',
        textColor: 'text-yellow-600'
    },
    1: {
        title: "Grade?",
        type: "grade",
        options: ["Class 9", "Class 10", "Class 11", "Class 12"],
        nextLabel: "Continue",
        icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
            </svg>
        ),
        color: 'bg-purple-100',
        textColor: 'text-purple-600'
    },
    2: {
        title: "Course?",
        type: "course",
        options: ["CBSE", "ICSE", "Engineering", "Medical"],
        nextLabel: "Continue",
        icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
            </svg>
        ),
        color: 'bg-blue-100',
        textColor: 'text-blue-600'
    },
    3: {
        title: "Contact details",
        type: "contact",
        nextLabel: "Done",
        icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
        ),
        color: 'bg-green-100',
        textColor: 'text-green-600'
    },
    4: {
        title: "Verify Email",
        type: "verification",
        nextLabel: "Verify",
        icon: (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
        ),
        color: 'bg-indigo-100',
        textColor: 'text-indigo-600'
    }
};

const RegisterPage: React.FC = () => {
    const history = useHistory();
    const { login, isLoggedIn } = useAuth();
    
    useEffect(() => {
        if (isLoggedIn) {
            history.push('/');
        }
    }, [isLoggedIn, history]);
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
    const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
    const [contactDetails, setContactDetails] = useState<ContactDetails>({
        studentName: '',
        email: '',
        mobileNo: '',
        password: '',
        confirmPassword: ''
    });
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
    const [isComplete, setIsComplete] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [otp, setOtp] = useState("");

    const [isNavigating, setIsNavigating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [isMobile, setIsMobile] = useState(false);
    const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (currentStep === 0 && !isComplete) {
            timer = setTimeout(() => {
                goToNextStep();
            }, 1500);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [currentStep, isComplete]);
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (isComplete) {
            timer = setTimeout(() => {
                history.push('/');
            }, 5000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [isComplete, history]);


    const goToNextStep = () => {
        if (currentStep < 3) {
            setCurrentStep(prev => prev + 1);
        } else if (currentStep === 3) {
            handleSubmit();
        }
    };

    const goToStep = (stepNum: number) => {
        if (isComplete) return;
        if (isNavigating) return;
        if (stepNum > currentStep) return;
        setCurrentStep(stepNum);
    };

    const handleSelection = (type: 'course' | 'grade', value: string) => {
        if (isNavigating) return;

        setIsNavigating(true);

        if (type === 'course') {
            setSelectedCourse(value);
        } else {
            setSelectedGrade(value);
        }

        setTimeout(() => {
            goToNextStep();
            setTimeout(() => setIsNavigating(false), 500);
        }, 500);
    };

    const handleContactInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        if (validationErrors[name as keyof ValidationErrors]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: undefined
            }));
        }

        setContactDetails(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear both validation and API errors for this field
        setApiError(null);
    };

    const validateContactForm = (): boolean => {
        const errors: ValidationErrors = {};
        const { studentName, email, mobileNo, password, confirmPassword } = contactDetails;

        if (!studentName.trim()) {
            errors.studentName = 'Student name is required';
        } else if (!/^[A-Za-z\s]+$/.test(studentName.trim())) {
            errors.studentName = 'Student name should only contain letters';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            errors.email = 'Email is required';
        } else if (!emailRegex.test(email)) {
            errors.email = 'Please enter a valid email address';
        }

        const mobileRegex = /^\d{10}$/;
        const cleanMobile = mobileNo.replace(/\D/g, '');
        if (!mobileNo.trim()) {
            errors.mobileNo = 'Mobile number is required';
        } else if (!mobileRegex.test(cleanMobile)) {
            errors.mobileNo = 'Mobile number must be 10 digits';
        }

        if (!password?.trim()) {
            errors.password = 'Password is required';
        } else if (password.length < 8) {
            errors.password = 'Password must be at least 8 characters';
        }

        if (!confirmPassword?.trim()) {
            errors.confirmPassword = 'Please confirm your password';
        } else if (password !== confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }

        setValidationErrors(errors);
        setIsSubmitted(true);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;

        const isValid = validateContactForm();

        if (!isValid) {
            console.log("Form validation failed");
            return;
        }

        console.log("Form validation passed, proceeding to submission");
        setApiError(null);
        setIsSubmitting(true);

        const { studentName, email, mobileNo, password, confirmPassword } = contactDetails;

        let boardId: string = "";
        let classId: string = "";
        switch (selectedCourse) {
            case "CBSE":
                boardId = "A-CBSE-2026";
                break;
            case "ICSE":
                boardId = "A-ICSE-2026";
                break;
            case "Engineering":
                boardId = "A-ENG-2026";
                break;
            case "Medical":
                boardId = "A-MED-2026";
                break;
            default:
                boardId = selectedCourse || "";
        }

        switch (selectedGrade) {
            case "Class 9":
                classId = "A-9";
                break;
            case "Class 10":
                classId = "A-10";
                break;
            case "Class 11":
                classId = "A-11";
                break;
            case "Class 12":
                classId = "A-12";
                break;
            default:
                classId = selectedGrade || "";
        }

        const requestData = {
            name: studentName,
            email: email,
            password: password,
            password_confirmation: confirmPassword,
            mobile: mobileNo,
            board_id: boardId,
            class_id: classId,
        };

        console.log("Submitting Data:", requestData);

        try {
            await axios.get(`${import.meta.env.VITE_AUTH_URL}/sanctum/csrf-cookie`, { withCredentials: true });

            const response = await axios.post(`${import.meta.env.VITE_AUTH_URL}/api/register/student`, requestData, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                withCredentials: true,
            });

            if (response.status === 200 || response.status === 201) {
                const data = response.data;
                if (data && (data.user || data.token)) {
                    const user = data.user || {};
                    const userData = {
                        token: data.token,
                        name: user.name,
                        email: user.email,
                        role: user.role?.toLowerCase() === "junior_lecturer" ? "jr_lecturer" : user.role?.toLowerCase(),
                        role_id: user.role_id,
                        board_id: user.board || user.board_id,
                        class_id: user.grade || user.class_id,
                        ...user
                    };
                    login(userData);
                }
                setCurrentStep(4);
            }
        } catch (error: any) {
            console.error("API Error:", error);
            let errorMessage = "Registration failed. Please try again.";

            if (error.response && error.response.data) {
                const data = error.response.data;
                
                // If data.data is a string, it often contains the specific error message
                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.data && typeof data.data === 'string') {
                    errorMessage = data.data;
                } else if (data.message) {
                    errorMessage = data.message;
                } else if (data.data && typeof data.data === 'string') {
                    errorMessage = data.data;
                }

                if (data.errors) {
                    const newErrors: ValidationErrors = {};
                    if (data.errors.email) {
                        newErrors.email = data.errors.email[0];
                        errorMessage = data.errors.email[0];
                    }
                    if (data.errors.name || data.errors.studentName) {
                        newErrors.studentName = (data.errors.name || data.errors.studentName)[0];
                    }
                    if (data.errors.mobile || data.errors.mobileNo) {
                        newErrors.mobileNo = (data.errors.mobile || data.errors.mobileNo)[0];
                    }
                    if (data.errors.password) {
                        newErrors.password = data.errors.password[0];
                    }
                    
                    if (Object.keys(newErrors).length > 0) {
                        setValidationErrors(prev => ({ ...prev, ...newErrors }));
                    } else if (Object.values(data.errors).flat().length > 0) {
                        const details = Object.values(data.errors).flat().join(', ');
                        if (details) errorMessage = details;
                    }
                } else if (data.data && typeof data.data === 'string') {
                    // Check if the generic 'data' string refers to a specific field
                    const lowerData = data.data.toLowerCase();
                    if (lowerData.includes("email")) {
                        setValidationErrors(prev => ({ ...prev, email: data.data }));
                    } else if (lowerData.includes("mobile") || lowerData.includes("phone")) {
                        setValidationErrors(prev => ({ ...prev, mobileNo: data.data }));
                    } else if (lowerData.includes("name")) {
                        setValidationErrors(prev => ({ ...prev, studentName: data.data }));
                    }
                }
            } else if (error.message) {
                // Check if it's the specific HTML error
                if (error.message.includes("Unexpected token")) {
                    errorMessage = "Server error. Please try again later.";
                } else {
                    errorMessage = error.message;
                }
            }

            setApiError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };


    const getIconStateClass = (stepNum: number) => {
        if (isComplete) return '';

        let classes = '';
        if (stepNum === currentStep) classes += ' active';
        else if (stepNum < currentStep) classes += ' completed';

        const stepCount = Object.keys(STEPS).length;
        let isVisible = false;

        if (currentStep === 0) {
            if (stepNum >= 0 && stepNum <= 2) isVisible = true;
        } else if (currentStep >= stepCount - 1) {
            if (stepNum >= stepCount - 3 && stepNum <= stepCount - 1) isVisible = true;
        } else {
            if (stepNum >= currentStep - 1 && stepNum <= currentStep + 1) isVisible = true;
        }

        if (isVisible) classes += ' visible';
        return classes;
    };

    const renderWelcome = () => (
        <div className="h-full flex flex-col justify-center md:justify-start">
            <div className='relative md:top-20'>
                <div className="mt-4 md:mt-8 self-center text-center ">
                    <p className="text-3xl md:text-5xl text-gray-600 text-center mb-6 md:mb-10 leading-relaxed">
                        HI there!
                    </p>
                    <h1 className="md:text-7xl text-4xl sm:text-5xl self-center font-bold text-gray-800 mb-6 text-center leading-tight">
                        Welcome to<br />
                        <span style={{ color: '#FACC15' }}> HawC</span>
                    </h1>

                </div>
            </div>
        </div>
    );

    const renderCourseSelection = () => {
        const availableBoards = selectedGrade ? (COURSE_MAPPING[selectedGrade] || []) : [];

        return (
            <div className="h-full flex flex-col items-center justify-start md:justify-center pt-4 md:pt-0">
                <div className='w-full flex flex-col items-center'>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 self-center text-center mt-4 md:mt-8 mb-6 md:mb-12">{STEPS[2].title}</h2>
                    <p className="text-gray-600 text-base md:text-lg mb-6 md:mb-8 text-center px-2">Choose the educational board or program that matches your child's learning goals:</p>

                    <div className={`grid grid-cols-1 ${availableBoards.length > 2 ? 'sm:grid-cols-3 max-w-4xl' : 'sm:grid-cols-2 max-w-xl'} gap-4 md:gap-6 w-full px-2 transition-all duration-300`}>
                        {availableBoards.map((boardName, i) => {
                            const isSelected = selectedCourse === boardName;
                            const style = { '--slide-delay': `${i * 0.05}s` } as React.CSSProperties;

                            return (
                                <div
                                    key={boardName}
                                    onClick={() => handleSelection('course', boardName)}
                                    className={`
                                        course-card text-left py-4 px-4 md:py-8 md:px-8 rounded-xl border-2 cursor-pointer transition-all duration-300 shadow-md 
                                        text-gray-700 font-medium stagger-slide-in self-center w-full
                                        ${isSelected
                                            ? 'selected-card scale-[1.02] shadow-lg'
                                            : 'border-gray-200 hover:shadow-xl hover:border-[#FACC15] hover:scale-[1.02]'
                                        }
                                    `}
                                    style={style}
                                >
                                    <div className="font-bold text-xl md:text-2xl text-center">{boardName}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const renderGradeSelection = () => {


        return (
            <div className="h-full flex flex-col items-center justify-start md:justify-center pt-4 md:pt-0">
                <div className='w-full flex flex-col items-center'>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 md:mb-10 text-center mt-4 md:mt-8">{STEPS[1].title}</h2>
                    <p className="text-gray-600 text-base md:text-lg mb-6 md:mb-8 text-center px-2">Choose the appropriate grade level for personalized curriculum:</p>

                    <div className="flex flex-wrap justify-center gap-4 md:gap-6 w-full max-w-5xl px-2">
                        {GRADES.map((gradeName, i) => {
                            const isSelected = selectedGrade === gradeName;
                            const style = { '--slide-delay': `${i * 0.05}s` } as React.CSSProperties;

                            return (
                                <div
                                    key={gradeName}
                                    onClick={() => handleSelection('grade', gradeName)}
                                    className={`
                                        grade-card text-left py-4 px-4 md:py-8 md:px-8 rounded-xl border-2 cursor-pointer transition-all duration-300 shadow-md 
                                        text-gray-700 font-medium stagger-slide-in self-center w-full md:w-auto
                                        ${isSelected
                                            ? 'selected-card scale-[1.02] shadow-lg'
                                            : 'border-gray-200 hover:shadow-xl hover:border-[#FACC15] hover:scale-[1.02]'
                                        }
                                    `}
                                    style={style}
                                >
                                    <div className="font-bold text-xl md:text-2xl text-center">{gradeName}</div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const renderVerifyEmail = () => {
        return (
            <div className="h-full flex flex-col items-center justify-start md:justify-center w-full pt-4 md:pt-0">
                <div className="w-full max-w-md px-4 flex flex-col items-center">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-4 mt-4 md:mt-8 md:mb-12">Verify Email</h2>
                    <p className="text-gray-600 text-base md:text-lg mb-8 md:mb-20 text-center">
                        We have sent a 6-digit verification code to <br />
                        <span className="font-semibold text-gray-800">{contactDetails.email}</span>
                    </p>

                    <div className="flex gap-2 md:gap-4 mb-8 md:mb-20 justify-center text-black">
                        {[0, 1, 2, 3, 4, 5].map((index) => (
                            <input
                                key={index}
                                ref={(el) => { otpRefs.current[index] = el; }}
                                type="text"
                                maxLength={1}
                                value={otp[index] || ""}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (!/^[0-9]*$/.test(val)) return;

                                    const newOtpArr = otp.split('');
                                    while (newOtpArr.length < 6) newOtpArr.push('');

                                    newOtpArr[index] = val;
                                    const newOtp = newOtpArr.join('').slice(0, 6);
                                    setOtp(newOtp);
                                    if (val && index < 5) {
                                        otpRefs.current[index + 1]?.focus();
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Backspace" && !otp[index] && index > 0) {
                                        otpRefs.current[index - 1]?.focus();
                                    }
                                }}
                                onPaste={(e) => {
                                    e.preventDefault();
                                    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                                    if (pastedData) {
                                        setOtp(pastedData);
                                        // Focus the appropriate box
                                        const nextFocus = Math.min(pastedData.length, 5);
                                        otpRefs.current[nextFocus]?.focus();
                                    }
                                }}
                                className="w-10 h-10 md:w-14 md:h-14 text-center text-xl md:text-2xl font-bold rounded-xl border-2 border-gray-200 focus:border-[#FACC15] focus:outline-none transition-all bg-white"
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleVerifyOtp}
                        disabled={otp.length !== 6 || isSubmitting}
                        className={`
                            w-36 h-10 text-xl font-bold rounded-xl transition-all duration-300 py-6 flex items-center justify-center mb-8
                            ${otp.length === 6 && !isSubmitting
                                ? 'bg-[#e0e7ff] text-black shadow-lg transform hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] cursor-pointer'
                                : 'bg-[#F3F4F6] text-gray-400 cursor-not-allowed'
                            }
                        `}
                    >
                        {isSubmitting ? '...' : 'Verify'}
                    </button>

                    <button
                        onClick={() => setCurrentStep(3)}
                        className="mt-2 text-gray-500 hover:text-gray-800 font-medium hover:underline"
                    >
                        Back to Contact Details
                    </button>
                </div>
            </div>
        );
    };

    const handleVerifyOtp = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const response = await axios.post(`${import.meta.env.VITE_AUTH_URL}/api/verify-email`, {
                email: contactDetails.email,
                otp: otp
            }, {
                headers: {
                    "Content-Type": "application/json"
                },
                withCredentials: true
            });

            if (response.status === 200) {
                // OTP verified successfully, now perform login
                try {
                    const loginResponse = await axios.post(`${import.meta.env.VITE_AUTH_URL}/api/login`, {
                        email: contactDetails.email,
                        password: contactDetails.password
                    }, {
                        withCredentials: true
                    });

                    const loginData = loginResponse.data;
                    if (loginData && (loginData.user || loginData.token)) {
                        const user = loginData.user || {};
                        const userData = {
                            token: loginData.token,
                            name: user.name,
                            email: user.email,
                            role: user.role?.toLowerCase() === "junior_lecturer" ? "jr_lecturer" : user.role?.toLowerCase(),
                            role_id: user.role_id,
                            board_id: user.board || user.board_id,
                            class_id: user.grade || user.class_id,
                            ...user
                        };
                        login(userData);
                    }
                } catch (loginError) {
                    console.error("Auto-login failed:", loginError);
                    // Fallback: still show complete even if auto-login fails, user can try manually
                }

                setIsComplete(true);
            }
        } catch (error: any) {
            console.error("OTP Verification error:", error);
            let errorMessage = "Invalid OTP. Please try again.";
            if (error.response && error.response.data && error.response.data.message) {
                errorMessage = error.response.data.message;
            }
            setApiError(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderContactDetails = () => {
        return (
            <div className="h-full flex md:relative md:-top-64 flex-col items-center justify-start pt-2 md:pt-20 w-full overflow-hidden">
                <div className="w-full max-w-3xl px-4 flex flex-col items-center h-full justify-start">
                    <h2 className="text-2xl md:text-5xl font-bold text-gray-900 text-center mb-4 md:mb-16 mt-0 md:mt-12">Contact details</h2>


                    <div className="hidden md:flex flex-col gap-6 w-full">
                        <div className="relative">
                            <div className="flex items-center bg-[#F6FFFA] rounded-[20px] p-2 pl-8 pr-4 shadow-sm border border-gray-100 w-full" style={{ padding: '1rem' }}>
                                <div className="flex items-center gap-4 w-48 shrink-0">
                                    <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span className="text-gray-800 font-bold text-lg">Student name</span>
                                </div>

                                <div className="h-8 w-[2px] bg-gray-200 mx-4"></div>

                                <input
                                    type="text"
                                    name="studentName"
                                    value={contactDetails.studentName}
                                    onChange={handleContactInput}
                                    placeholder="Student's name"
                                    className="flex-1 bg-transparent border-1 rounded-4xl border-gray-100 outline-none text-gray-600 text-lg placeholder-gray-400 font-medium placeholder-left pl-4" style={{ marginLeft: "1rem", padding: '.2rem', paddingLeft: "1rem" }}
                                />
                            </div>
                            {isSubmitted && validationErrors.studentName && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{validationErrors.studentName}</span>
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className={`flex items-center bg-[#F6FFFA] rounded-[20px] p-2 pl-8 pr-4 shadow-sm border w-full ${apiError && apiError.toLowerCase().includes("email") ? 'border-red-500' : 'border-gray-100'}`} style={{ padding: '1rem' }}>
                                <div className="flex items-center gap-4 w-48 shrink-0">
                                    <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-gray-800 font-bold text-lg">Email</span>
                                </div>

                                <div className="h-8 w-[2px] bg-gray-200 mx-4"></div>

                                <input
                                    type="email"
                                    name="email"
                                    value={contactDetails.email}
                                    onChange={handleContactInput}
                                    placeholder="Your email"
                                    className="flex-1 bg-transparent outline-none border-1 rounded-4xl border-gray-100 text-gray-600 text-lg placeholder-gray-400 font-medium placeholder-left" style={{ marginLeft: "1rem", padding: '.2rem', paddingLeft: "1rem" }}
                                />
                            </div>
                            {isSubmitted && validationErrors.email && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{validationErrors.email}</span>
                                </div>
                            )}
                            {apiError && apiError.toLowerCase().includes("email") && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{apiError}</span>
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex items-center bg-[#F6FFFA] rounded-[20px] p-2 pl-8 pr-4 shadow-sm border border-gray-100 w-full" style={{ padding: '1rem' }}>
                                <div className="flex items-center gap-4 w-48 shrink-0">
                                    <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    <span className="text-gray-800 font-bold text-lg">Mobile No.</span>
                                </div>

                                <div className="h-8 w-[2px] bg-gray-200 mx-4"></div>

                                <div className="flex items-center flex-1 border-1 rounded-4xl border-gray-100">
                                    <div className="flex items-center gap-2 mr-3">
                                        <span className="text-xl">🇮🇳</span>
                                        <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                    </div>
                                    <span className="text-gray-800 font-medium mr-2 text-lg">+91</span>
                                    <input
                                        type="tel"
                                        name="mobileNo"
                                        value={contactDetails.mobileNo}
                                        onChange={handleContactInput}
                                        placeholder="Your mobile"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-lg placeholder-gray-400 font-medium" style={{ padding: '.2rem' }}
                                        maxLength={10}
                                    />
                                </div>
                            </div>
                            {isSubmitted && validationErrors.mobileNo && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{validationErrors.mobileNo}</span>
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex items-center bg-[#F6FFFA] rounded-[20px] p-2 pl-8 pr-4 shadow-sm border border-gray-100 w-full" style={{ padding: '1rem' }}>
                                <div className="flex items-center gap-4 w-48 shrink-0">
                                    <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <span className="text-gray-800 font-bold text-lg">Password</span>
                                </div>

                                <div className="h-8 w-[2px] bg-gray-200 mx-4"></div>

                                <div className="flex items-center flex-1 border-1 rounded-4xl border-gray-100" style={{ marginLeft: "1rem" }}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={contactDetails.password || ''}
                                        onChange={handleContactInput}
                                        placeholder="Create password"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-lg placeholder-gray-400 font-medium placeholder-left" style={{ padding: '.2rem', paddingLeft: "1rem" }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="mr-3 text-gray-500 hover:text-gray-700 focus:outline-none" style={{ marginRight: '1rem' }}
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 a3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            {isSubmitted && validationErrors.password && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{validationErrors.password}</span>
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex items-center bg-[#F6FFFA] rounded-[20px] p-2 pl-8 pr-4 shadow-sm border border-gray-100 w-full" style={{ padding: '1rem' }}>
                                <div className="flex items-center gap-4 w-48 shrink-0">
                                    <svg className="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 a9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-800 font-bold text-lg">Confirm</span>
                                </div>

                                <div className="h-8 w-[2px] bg-gray-200 mx-4"></div>

                                <div className="flex items-center flex-1 border-1 rounded-4xl border-gray-100" style={{ marginLeft: "1rem" }}>
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={contactDetails.confirmPassword || ''}
                                        onChange={handleContactInput}
                                        placeholder="Re-enter password"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-lg placeholder-gray-400 font-medium placeholder-left" style={{ padding: '.2rem', paddingLeft: "1rem" }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="mr-3 text-gray-500 hover:text-gray-700 focus:outline-none" style={{ marginRight: '1rem' }}
                                    >
                                        {showConfirmPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 a3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            {isSubmitted && validationErrors.confirmPassword && (
                                <div className="absolute left-[102%] top-1/2 -translate-y-1/2 w-64 p-3 bg-white border border-red-200 rounded-xl shadow-xl flex items-center gap-3 z-10 animate-fade-in sm:hidden md:flex">
                                    <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-red-200 transform rotate-45"></div>
                                    <svg className="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-gray-700 text-sm font-medium">{validationErrors.confirmPassword}</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="md:hidden flex flex-col gap-1 w-full mt-2">
                        <div className="relative">
                            <div className="flex flex-col w-full">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-gray-800 font-bold text-sm">Student name</span>
                                </div>
                                <input
                                    type="text"
                                    name="studentName"
                                    value={contactDetails.studentName}
                                    onChange={handleContactInput}
                                    placeholder="Enter student's name"
                                    className="outline-none bg-white text-gray-600 text-base placeholder-gray-400 font-medium py-2 px-3 border border-gray-200 rounded-lg"
                                />
                            </div>
                            {isSubmitted && validationErrors.studentName && (
                                <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                    {validationErrors.studentName}
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex flex-col w-full">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-gray-800 font-bold text-sm">Email</span>
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    value={contactDetails.email}
                                    onChange={handleContactInput}
                                    placeholder="Enter your email"
                                    className="outline-none bg-white text-gray-600 text-base placeholder-gray-400 font-medium py-2 px-3 border border-gray-200 rounded-lg"
                                />
                            </div>
                            {isSubmitted && validationErrors.email && !apiError?.toLowerCase().includes("email") && (
                                <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                    {validationErrors.email}
                                </div>
                            )}
                            {apiError && apiError.toLowerCase().includes("email") && (
                                <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                    {apiError}
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex flex-col w-full">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-gray-800 font-bold text-sm">Mobile No.</span>
                                </div>
                                <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">🇮🇳</span>
                                        <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                    </div>
                                    <span className="text-gray-800 font-medium mx-2 text-base">+91</span>
                                    <input
                                        type="tel"
                                        name="mobileNo"
                                        value={contactDetails.mobileNo}
                                        onChange={handleContactInput}
                                        placeholder="Enter mobile"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-base placeholder-gray-400 font-medium py-1"
                                        maxLength={10}
                                    />
                                </div>
                            </div>
                            {isSubmitted && validationErrors.mobileNo && (
                                <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                    {validationErrors.mobileNo}
                                </div>
                            )}
                        </div>
                        <div className="relative">
                            <div className="flex flex-col w-full">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-gray-800 font-bold text-sm">Password</span>
                                </div>
                                <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={contactDetails.password || ''}
                                        onChange={handleContactInput}
                                        placeholder="Create password"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-base placeholder-gray-400 font-medium py-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="ml-2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 a3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div className="flex flex-col w-full">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-gray-800 font-bold text-sm">Confirm Password</span>
                                </div>
                                <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-1">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="confirmPassword"
                                        value={contactDetails.confirmPassword || ''}
                                        onChange={handleContactInput}
                                        placeholder="Confirm password"
                                        className="flex-1 bg-transparent outline-none text-gray-600 text-base placeholder-gray-400 font-medium py-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="ml-2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                    >
                                        {showConfirmPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 a3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>
                            {isSubmitted && validationErrors.password && (
                                <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                    {validationErrors.password}
                                </div>
                            )}
                        </div>

                        {isSubmitted && validationErrors.confirmPassword && (
                            <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 a1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                                {validationErrors.confirmPassword}
                            </div>
                        )}
                    </div>

                    <div className="mt-8 w-full">
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className={`
                                w-full text-lg font-bold rounded-lg transition-all duration-300 py-4
                                ${!isSubmitting
                                    ? 'bg-[#7ccff8] text-[#1a1a1a] shadow-md active:scale-95 cursor-pointer hover:bg-[#7ccff8]'
                                    : 'bg-[#F3F4F6] text-gray-400 cursor-not-allowed'
                                }
                            `}
                        >
                            {isSubmitting ? 'Processing...' : 'Done'}
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderCompletion = () => (
        <div className="h-full flex flex-col justify-center items-center">
            <div className="flex items-center space-x-3 mb-8">
                <svg className="w-10 h-10 text-[#10B981]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 a9 9 0 0118 0z"></path>
                </svg>
                <span className="text-2xl font-bold text-gray-800">Registration Complete!</span>
            </div>

            <h2 className="text-4xl font-bold text-gray-800 mb-6 text-left">Thank You!</h2>

        </div>
    );

    return (
        <div className="font-sans bg-app-gradient h-screen w-screen flex flex-col items-center justify-start pt-16 md:pt-0 md:justify-center overflow-y-auto md:overflow-hidden fixed top-0 left-0 z-50">

            <div className="card-stack-container w-screen max-w-none mb-4">
                <div id="card-container">
                    {Object.keys(STEPS).map(key => {
                        const stepNum = parseInt(key);
                        let className = 'step-card';

                        if (isComplete) {
                            className += ' previous';
                        } else {
                            if (stepNum === currentStep) className += ' active';
                            else if (stepNum < currentStep) className += ' previous';
                            else className += ' next';
                        }

                        return (
                            <div key={stepNum} id={`step-${stepNum}`} className={className}>
                                {stepNum === 0 && renderWelcome()}
                                {stepNum === 1 && renderGradeSelection()}
                                {stepNum === 2 && renderCourseSelection()}
                                {stepNum === 3 && renderContactDetails()}
                                {stepNum === 4 && renderVerifyEmail()}
                            </div>
                        );
                    })}

                    <div className={`step-card ${isComplete ? 'active' : 'next'}`} id="step-completion">
                        {renderCompletion()}
                    </div>
                </div>
            </div>

            <div
                id="icon-navigation"
                className="icon-navigation"
                style={{ display: isComplete ? 'none' : undefined }}
            >
                <div className="relative w-full h-full overflow-hidden">
                    <div
                        className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border-gray-300 ${isMobile ? 'h-0 w-[80%] border-t-2 border-dotted' : 'w-0 h-[80%] border-l-2 border-dotted'}`}
                        style={{ zIndex: 0 }}
                    ></div>
                    {Object.keys(STEPS).map((key) => {
                        const stepNum = parseInt(key);
                        const step = STEPS[stepNum];

                        const spacing = isMobile ? 80 : 120;
                        const offset = stepNum - currentStep;

                        const styleProp = isMobile ? {
                            left: `calc(50% + ${offset * spacing}px)`,
                            top: '50%',
                        } : {
                            top: `calc(50% + ${offset * spacing}px)`,
                            left: '50%',
                        };

                        const isVisible = Math.abs(offset) <= (isMobile ? 2 : 1);
                        return (
                            <div
                                key={stepNum}
                                className={`nav-icon ${step.color} ${step.textColor} ${getIconStateClass(stepNum)}`}
                                data-step={stepNum}
                                style={{
                                    ...styleProp,
                                    opacity: isVisible ? undefined : 0,
                                    pointerEvents: isVisible ? 'auto' : 'none',
                                    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s'
                                }}
                                onClick={() => {
                                    if (stepNum <= currentStep) goToStep(stepNum);
                                }}
                            >
                                {step.icon}
                            </div>
                        );
                    })}
                </div>
            </div>

        </div>
    );
};

export default RegisterPage;