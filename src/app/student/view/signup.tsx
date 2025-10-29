// import React, { useState, useEffect } from "react";
// import { FaTimes } from "react-icons/fa";
// // import { FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
// import axios from "axios";

// type SignupPanelProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   onSignupSuccess: (user: any) => void; 
// };

// interface BoardOption {
//   id: number;
//   name: string;
// }

// interface ClassOption {
//   id: number;
//   name: string;
//   boardId: number;
// }

// const SignupPanel: React.FC<SignupPanelProps> = ({
//   isOpen,
//   onClose,
//   onSignupSuccess,
// }) => {
//   const [role, ] = useState<"student" | "teacher">("student");
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [email, setEmail] = useState("");
//   const [mobile, setMobile] = useState("");
//   const [password, setPassword] = useState("");
//   const [passwordConfirmation, setPasswordConfirmation] = useState("");
//   const [selectedBoard, setSelectedBoard] = useState<number | "">("");
//   const [selectedClass, setSelectedClass] = useState<number | "">("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [filteredClasses, setFilteredClasses] = useState<ClassOption[]>([]);

//   const boards: BoardOption[] = [
//     { id: 1, name: "ICSE" },
//     { id: 3, name: "CBSE" },
//   ];
//   const allClasses: ClassOption[] = [
//     { id: 2, name: "Class 10", boardId: 1 }, 
//     { id: 4, name: "Class 10", boardId: 3 },
//     { id: 5, name: "Class 11", boardId: 3 }, 
//   ];

//   useEffect(() => {
//     if (selectedBoard) {
//       const filtered = allClasses.filter(cls => cls.boardId === selectedBoard);
//       setFilteredClasses(filtered);
//       if (selectedClass && !filtered.some(cls => cls.id === selectedClass)) {
//         setSelectedClass("");
//       }
//     } else {
//       setFilteredClasses([]);
//       setSelectedClass("");
//     }
//   }, [selectedBoard, selectedClass]);

//   const validateForm = () => {
//     if (!firstName || !lastName || !email || !mobile || !password || !passwordConfirmation || !selectedBoard) {
//       setError("All fields are required.");
//       return false;
//     }
//     if (role === "student" && !selectedClass) {
//       setError("Please select a class for student registration.");
//       return false;
//     }
//     const nameRegex = /^[A-Za-z\s]+$/;
//     if (!nameRegex.test(firstName)) {
//       setError("First name should not contain numbers or special characters.");
//       return false;
//     }
//     if (!nameRegex.test(lastName)) {
//       setError("Last name should not contain numbers or special characters.");
//       return false;
//     }
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       setError("Please enter a valid email address.");
//       return false;
//     }
//     const mobileRegex = /^[0-9]{10}$/;
//     if (!mobileRegex.test(mobile)) {
//       setError("Please enter a valid 10-digit mobile number.");
//       return false;
//     }
//     if (password.length < 8 || password.length > 14) {
//       setError("Password must be between 8 and 14 characters.");
//       return false;
//     }
//     if (password !== passwordConfirmation) {
//       setError("Passwords do not match.");
//       return false;
//     }
//     return true;
//   };

//   const handleSignup = async () => {
//     setError("");
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);
//     setMessage("");

//     try {
//       const mobileNumber = parseInt(mobile, 10);
//       const url = "https://lms.hawc.in/api/register/student";
//       const requestData = {
//         name: `${firstName}${lastName}`,
//         email,
//         password,
//         password_confirmation: passwordConfirmation,
//         mobile: mobileNumber,
//         board_id: selectedBoard,
//         class_id: selectedClass,
//       };

//       console.log("Sending data:", requestData);

//       const response = await axios.post(url, requestData, {
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//         },
//       });

//       const { message: responseMessage, user } = response.data;
//       setMessage(responseMessage);

//       setFirstName("");
//       setLastName("");
//       setEmail("");
//       setMobile("");
//       setPassword("");
//       setPasswordConfirmation("");
//       setSelectedBoard("");
//       setSelectedClass("");

//       if (user) {
//         localStorage.setItem("user", JSON.stringify(user));
//         onSignupSuccess(user);
//       }

//       onClose();
//     } catch (err: any) {
//       console.error("Registration error:", err);

//       if (err.response) {
//         if (err.response.status === 404) {
//           setError("Registration endpoint not found. Please contact support.");
//         } else if (err.response.status >= 500) {
//           setError("Server error. Please try again later.");
//         } else if (err.response.data && err.response.data.errors) {
//           const serverErrors = err.response.data.errors;
//           const errorMessage = Object.keys(serverErrors)
//             .map((key) => `${key}: ${serverErrors[key].join(", ")}`)
//             .join("\n");
//           setError(errorMessage);
//         } else if (err.response.data.message) {
//           setError(err.response.data.message);
//         } else {
//           setError("Registration failed. Please try again.");
//         }
//       } else if (err.request) {
//         setError("Network error. Please check your connection and try again.");
//       } else {
//         setError("An unexpected error occurred. Please try again.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"></div>
//       )}
//       <div
//         className={`fixed top-0 right-0 scrollbar-hide h-full w-80 md:w-[400px] lg:w-[500px] bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 z-50 ${
//           isOpen ? "translate-x-0" : "translate-x-full"
//         } flex flex-col overflow-y-auto`}
//       >
//         <div className="flex items-center p-4 mt-9">
//           <button
//             onClick={onClose}
//             className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mr-4 mt-0 mb-12"
//           >
//             <FaTimes size={24} />
//           </button>
//           <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-left w-full mt-10">
//             Sign Up
//           </h2>
//         </div>

//         <div className="flex flex-col items-center justify-start flex-1 p-4 gap-3 -mt-4">
//           {error && (
//             <p className="text-red-500 text-xs p-2 bg-red-50 rounded-md w-64 sm:w-72 md:w-80 whitespace-pre-line">
//               {error}
//             </p>
//           )}
//           {message && (
//             <p className="text-green-600 text-xs p-2 bg-green-50 rounded-md w-64 sm:w-72 md:w-80">
//               {message}
//             </p>
//           )}
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80 mb-2">
//             {/* <div
//               onClick={() => setRole("student")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "student"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
              
//               <FaUserGraduate className="mx-auto mb-1" />
//               Student
//             </div> */}

//             {/* <div
//               onClick={() => setRole("teacher")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "teacher"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
//               <FaChalkboardTeacher className="mx-auto mb-1" />
//               Teacher
//             </div> */}
//           </div>
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 First Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="First Name"
//                 value={firstName}
//                 onChange={(e) => setFirstName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Last Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="Last Name"
//                 value={lastName}
//                 onChange={(e) => setLastName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Email
//             </label>
//             <input
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Mobile
//             </label>
//             <input
//               type="tel"
//               placeholder="Enter your mobile number"
//               value={mobile}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 setMobile(value);
//               }}
//               maxLength={10}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Password
//               </label>
//               <input
//                 type="password"
//                 placeholder="Password (8-14 chars)"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Confirm Password
//               </label>
//               <input
//                 type="password"
//                 placeholder="Confirm Password"
//                 value={passwordConfirmation}
//                 onChange={(e) => setPasswordConfirmation(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Select Board
//               </label>
//               <select
//                 value={selectedBoard}
//                 onChange={(e) =>
//                   setSelectedBoard(e.target.value ? Number(e.target.value) : "")
//                 }
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               >
//                 <option value="">Select Board</option>
//                 {boards.map((board) => (
//                   <option key={board.id} value={board.id}>
//                     {board.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             {role === "student" && (
//               <div className="flex-1">
//                 <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                   Select Class
//                 </label>
//                 <select
//                   value={selectedClass}
//                   onChange={(e) =>
//                     setSelectedClass(e.target.value ? Number(e.target.value) : "")
//                   }
//                   disabled={!selectedBoard}
//                   className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//                 >
//                   <option value="">Select Class</option>
//                   {filteredClasses.map((cls) => (
//                     <option key={cls.id} value={cls.id}>
//                       {cls.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             )}
//           </div>

//           <button
//             onClick={handleSignup}
//             disabled={loading}
//             style={{ backgroundColor: "#595959" }}
//             className="w-64 sm:w-72 md:w-80 text-white py-2 text-sm rounded mt-4 hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
//           >
//             {loading ? "Signing up..." : "Continue"}
//           </button>

//           <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center mt-2 leading-snug">
//             By clicking on Continue, I accept the{" "}
//             <span className="underline cursor-pointer">Terms & Conditions</span>,{" "}
//             <span className="underline cursor-pointer">Privacy Policy</span> &{" "}
//             <span className="underline cursor-pointer">Refund Policy</span>
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SignupPanel;











// import React, { useState, useEffect } from "react";
// import { FaTimes } from "react-icons/fa";
// import { FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
// import axios from "axios";

// type SignupPanelProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   onSignupSuccess: (user: any) => void; 
// };

// interface BoardOption {
//   id: number;
//   name: string;
// }

// interface ClassOption {
//   id: number;
//   name: string;
//   boardId: number;
// }

// const SignupPanel: React.FC<SignupPanelProps> = ({
//   isOpen,
//   onClose,
//   onSignupSuccess,
// }) => {
//   const [role, setRole] = useState<"student" | "teacher">("student");
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [email, setEmail] = useState("");
//   const [mobile, setMobile] = useState("");
//   const [password, setPassword] = useState("");
//   const [passwordConfirmation, setPasswordConfirmation] = useState("");
//   const [selectedBoard, setSelectedBoard] = useState<number | "">("");
//   const [selectedClass, setSelectedClass] = useState<number | "">("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [filteredClasses, setFilteredClasses] = useState<ClassOption[]>([]);

//   const boards: BoardOption[] = [
//     { id: 1, name: "ICSE" },
//     { id: 3, name: "CBSE" },
//   ];
//   const allClasses: ClassOption[] = [
//     { id: 2, name: "Class 10", boardId: 1 }, 
//     { id: 4, name: "Class 10", boardId: 3 },
//     { id: 5, name: "Class 11", boardId: 3 }, 
//   ];

//   useEffect(() => {
//     if (selectedBoard) {
//       const filtered = allClasses.filter(cls => cls.boardId === selectedBoard);
//       setFilteredClasses(filtered);
//       if (selectedClass && !filtered.some(cls => cls.id === selectedClass)) {
//         setSelectedClass("");
//       }
//     } else {
//       setFilteredClasses([]);
//       setSelectedClass("");
//     }
//   }, [selectedBoard, selectedClass]);

//   const validateForm = () => {
//     if (!firstName || !lastName || !email || !mobile || !password || !passwordConfirmation || !selectedBoard) {
//       setError("All fields are required.");
//       return false;
//     }
//     if (role === "student" && !selectedClass) {
//       setError("Please select a class for student registration.");
//       return false;
//     }
//     const nameRegex = /^[A-Za-z\s]+$/;
//     if (!nameRegex.test(firstName)) {
//       setError("First name should not contain numbers or special characters.");
//       return false;
//     }
//     if (!nameRegex.test(lastName)) {
//       setError("Last name should not contain numbers or special characters.");
//       return false;
//     }
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       setError("Please enter a valid email address.");
//       return false;
//     }
//     const mobileRegex = /^[0-9]{10}$/;
//     if (!mobileRegex.test(mobile)) {
//       setError("Please enter a valid 10-digit mobile number.");
//       return false;
//     }
//     if (password.length < 8 || password.length > 14) {
//       setError("Password must be between 8 and 14 characters.");
//       return false;
//     }
//     if (password !== passwordConfirmation) {
//       setError("Passwords do not match.");
//       return false;
//     }
//     return true;
//   };

//   const handleSignup = async () => {
//     setError("");
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);
//     setMessage("");

//     try {
//       const mobileNumber = parseInt(mobile, 10);

//       // Different API + payload based on role
//       let url = "";
//       let requestData: any = {
//         name: `${firstName} ${lastName}`,
//         email,
//         password,
//         password_confirmation: passwordConfirmation,
//         mobile: mobileNumber,
//         board_id: selectedBoard,
//       };

//       if (role === "student") {
//         url = "http://lms.hawc.in/api/register/student";
//         requestData.class_id = selectedClass;
//       } else {
//         url = "http://lms.hawc.in/api/register/lecturer";
//         // Teachers don't need class_id
//         delete requestData.class_id;
//       }

//       console.log("Sending data:", requestData);

//       const response = await axios.post(url, requestData, {
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//         },
//       });

//       const { message: responseMessage, user } = response.data;
//       setMessage(responseMessage);

//       setFirstName("");
//       setLastName("");
//       setEmail("");
//       setMobile("");
//       setPassword("");
//       setPasswordConfirmation("");
//       setSelectedBoard("");
//       setSelectedClass("");

//       if (user) {
//         localStorage.setItem("user", JSON.stringify(user));
//         onSignupSuccess(user);
//       }

//       onClose();
//     } catch (err: any) {
//       console.error("Registration error:", err);

//       if (err.response) {
//         if (err.response.status === 404) {
//           setError("Registration endpoint not found. Please contact support.");
//         } else if (err.response.status >= 500) {
//           setError("Server error. Please try again later.");
//         } else if (err.response.data && err.response.data.errors) {
//           const serverErrors = err.response.data.errors;
//           const errorMessage = Object.keys(serverErrors)
//             .map((key) => `${key}: ${serverErrors[key].join(", ")}`)
//             .join("\n");
//           setError(errorMessage);
//         } else if (err.response.data.message) {
//           setError(err.response.data.message);
//         } else {
//           setError("Registration failed. Please try again.");
//         }
//       } else if (err.request) {
//         setError("Network error. Please check your connection and try again.");
//       } else {
//         setError("An unexpected error occurred. Please try again.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"></div>
//       )}
//       <div
//         className={`fixed top-0 right-0 scrollbar-hide h-full w-80 md:w-[400px] lg:w-[500px] bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 z-50 ${
//           isOpen ? "translate-x-0" : "translate-x-full"
//         } flex flex-col overflow-y-auto`}
//       >
//         <div className="flex items-center p-4 mt-9">
//           <button
//             onClick={onClose}
//             className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mr-4 mt-0 mb-12"
//           >
//             <FaTimes size={24} />
//           </button>
//           <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-left w-full mt-10">
//             Sign Up
//           </h2>
//         </div>

//         <div className="flex flex-col items-center justify-start flex-1 p-4 gap-3 -mt-4">
//           {error && (
//             <p className="text-red-500 text-xs p-2 bg-red-50 rounded-md w-64 sm:w-72 md:w-80 whitespace-pre-line">
//               {error}
//             </p>
//           )}
//           {message && (
//             <p className="text-green-600 text-xs p-2 bg-green-50 rounded-md w-64 sm:w-72 md:w-80">
//               {message}
//             </p>
//           )}

//           {/* Role Selection */}
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80 mb-2">
//             <div
//               onClick={() => setRole("student")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "student"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
//               <FaUserGraduate className="mx-auto mb-1" />
//               Student
//             </div>
//             <div
//               onClick={() => setRole("teacher")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "teacher"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
//               <FaChalkboardTeacher className="mx-auto mb-1" />
//               Teacher
//             </div>
//           </div>

//           {/* Form Fields */}
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 First Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="First Name"
//                 value={firstName}
//                 onChange={(e) => setFirstName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Last Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="Last Name"
//                 value={lastName}
//                 onChange={(e) => setLastName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Email
//             </label>
//             <input
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Mobile
//             </label>
//             <input
//               type="tel"
//               placeholder="Enter your mobile number"
//               value={mobile}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 setMobile(value);
//               }}
//               maxLength={10}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Password
//               </label>
//               <input
//                 type="password"
//                 placeholder="Password (8-14 chars)"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Confirm Password
//               </label>
//               <input
//                 type="password"
//                 placeholder="Confirm Password"
//                 value={passwordConfirmation}
//                 onChange={(e) => setPasswordConfirmation(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Select Board
//               </label>
//               <select
//                 value={selectedBoard}
//                 onChange={(e) =>
//                   setSelectedBoard(e.target.value ? Number(e.target.value) : "")
//                 }
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               >
//                 <option value="">Select Board</option>
//                 {boards.map((board) => (
//                   <option key={board.id} value={board.id}>
//                     {board.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             {role === "student" && (
//               <div className="flex-1">
//                 <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                   Select Class
//                 </label>
//                 <select
//                   value={selectedClass}
//                   onChange={(e) =>
//                     setSelectedClass(e.target.value ? Number(e.target.value) : "")
//                   }
//                   disabled={!selectedBoard}
//                   className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//                 >
//                   <option value="">Select Class</option>
//                   {filteredClasses.map((cls) => (
//                     <option key={cls.id} value={cls.id}>
//                       {cls.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             )}
//           </div>

//           <button
//             onClick={handleSignup}
//             disabled={loading}
//             style={{ backgroundColor: "#595959" }}
//             className="w-64 sm:w-72 md:w-80 text-white py-2 text-sm rounded mt-4 hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
//           >
//             {loading ? "Signing up..." : "Continue"}
//           </button>

//           <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center mt-2 leading-snug">
//             By clicking on Continue, I accept the{" "}
//             <span className="underline cursor-pointer">Terms & Conditions</span>,{" "}
//             <span className="underline cursor-pointer">Privacy Policy</span> &{" "}
//             <span className="underline cursor-pointer">Refund Policy</span>
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SignupPanel;










// import React, { useState, useEffect } from "react";
// import { FaTimes, FaEye, FaEyeSlash } from "react-icons/fa";
// // import { FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
// import axios from "axios";

// type SignupPanelProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   onSignupSuccess: (user: any) => void; 
// };

// interface BoardOption {
//   id: number;
//   name: string;
// }

// interface ClassOption {
//   id: number;
//   name: string;
//   boardId: number;
// }

// const SignupPanel: React.FC<SignupPanelProps> = ({
//   isOpen,
//   onClose,
//   onSignupSuccess,
// }) => {
//   const [role, ] = useState<"student" | "teacher">("student");
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [email, setEmail] = useState("");
//   const [mobile, setMobile] = useState("");
//   const [password, setPassword] = useState("");
//   const [passwordConfirmation, setPasswordConfirmation] = useState("");
//   const [selectedBoard, setSelectedBoard] = useState<number | "">("");
//   const [selectedClass, setSelectedClass] = useState<number | "">("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [filteredClasses, setFilteredClasses] = useState<ClassOption[]>([]);
//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const boards: BoardOption[] = [
//     { id: 1, name: "ICSE" },
//     { id: 3, name: "CBSE" },
//   ];
//   const allClasses: ClassOption[] = [
//     { id: 2, name: "Class 10", boardId: 1 }, 
//     { id: 4, name: "Class 10", boardId: 3 },
//     { id: 5, name: "Class 11", boardId: 3 }, 
//   ];

//   useEffect(() => {
//     if (selectedBoard) {
//       const filtered = allClasses.filter(cls => cls.boardId === selectedBoard);
//       setFilteredClasses(filtered);
//       if (selectedClass && !filtered.some(cls => cls.id === selectedClass)) {
//         setSelectedClass("");
//       }
//     } else {
//       setFilteredClasses([]);
//       setSelectedClass("");
//     }
//   }, [selectedBoard, selectedClass]);

//   const validateForm = () => {
//     if (!firstName || !lastName || !email || !mobile || !password || !passwordConfirmation || !selectedBoard) {
//       setError("All fields are required.");
//       return false;
//     }
//     if (role === "student" && !selectedClass) {
//       setError("Please select a class for student registration.");
//       return false;
//     }
//     const nameRegex = /^[A-Za-z\s]+$/;
//     if (!nameRegex.test(firstName)) {
//       setError("First name should not contain numbers or special characters.");
//       return false;
//     }
//     if (!nameRegex.test(lastName)) {
//       setError("Last name should not contain numbers or special characters.");
//       return false;
//     }
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       setError("Please enter a valid email address.");
//       return false;
//     }
//     const mobileRegex = /^[0-9]{10}$/;
//     if (!mobileRegex.test(mobile)) {
//       setError("Please enter a valid 10-digit mobile number.");
//       return false;
//     }
//     if (password.length < 8 || password.length > 14) {
//       setError("Password must be between 8 and 14 characters.");
//       return false;
//     }
//     if (password !== passwordConfirmation) {
//       setError("Passwords do not match.");
//       return false;
//     }
//     return true;
//   };

//   const handleSignup = async () => {
//     setError("");
//     if (!validateForm()) {
//       return;
//     }

//     setLoading(true);
//     setMessage("");

//     try {
//       const mobileNumber = parseInt(mobile, 10);
//       const url = "https://lms.hawc.in/api/register/student";
//       const requestData = {
//         name: `${firstName}${lastName}`,
//         email,
//         password,
//         password_confirmation: passwordConfirmation,
//         mobile: mobileNumber,
//         board_id: selectedBoard,
//         class_id: selectedClass,
//       };

//       console.log("Sending data:", requestData);

//       const response = await axios.post(url, requestData, {
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//         },
//       });

//       const { message: responseMessage, user } = response.data;
//       setMessage(responseMessage);

//       setFirstName("");
//       setLastName("");
//       setEmail("");
//       setMobile("");
//       setPassword("");
//       setPasswordConfirmation("");
//       setSelectedBoard("");
//       setSelectedClass("");

//       if (user) {
//         localStorage.setItem("user", JSON.stringify(user));
//         onSignupSuccess(user);
//       }

//       onClose();
//     } catch (err: any) {
//       console.error("Registration error:", err);

//       if (err.response) {
//         if (err.response.status === 404) {
//           setError("Registration endpoint not found. Please contact support.");
//         } else if (err.response.status >= 500) {
//           setError("Server error. Please try again later.");
//         } else if (err.response.data && err.response.data.errors) {
//           const serverErrors = err.response.data.errors;
//           const errorMessage = Object.keys(serverErrors)
//             .map((key) => `${key}: ${serverErrors[key].join(", ")}`)
//             .join("\n");
//           setError(errorMessage);
//         } else if (err.response.data.message) {
//           setError(err.response.data.message);
//         } else {
//           setError("Registration failed. Please try again.");
//         }
//       } else if (err.request) {
//         setError("Network error. Please check your connection and try again.");
//       } else {
//         setError("An unexpected error occurred. Please try again.");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <>
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"></div>
//       )}
//       <div
//         className={`fixed top-0 right-0 scrollbar-hide h-full w-80 md:w-[400px] lg:w-[500px] bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 z-50 ${
//           isOpen ? "translate-x-0" : "translate-x-full"
//         } flex flex-col overflow-y-auto`}
//       >
//         <div className="flex items-center p-4 mt-9">
//           <button
//             onClick={onClose}
//             className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mr-4 mt-0 mb-12"
//           >
//             <FaTimes size={24} />
//           </button>
//           <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-left w-full mt-10">
//             Sign Up
//           </h2>
//         </div>

//         <div className="flex flex-col items-center justify-start flex-1 p-4 gap-3 -mt-4">
//           {error && (
//             <p className="text-red-500 text-xs p-2 bg-red-50 rounded-md w-64 sm:w-72 md:w-80 whitespace-pre-line">
//               {error}
//             </p>
//           )}
//           {message && (
//             <p className="text-green-600 text-xs p-2 bg-green-50 rounded-md w-64 sm:w-72 md:w-80">
//               {message}
//             </p>
//           )}
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80 mb-2">
//             {/* <div
//               onClick={() => setRole("student")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "student"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
              
//               <FaUserGraduate className="mx-auto mb-1" />
//               Student
//             </div> */}

//             {/* <div
//               onClick={() => setRole("teacher")}
//               className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
//                 role === "teacher"
//                   ? "bg-gray-800 text-white border-gray-800"
//                   : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
//               }`}
//             >
//               <FaChalkboardTeacher className="mx-auto mb-1" />
//               Teacher
//             </div> */}
//           </div>
//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 First Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="First Name"
//                 value={firstName}
//                 onChange={(e) => setFirstName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Last Name
//               </label>
//               <input
//                 type="text"
//                 placeholder="Last Name"
//                 value={lastName}
//                 onChange={(e) => setLastName(e.target.value)}
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//             </div>
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Email
//             </label>
//             <input
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="w-64 sm:w-72 md:w-80">
//             <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//               Mobile
//             </label>
//             <input
//               type="tel"
//               placeholder="Enter your mobile number"
//               value={mobile}
//               onChange={(e) => {
//                 const value = e.target.value.replace(/\D/g, "");
//                 setMobile(value);
//               }}
//               maxLength={10}
//               className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//             />
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1 relative">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Password
//               </label>
//               <input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Password (8-14 chars)"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full p-2 pr-10 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//               <button
//                 type="button"
//                 className="absolute right-3 top-8 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
//                 onClick={() => setShowPassword(!showPassword)}
//               >
//                 {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
//               </button>
//             </div>
//             <div className="flex-1 relative">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Confirm Password
//               </label>
//               <input
//                 type={showConfirmPassword ? "text" : "password"}
//                 placeholder="Confirm Password"
//                 value={passwordConfirmation}
//                 onChange={(e) => setPasswordConfirmation(e.target.value)}
//                 className="w-full p-2 pr-10 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               />
//               <button
//                 type="button"
//                 className="absolute right-3 top-8 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
//                 onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//               >
//                 <div className="  ">
//                 {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
//                 </div>
//               </button>
//             </div>
//           </div>

//           <div className="flex gap-4 w-64 sm:w-72 md:w-80">
//             <div className="flex-1">
//               <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                 Select Board
//               </label>
//               <select
//                 value={selectedBoard}
//                 onChange={(e) =>
//                   setSelectedBoard(e.target.value ? Number(e.target.value) : "")
//                 }
//                 className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//               >
//                 <option value="">Select Board</option>
//                 {boards.map((board) => (
//                   <option key={board.id} value={board.id}>
//                     {board.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//             {role === "student" && (
//               <div className="flex-1">
//                 <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
//                   Select Class
//                 </label>
//                 <select
//                   value={selectedClass}
//                   onChange={(e) =>
//                     setSelectedClass(e.target.value ? Number(e.target.value) : "")
//                   }
//                   disabled={!selectedBoard}
//                   className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
//                 >
//                   <option value="">Select Class</option>
//                   {filteredClasses.map((cls) => (
//                     <option key={cls.id} value={cls.id}>
//                       {cls.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             )}
//           </div>

//           <button
//             onClick={handleSignup}
//             disabled={loading}
//             style={{ backgroundColor: "#595959" }}
//             className="w-64 sm:w-72 md:w-80 text-white py-2 text-sm rounded mt-4 hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
//           >
//             {loading ? "Signing up..." : "Continue"}
//           </button>

//           <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center mt-2 leading-snug">
//             By clicking on Continue, I accept the{" "}
//             <span className="underline cursor-pointer">Terms & Conditions</span>,{" "}
//             <span className="underline cursor-pointer">Privacy Policy</span> &{" "}
//             <span className="underline cursor-pointer">Refund Policy</span>
//           </p>
//         </div>
//       </div>
//     </>
//   );
// };

// export default SignupPanel;






import React, { useState, useEffect } from "react";
import { FaTimes, FaEye, FaEyeSlash } from "react-icons/fa";
// import { FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
import axios from "axios";

type SignupPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  onSignupSuccess: (user: any) => void; 
};

interface BoardOption {
  id: number;
  name: string;
}

interface ClassOption {
  id: number;
  name: string;
  boardId: number;
}

const SignupPanel: React.FC<SignupPanelProps> = ({
  isOpen,
  onClose,
  onSignupSuccess,
}) => {
  const [role, ] = useState<"student" | "teacher">("student");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [selectedBoard, setSelectedBoard] = useState<number | "">("");
  const [selectedClass, setSelectedClass] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filteredClasses, setFilteredClasses] = useState<ClassOption[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const boards: BoardOption[] = [
    { id: 1, name: "ICSE" },
    { id: 3, name: "CBSE" },
  ];
  const allClasses: ClassOption[] = [
    { id: 2, name: "Class 10", boardId: 1 }, 
    { id: 4, name: "Class 10", boardId: 3 },
    { id: 5, name: "Class 11", boardId: 3 }, 
  ];

  useEffect(() => {
    if (selectedBoard) {
      const filtered = allClasses.filter(cls => cls.boardId === selectedBoard);
      setFilteredClasses(filtered);
      if (selectedClass && !filtered.some(cls => cls.id === selectedClass)) {
        setSelectedClass("");
      }
    } else {
      setFilteredClasses([]);
      setSelectedClass("");
    }
  }, [selectedBoard, selectedClass]);

  const validateForm = () => {
    if (!firstName || !lastName || !email || !mobile || !password || !passwordConfirmation || !selectedBoard) {
      setError("All fields are required.");
      return false;
    }
    if (role === "student" && !selectedClass) {
      setError("Please select a class for student registration.");
      return false;
    }
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(firstName)) {
      setError("First name should not contain numbers or special characters.");
      return false;
    }
    if (!nameRegex.test(lastName)) {
      setError("Last name should not contain numbers or special characters.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return false;
    }
    if (password.length < 8 || password.length > 14) {
      setError("Password must be between 8 and 14 characters.");
      return false;
    }
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    setError("");
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const mobileNumber = parseInt(mobile, 10);
      const url = "https://lms.hawc.in/api/register/student";
      const requestData = {
        name: `${firstName}${lastName}`,
        email,
        password,
        password_confirmation: passwordConfirmation,
        mobile: mobileNumber,
        board_id: selectedBoard,
        class_id: selectedClass,
      };

      console.log("Sending data:", requestData);

      const response = await axios.post(url, requestData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });

      const { message: responseMessage, user } = response.data;
      setMessage(responseMessage);

      setFirstName("");
      setLastName("");
      setEmail("");
      setMobile("");
      setPassword("");
      setPasswordConfirmation("");
      setSelectedBoard("");
      setSelectedClass("");

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        onSignupSuccess(user);
      }

      onClose();
    } catch (err: any) {
      console.error("Registration error:", err);

      if (err.response) {
        if (err.response.status === 404) {
          setError("Registration endpoint not found. Please contact support.");
        } else if (err.response.status >= 500) {
          // Handle server errors including email already exists
          if (err.response.data && typeof err.response.data === 'object') {
            const serverResponse = err.response.data;
            
            // Check for the specific response structure you're getting
            if (serverResponse.success === false && 
                serverResponse.message === "Validation Error." && 
                serverResponse.data === "Email already exists. Try different Email ID.") {
              setError("This email address is already registered. Please use a different email or try logging in.");
            }
            // Check for email already exists error in various possible response formats
            else if (serverResponse.message && serverResponse.message.toLowerCase().includes('email')) {
              setError("This email address is already registered. Please use a different email or try logging in.");
            } else if (serverResponse.errors && serverResponse.errors.email) {
              setError(`Email: ${serverResponse.errors.email.join(", ")}`);
            } else if (serverResponse.error && typeof serverResponse.error === 'string') {
              if (serverResponse.error.toLowerCase().includes('email') || 
                  serverResponse.error.toLowerCase().includes('already') ||
                  serverResponse.error.toLowerCase().includes('exist')) {
                setError("This email address is already registered. Please use a different email or try logging in.");
              } else {
                setError(serverResponse.error);
              }
            } else {
              setError("Registration failed. The email may already be registered. Please try a different email.");
            }
          } else {
            setError("Registration failed. The email may already be registered. Please try a different email or contact support.");
          }
        } else if (err.response.data && err.response.data.errors) {
          const serverErrors = err.response.data.errors;
          const errorMessage = Object.keys(serverErrors)
            .map((key) => `${key}: ${serverErrors[key].join(", ")}`)
            .join("\n");
          setError(errorMessage);
        } else if (err.response.data && err.response.data.message) {
          const errorMsg = err.response.data.message;
          if (errorMsg.toLowerCase().includes('email') || errorMsg.toLowerCase().includes('already')) {
            setError("This email address is already registered. Please use a different email or try logging in.");
          } else {
            setError(errorMsg);
          }
        } else {
          setError("Registration failed. Please try again.");
        }
      } else if (err.request) {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"></div>
      )}
      <div
        className={`fixed top-0 right-0 scrollbar-hide h-full w-80 md:w-[400px] lg:w-[500px] bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 z-50 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        } flex flex-col overflow-y-auto`}
      >
        <div className="flex items-center p-4 mt-9">
          <button
            onClick={onClose}
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white mr-4 mt-0 mb-12"
          >
            <FaTimes size={24} />
          </button>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white text-left w-full mt-10">
            Sign Up
          </h2>
        </div>

        <div className="flex flex-col items-center justify-start flex-1 p-4 gap-3 -mt-4">
          {error && (
            <p className="text-red-500 text-xs p-2 bg-red-50 rounded-md w-64 sm:w-72 md:w-80 whitespace-pre-line">
              {error}
            </p>
          )}
          {message && (
            <p className="text-green-600 text-xs p-2 bg-green-50 rounded-md w-64 sm:w-72 md:w-80">
              {message}
            </p>
          )}
          <div className="flex gap-4 w-64 sm:w-72 md:w-80 mb-2">
            {/* <div
              onClick={() => setRole("student")}
              className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
                role === "student"
                  ? "bg-gray-800 text-white border-gray-800"
                  : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              
              <FaUserGraduate className="mx-auto mb-1" />
              Student
            </div> */}

            {/* <div
              onClick={() => setRole("teacher")}
              className={`flex-1 p-3 cursor-pointer rounded-lg border text-center ${
                role === "teacher"
                  ? "bg-gray-800 text-white border-gray-800"
                  : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              }`}
            >
              <FaChalkboardTeacher className="mx-auto mb-1" />
              Teacher
            </div> */}
          </div>
          <div className="flex gap-4 w-64 sm:w-72 md:w-80">
            <div className="flex-1">
              <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                First Name
              </label>
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex-1">
              <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                Last Name
              </label>
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div className="w-64 sm:w-72 md:w-80">
            <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="w-64 sm:w-72 md:w-80">
            <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
              Mobile
            </label>
            <input
              type="tel"
              placeholder="Enter your mobile number"
              value={mobile}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setMobile(value);
              }}
              maxLength={10}
              className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-4 w-64 sm:w-72 md:w-80">
            <div className="flex-1 relative">
              <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password (8-14 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2 pr-10 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>
            <div className="flex-1 relative">
              <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  className="w-full p-2 pr-10 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-4 w-64 sm:w-72 md:w-80">
            <div className="flex-1">
              <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                Select Board
              </label>
              <select
                value={selectedBoard}
                onChange={(e) =>
                  setSelectedBoard(e.target.value ? Number(e.target.value) : "")
                }
                className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="">Select Board</option>
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.name}
                  </option>
                ))}
              </select>
            </div>
            {role === "student" && (
              <div className="flex-1">
                <label className="text-gray-700 dark:text-gray-300 text-xs self-start">
                  Select Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) =>
                    setSelectedClass(e.target.value ? Number(e.target.value) : "")
                  }
                  disabled={!selectedBoard}
                  className="w-full p-2 text-sm rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option value="">Select Class</option>
                  {filteredClasses.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button
            onClick={handleSignup}
            disabled={loading}
            style={{ backgroundColor: "#595959" }}
            className="w-64 sm:w-72 md:w-80 text-white py-2 text-sm rounded mt-4 hover:opacity-90 transition-opacity duration-200 disabled:opacity-50"
          >
            {loading ? "Signing up..." : "Continue"}
          </button>

          <p className="text-[10px] text-gray-500 dark:text-gray-400 text-center mt-2 leading-snug">
            By clicking on Continue, I accept the{" "}
            <span className="underline cursor-pointer">Terms & Conditions</span>,{" "}
            <span className="underline cursor-pointer">Privacy Policy</span> &{" "}
            <span className="underline cursor-pointer">Refund Policy</span>
          </p>
        </div>
      </div>
    </>
  );
};

export default SignupPanel;