// import React, { useEffect, useState } from "react";
// import { useHistory } from "react-router-dom";
// import { useAuth } from "../../auth/AuthContext"; 
// type User = {
//   name: string;
//   email: string;
//   role: string;
// };

// type Preferences = {
//   language: string;
//   dateFormat: string;
//   timezone: string;
// };

// type ProfilePageProps = {
//   isDarkMode: boolean;
// };
// const BillingPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
//   return (
//     <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
//       <div className="mb-6 sm:mb-8">
//         <h3 className={`text-lg font-semibold mb-3 sm:mb-4 ${isDarkMode ? "text-gray-100" : ""}`}>Current Subscription</h3>
//         <div className={`border rounded-lg p-4 sm:p-6 flex flex-col justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//           <div className="w-full">
//             <p className={`font-medium ${isDarkMode ? "text-gray-100" : ""}`}>
//               Premium Model -{" "}
//               <span className={`font-semibold ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>₹ 89999/ Yearly</span>
//             </p>
//             <p className={`text-sm mt-2 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//               Unlimited access with priority support, 99.95% uptime, powerful
//               features and more...
//             </p>
//           </div>
//           <button className="mt-4 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
//             Change Plan
//           </button>
//         </div>
//         <div className="flex items-center mt-3">
//           <label className={`mr-2 text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>Auto Renewal</label>
//           <input type="checkbox" className="toggle toggle-primary" />
//         </div>
//       </div>
//       <div className="mb-6 sm:mb-8">
//         <h3 className={`text-lg font-semibold mb-3 sm:mb-4 ${isDarkMode ? "text-gray-100" : ""}`}>Billing Cycle</h3>
//         <p className={`text-sm mb-3 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//           Your subscription renews on <strong className={isDarkMode ? "text-gray-200" : ""}>Jan 28, 2020</strong>{" "}
//           <span className={isDarkMode ? "text-gray-500" : "text-gray-400"}>(2 months 17 days remaining)</span>.
//         </p>
//         <div className={`border rounded-lg p-4 sm:p-6 flex flex-col justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//           <div className="w-full">
//             <p className={`font-medium ${isDarkMode ? "text-gray-100" : ""}`}>Yearly Subscription</p>
//             <p className={`text-sm mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//               Next payment: <strong className={isDarkMode ? "text-gray-200" : ""}>89999 INR</strong> on Jan 28, 2026
//               <br />
//               Last payment made: Jan 28, 2025
//             </p>
//           </div>
//           <button className="mt-4 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
//             Switch Billing Cycle
//           </button>
//         </div>
//       </div>

//       <div>
//         <h3 className={`text-lg font-semibold mb-3 sm:mb-4 ${isDarkMode ? "text-gray-100" : ""}`}>Manage Licenses</h3>
//         <div className={`border rounded-lg p-4 sm:p-6 flex flex-col justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//           <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
//             <strong className={isDarkMode ? "text-gray-200" : ""}>20 Licenses</strong>
//             <br />
//             Licensed members have full access to all NioAccount Features.
//           </p>
//           <button className="mt-4 w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
//             Manage License
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// const SettingsPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
//   const [logsEnabled, setLogsEnabled] = useState(true);
//   const [twoFA, setTwoFA] = useState(true);

//   const recentActivities = [
//     {
//       browser: "Chrome on Window",
//       ip: "192.149.122.128",
//       time: "11:34 PM",
//     },
//     {
//       browser: "Mozilla on Window",
//       ip: "86.188.154.225",
//       time: "Nov 20, 2019 10:24 PM",
//     },
//     {
//       browser: "Chrome on iMac",
//       ip: "192.149.122.128",
//       time: "Nov 12, 2019 08:56 PM",
//     },
//   ];

//   return (
//     <div className="w-full max-w-5xl mx-auto p-4 sm:p-6">
//       <h3 className={`text-lg font-semibold mb-3 sm:mb-4 ${isDarkMode ? "text-gray-100" : ""}`}>Security Settings</h3>
//       <p className={`text-sm mb-4 sm:mb-6 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//         These settings are helps you keep your account secure.
//       </p>
//       <div className={`border rounded-lg p-4 sm:p-6 mb-4 flex flex-col sm:flex-row justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//         <div className="mb-3 sm:mb-0 sm:mr-4 flex-1">
//           <p className={`font-medium ${isDarkMode ? "text-gray-100" : ""}`}>Save my Activity Logs</p>
//           <p className={`text-sm mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//             You can save all your activity logs including unusual activity
//             detected.
//           </p>
//         </div>
//         <label className="relative inline-flex items-center cursor-pointer self-start sm:self-center">
//           <input
//             type="checkbox"
//             checked={logsEnabled}
//             onChange={() => setLogsEnabled(!logsEnabled)}
//             className="sr-only"
//           />
//           <div className={`w-11 h-6 rounded-full transition ${logsEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
//             <div className={`absolute top-0.5 left-0.5 bg-white border rounded-full h-5 w-5 transition-transform ${logsEnabled ? 'transform translate-x-5' : ''}`}></div>
//           </div>
//         </label>
//       </div>
//       <div className={`border rounded-lg p-4 sm:p-6 mb-4 flex flex-col sm:flex-row justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//         <div className="mb-3 sm:mb-0 sm:mr-4 flex-1">
//           <p className={`font-medium ${isDarkMode ? "text-gray-100" : ""}`}>Change Password</p>
//           <p className={`text-sm mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//             Set a unique password to protect your account.
//           </p>
//           <p className={`text-xs mt-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
//             Last changed: <span className="italic">Oct 2, 2019</span>
//           </p>
//         </div>
//         <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 w-full sm:w-auto mt-2 sm:mt-0">
//           Change Password
//         </button>
//       </div>
//       <div className={`border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start ${isDarkMode ? "border-gray-600" : ""}`}>
//         <div className="mb-3 sm:mb-0 sm:mr-4 flex-1">
//           <p className={`font-medium ${isDarkMode ? "text-gray-100" : ""}`}>
//             2FA Authentication{" "}
//             {twoFA && (
//               <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
//                 Enabled
//               </span>
//             )}
//           </p>
//           <p className={`text-sm mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//             Secure your account with 2FA security. When it is activated you will
//             need to enter not only your password, but also a special code using
//             app. You can receive this code by in mobile app.
//           </p>
//         </div>
//         <button
//           onClick={() => setTwoFA(!twoFA)}
//           className={`px-4 py-2 rounded-lg w-full sm:w-auto mt-2 sm:mt-0 ${
//             twoFA
//               ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
//               : "bg-blue-600 text-white hover:bg-blue-700"
//           }`}
//         >
//           {twoFA ? "Disable" : "Enable"}
//         </button>
//       </div>
//       <h3 className={`text-lg font-semibold mb-3 sm:mb-4 ${isDarkMode ? "text-gray-100" : ""}`}>Recent Activity</h3>
//       <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//         This information about the last login activity on your account.
//       </p>
      
//       <div className={`overflow-x-auto border rounded-lg ${isDarkMode ? "border-gray-600" : ""}`}>
//         <table className="w-full text-sm text-left">
//           <thead className={`${isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-700"}`}>
//             <tr>
//               <th className="px-4 py-3 sm:px-6 sm:py-3">Browser</th>
//               <th className="px-4 py-3 sm:px-6 sm:py-3 hidden xs:table-cell">IP</th>
//               <th className="px-4 py-3 sm:px-6 sm:py-3">Time</th>
//               <th className="px-4 py-3 sm:px-6 sm:py-3"></th>
//             </tr>
//           </thead>
//           <tbody>
//             {recentActivities.map((log, index) => (
//               <tr key={index} className={`border-b ${isDarkMode ? "border-gray-700" : ""}`}>
//                 <td className={`px-4 py-3 sm:px-6 sm:py-3 font-medium ${isDarkMode ? "text-gray-100" : ""}`}>{log.browser}</td>
//                 <td className={`px-4 py-3 sm:px-6 sm:py-3 hidden xs:table-cell ${isDarkMode ? "text-gray-400" : ""}`}>{log.ip}</td>
//                 <td className={`px-4 py-3 sm:px-6 sm:py-3 ${isDarkMode ? "text-gray-400" : ""}`}>{log.time}</td>
//                 <td className="px-4 py-3 sm:px-6 sm:py-3 text-red-500 cursor-pointer">✕</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
      
//       <div className="mt-2 text-right">
//         <button className={`text-sm hover:underline ${isDarkMode ? "text-blue-400" : "text-blue-600"}`}>
//           See full log
//         </button>
//       </div>
//     </div>
//   );
// };


// const NotificationsPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
//   const [alerts, setAlerts] = useState({
//     unusualActivity: true,
//     newBrowser: false,
//   });

//   const [news, setNews] = useState({
//     sales: true,
//     features: false,
//     tips: true,
//   });

//   return (
//     <div className={`w-full max-w-4xl mx-auto p-4 sm:p-6 ${isDarkMode ? "text-gray-100" : ""}`}>
    
//       <h3 className="text-lg font-semibold mb-3 sm:mb-4">Notification Settings</h3>
//       <p className={`text-sm mb-4 sm:mb-6 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//         You will get only notification what have enabled.
//       </p>

//       <div className="mb-6">
//         <h4 className={`font-medium mb-2 ${isDarkMode ? "text-gray-300" : ""}`}>Security Alerts</h4>
//         <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//           You will get only those email notification what you want.
//         </p>
//         <div className="space-y-4">
//           <label className="flex items-center justify-between cursor-pointer">
//             <span className={`text-sm mr-3 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
//               Email me whenever encounter unusual activity
//             </span>
//             <input
//               type="checkbox"
//               checked={alerts.unusualActivity}
//               onChange={() =>
//                 setAlerts((prev) => ({
//                   ...prev,
//                   unusualActivity: !prev.unusualActivity,
//                 }))
//               }
//               className="sr-only"
//             />
//             <div
//               className={`w-11 h-6 rounded-full relative transition ${
//                 alerts.unusualActivity ? "bg-blue-600" : "bg-gray-300"
//               }`}
//             >
//               <div
//                 className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-md transition ${
//                   alerts.unusualActivity ? "translate-x-5" : ""
//                 }`}
//               />
//             </div>
//           </label>

//           <label className="flex items-center justify-between cursor-pointer">
//             <span className={`text-sm mr-3 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
//               Email me if new browser is used to sign in
//             </span>
//             <input
//               type="checkbox"
//               checked={alerts.newBrowser}
//               onChange={() =>
//                 setAlerts((prev) => ({
//                   ...prev,
//                   newBrowser: !prev.newBrowser,
//                 }))
//               }
//               className="sr-only"
//             />
//             <div
//               className={`w-11 h-6 rounded-full relative transition ${
//                 alerts.newBrowser ? "bg-blue-600" : "bg-gray-300"
//               }`}
//             >
//               <div
//                 className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-md transition ${
//                   alerts.newBrowser ? "translate-x-5" : ""
//                 }`}
//               />
//             </div>
//           </label>
//         </div>
//       </div>

//       <div>
//         <h4 className={`font-medium mb-2 ${isDarkMode ? "text-gray-300" : ""}`}>News</h4>
//         <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//           You will get only those email notification what you want.
//         </p>
//         <div className="space-y-4">
//           <label className="flex items-center justify-between cursor-pointer">
//             <span className={`text-sm mr-3 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
//               Notify me by email about sales and latest news
//             </span>
//             <input
//               type="checkbox"
//               checked={news.sales}
//               onChange={() =>
//                 setNews((prev) => ({ ...prev, sales: !prev.sales }))
//               }
//               className="sr-only"
//             />
//             <div
//               className={`w-11 h-6 rounded-full relative transition ${
//                 news.sales ? "bg-blue-600" : "bg-gray-300"
//               }`}
//             >
//               <div
//                 className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-md transition ${
//                   news.sales ? "translate-x-5" : ""
//                 }`}
//               />
//             </div>
//           </label>

//           <label className="flex items-center justify-between cursor-pointer">
//             <span className={`text-sm mr-3 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
//               Email me about new features and updates
//             </span>
//             <input
//               type="checkbox"
//               checked={news.features}
//               onChange={() =>
//                 setNews((prev) => ({ ...prev, features: !prev.features }))
//               }
//               className="sr-only"
//             />
//             <div
//               className={`w-11 h-6 rounded-full relative transition ${
//                 news.features ? "bg-blue-600" : "bg-gray-300"
//               }`}
//             >
//               <div
//                 className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-md transition ${
//                   news.features ? "translate-x-5" : ""
//                 }`}
//               />
//             </div>
//           </label>

//           <label className="flex items-center justify-between cursor-pointer">
//             <span className={`text-sm mr-3 ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
//               Email me about tips on using account
//             </span>
//             <input
//               type="checkbox"
//               checked={news.tips}
//               onChange={() =>
//                 setNews((prev) => ({ ...prev, tips: !prev.tips }))
//               }
//               className="sr-only"
//             />
//             <div
//               className={`w-11 h-6 rounded-full relative transition ${
//                 news.tips ? "bg-blue-600" : "bg-gray-300"
//               }`}
//             >
//               <div
//                 className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-md transition ${
//                   news.tips ? "translate-x-5" : ""
//                 }`}
//               />
//             </div>
//           </label>
//         </div>
//       </div>
//     </div>
//   );
// };
// const ProfilePage: React.FC<ProfilePageProps> = ({ isDarkMode }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [preferences, setPreferences] = useState<Preferences>({
//     language: "English (United States)",
//     dateFormat: "M d, YYYY",
//     timezone: "Bangladesh (GMT +6)",
//   });
//   const [isEditing, setIsEditing] = useState<{
//     language: boolean;
//     dateFormat: boolean;
//     timezone: boolean;
//   }>({
//     language: false,
//     dateFormat: false,
//     timezone: false,
//   });
  
//   const [activeTab, setActiveTab] = useState<string>('Personal');
  
//   const history = useHistory();
//   const { logout } = useAuth();

//   useEffect(() => {
//     const storedUser = localStorage.getItem("user");
//     const storedPreferences = localStorage.getItem("preferences");
    
//     if (storedUser) {
//       setUser(JSON.parse(storedUser));
//     }
    
//     if (storedPreferences) {
//       setPreferences(JSON.parse(storedPreferences));
//     }
//   }, []);

//   const handlePreferenceChange = (key: keyof Preferences, value: string) => {
//     const updatedPreferences = { ...preferences, [key]: value };
//     setPreferences(updatedPreferences);
//     localStorage.setItem("preferences", JSON.stringify(updatedPreferences));
//   };

//   const toggleEdit = (field: keyof typeof isEditing) => {
//     setIsEditing({
//       ...isEditing,
//       [field]: !isEditing[field],
//     });
//   };

//   const handleSave = (field: keyof Preferences) => {
//     toggleEdit(field as keyof typeof isEditing);
//   };

//   const handleSignOut = () => {
//     logout(); 
//     history.push("/"); 
//   };

//   if (!user) {
//     return (
//       <div
//         className={`flex items-center justify-center min-h-screen ${
//           isDarkMode ? "bg-transparent text-gray-300" : "bg-white text-gray-500"
//         }`}
//       >
//         Loading profile...
//       </div>
//     );
//   }

//   return (
//     <div className={`min-h-screen mb-10 md:mb-0 p-6 ${isDarkMode ? "bg-transparent text-gray-100" : "bg-white"}`}>
//       <div className="max-w-5xl mx-auto">
//         <div className="mb-6">
//           <h2 className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Account Setting</h2>
//           <h1 className="text-2xl font-semibold">My Profile</h1>
//           <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//             You have full control to manage your own account setting.
//           </p>
//         </div>
//         <div className="flex space-x-6 border-b mb-6">
//           {['Personal', 'Billing', 'Settings', 'Notifications'].map((tab) => (
//             <button
//               key={tab}
//               onClick={() => setActiveTab(tab)}
//               className={`pb-2 text-sm font-medium border-b-2 ${
//                 tab === activeTab 
//                   ? 'border-blue-500 text-blue-500' 
//                   : `border-transparent ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`
//               }`}
//             >
//               {tab}
//             </button>
//           ))}
//         </div>
//         {activeTab === 'Personal' && (
//           <>
//             <div className="mb-8">
//               <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
//               <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//                 Basic info, like your name and address, that you use on Nio Platform.
//               </p>
              
//               <div className={`border rounded-lg divide-y ${isDarkMode ? "border-gray-600 divide-gray-600" : ""}`}>
//                 {[
//                   { label: "Full Name", value: user.name },
//                   { label: "Email", value: user.email },
//                   { label: "Role", value: user.role },
//                   { label: "Phone Number", value: "Not added yet" },
//                   { label: "Date of Birth", value: "—" },
//                   { label: "Address", value: "—" },
//                 ].map((item, i) => (
//                   <div
//                     key={i}
//                     className={`flex justify-between items-center p-4 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}
//                   >
//                     <span className={isDarkMode ? "text-gray-400" : "text-gray-600"}>
//                       {item.label}
//                     </span>
//                     <span className={isDarkMode ? "text-gray-200" : "text-gray-700"}>
//                       {item.value}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div>
//               <h2 className="text-lg font-semibold mb-4">Personal Preferences</h2>
//               <p className={`text-sm mb-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
//                 Your personalized preference allows you best use.
//               </p>
              
//               <div className={`border rounded-lg divide-y ${isDarkMode ? "border-gray-600 divide-gray-600" : ""}`}>
//                 <div className={`p-4 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}>
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <span className={`block ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
//                         Language
//                       </span>
//                       {isEditing.language ? (
//                         <select
//                           className={`mt-1 p-1 border rounded ${isDarkMode ? "bg-gray-700 text-white" : ""}`}
//                           value={preferences.language}
//                           onChange={(e) => handlePreferenceChange("language", e.target.value)}
//                         >
//                           <option value="English (United States)">English (United States)</option>
//                           <option value="Spanish">Spanish</option>
//                           <option value="French">French</option>
//                           <option value="German">German</option>
//                         </select>
//                       ) : (
//                         <span className={isDarkMode ? "text-gray-200" : "text-gray-700"}>
//                           {preferences.language}
//                         </span>
//                       )}
//                     </div>
//                     {isEditing.language ? (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => handleSave("language")}
//                       >
//                         Save
//                       </button>
//                     ) : (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => toggleEdit("language")}
//                       >
//                         Change Language
//                       </button>
//                     )}
//                   </div>
//                 </div>
//                 <div className={`p-4 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}>
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <span className={`block ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
//                         Date Format
//                       </span>
//                       {isEditing.dateFormat ? (
//                         <select
//                           className={`mt-1 p-1 border rounded ${isDarkMode ? "bg-gray-700 text-white" : ""}`}
//                           value={preferences.dateFormat}
//                           onChange={(e) => handlePreferenceChange("dateFormat", e.target.value)}
//                         >
//                           <option value="M d, YYYY">M d, YYYY (Jan 1, 2023)</option>
//                           <option value="MM/DD/YYYY">MM/DD/YYYY (01/01/2023)</option>
//                           <option value="DD/MM/YYYY">DD/MM/YYYY (01/01/2023)</option>
//                           <option value="YYYY-MM-DD">YYYY-MM-DD (2023-01-01)</option>
//                         </select>
//                       ) : (
//                         <span className={isDarkMode ? "text-gray-200" : "text-gray-700"}>
//                           {preferences.dateFormat}
//                         </span>
//                       )}
//                     </div>
//                     {isEditing.dateFormat ? (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => handleSave("dateFormat")}
//                       >
//                         Save
//                       </button>
//                     ) : (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => toggleEdit("dateFormat")}
//                       >
//                         Change
//                       </button>
//                     )}
//                   </div>
//                 </div>
//                 <div className={`p-4 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-50"}`}>
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <span className={`block ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
//                         Timezone
//                       </span>
//                       {isEditing.timezone ? (
//                         <select
//                           className={`mt-1 p-1 border rounded ${isDarkMode ? "bg-gray-700 text-white" : ""}`}
//                           value={preferences.timezone}
//                           onChange={(e) => handlePreferenceChange("timezone", e.target.value)}
//                         >
//                           <option value="Bangladesh (GMT +6)">Bangladesh (GMT +6)</option>
//                           <option value="EST (GMT -5)">EST (GMT -5)</option>
//                           <option value="PST (GMT -8)">PST (GMT -8)</option>
//                           <option value="CET (GMT +1)">CET (GMT +1)</option>
//                         </select>
//                       ) : (
//                         <span className={isDarkMode ? "text-gray-200" : "text-gray-700"}>
//                           {preferences.timezone}
//                         </span>
//                       )}
//                     </div>
//                     {isEditing.timezone ? (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => handleSave("timezone")}
//                       >
//                         Save
//                       </button>
//                     ) : (
//                       <button 
//                         className="text-blue-500 hover:underline text-sm"
//                         onClick={() => toggleEdit("timezone")}
//                       >
//                         Change
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//             <div className="mt-8 flex justify-end">
//               <button
//                 onClick={handleSignOut}
//                 className={`px-4 py-2 rounded-lg font-medium transition-colors ${
//                   isDarkMode 
//                     ? "bg-red-600 hover:bg-red-700 text-white" 
//                     : "bg-red-500 hover:bg-red-600 text-white"
//                 }`}
//               >
//                 Sign Out
//               </button>
//             </div>
//           </>
//         )}
//         {activeTab === 'Billing' && (
//           <BillingPage isDarkMode={isDarkMode}/>
//         )}
//         {activeTab === 'Settings' && (
//           <SettingsPage isDarkMode={isDarkMode}/>
//         )}
//         {activeTab === 'Notifications' && (
//           <NotificationsPage isDarkMode={isDarkMode} />
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProfilePage;







import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { 
  User as UserIcon, 
  CreditCard, 
  Settings, 
  Bell, 
  Globe, 
  Calendar, 
  Clock, 
  Smartphone, 
  ShieldCheck, 
  LogOut, 
  ChevronRight,
  Camera,
  Mail,
  MapPin,
  Phone,
  Monitor
} from "lucide-react";

type User = {
  name: string;
  email: string;
  role: string;
};

type Preferences = {
  language: string;
  dateFormat: string;
  timezone: string;
};

type ProfilePageProps = {
  isDarkMode: boolean;
};

const Card: React.FC<{ children: React.ReactNode; isDarkMode: boolean; className?: string }> = ({ children, isDarkMode, className = "" }) => (
  <div className={`rounded-2xl border ${isDarkMode ? "bg-transparent border-white/10" : "bg-white border-gray-100 shadow-sm"} overflow-hidden transition-all duration-300 hover:shadow-lg ${className}`}>
    {children}
  </div>
);

const BillingPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card isDarkMode={isDarkMode} className="md:col-span-2 p-6">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-xl ${isDarkMode ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                  <CreditCard size={24} />
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Current Subscription</h3>
                  <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Manage your plan and billing cycles</p>
                </div>
              </div>
              
              <div className={`p-6 rounded-2xl border ${isDarkMode ? "bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border-emerald-500/20" : "bg-gradient-to-br from-emerald-50 to-blue-50 border-emerald-100"}`}>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 mb-1 block">Premium Model</span>
                    <h4 className={`text-2xl font-black ${isDarkMode ? "text-white" : "text-gray-900"}`}>₹ 89,999<span className="text-sm font-normal text-gray-500 ml-1">/ Yearly</span></h4>
                  </div>
                  <button className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
                    Upgrade Plan
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 pt-4 border-t border-emerald-500/10">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    <span className={`text-xs ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>Priority Support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <span className={`text-xs ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>99.95% Uptime</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                    <span className={`text-xs ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}>Unlimited Access</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between p-4 rounded-xl bg-black/5 dark:bg-white/5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDarkMode ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-600"}`}>
                  <Clock size={20} />
                </div>
                <div>
                  <p className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Auto Renewal</p>
                  <p className="text-xs text-gray-500 italic">Next charge: Jan 28, 2026</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>
          </div>
        </Card>

        <Card isDarkMode={isDarkMode} className="p-6 bg-gradient-to-t from-emerald-500/5 to-transparent">
          <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? "text-white" : "text-gray-900"}`}>Billing Details</h3>
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-100"}`}>
              <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>Upcoming Payment</p>
              <p className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>₹ 89,999</p>
              <div className="flex items-center gap-1.5 mt-1">
                <Calendar size={14} className="text-emerald-500" />
                <span className="text-xs text-gray-500">Jan 28, 2026</span>
              </div>
            </div>
            <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-100"}`}>
              <p className={`text-xs font-medium uppercase tracking-wider mb-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>Last Payment</p>
              <p className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>₹ 89,999</p>
              <div className="flex items-center gap-1.5 mt-1 text-emerald-500">
                <ShieldCheck size={14} />
                <span className="text-xs font-semibold">Processed Successfully</span>
              </div>
            </div>
            <button className={`w-full py-3 rounded-xl border text-sm font-bold transition-all ${isDarkMode ? "border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10" : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"}`}>
              Download All Invoices
            </button>
          </div>
        </Card>
      </div>

      <Card isDarkMode={isDarkMode} className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${isDarkMode ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600"}`}>
              <Smartphone size={24} />
            </div>
            <div>
              <h3 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Manage Licenses</h3>
              <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>20 Licenses remaining • Active status</p>
            </div>
          </div>
          <button className={`px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95`}>
            Manage Seats
          </button>
        </div>
      </Card>
    </div>
  );
};

const SettingsPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [logsEnabled, setLogsEnabled] = useState(true);
  const [twoFA, setTwoFA] = useState(true);

  const recentActivities = [
    { browser: "Chrome on Window", ip: "192.149.122.128", time: "11:34 PM", status: "Session Active", icon: Monitor },
    { browser: "Mozilla on Window", ip: "86.188.154.225", time: "Nov 20, 2019", status: "Logged Out", icon: Smartphone },
    { browser: "Chrome on iMac", ip: "192.149.122.128", time: "Nov 12, 2019", status: "Logged Out", icon: Monitor },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card isDarkMode={isDarkMode} className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-2.5 rounded-xl ${isDarkMode ? "bg-purple-500/10 text-purple-400" : "bg-purple-50 text-purple-600"}`}>
              <ShieldCheck size={20} />
            </div>
            <h3 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Security Controls</h3>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between group">
              <div className="flex-1 pr-4">
                <p className={`text-sm font-bold ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>Activity Logs</p>
                <p className="text-xs text-gray-500 leading-relaxed">Keep track of all your login sessions and security events.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={logsEnabled}
                  onChange={() => setLogsEnabled(!logsEnabled)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
              </label>
            </div>

            <div className={`h-px ${isDarkMode ? "bg-white/5" : "bg-gray-100"}`}></div>

            <div className="flex items-center justify-between group">
              <div className="flex-1 pr-4">
                <p className={`text-sm font-bold ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>Two-Factor Authentication</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-gray-500">Extra layer of security for your account.</p>
                  {twoFA && <span className="bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded text-[10px] font-bold">ACTIVE</span>}
                </div>
              </div>
              <button
                onClick={() => setTwoFA(!twoFA)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${
                  twoFA 
                    ? (isDarkMode ? "bg-white/5 text-gray-400 hover:text-red-400" : "bg-gray-100 text-gray-500 hover:text-red-500")
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {twoFA ? "Disable" : "Enable"}
              </button>
            </div>

            <div className={`h-px ${isDarkMode ? "bg-white/5" : "bg-gray-100"}`}></div>

            <div className="flex items-center justify-between group">
              <div className="flex-1 pr-4">
                <p className={`text-sm font-bold ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>Account Password</p>
                <p className="text-xs text-gray-500 italic">Last changed Oct 2, 2019</p>
              </div>
              <button className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${isDarkMode ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10" : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"}`}>
                Change
              </button>
            </div>
          </div>
        </Card>

        <Card isDarkMode={isDarkMode} className="p-0">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>Recent Activities</h3>
            <button className="text-xs font-bold text-blue-500 hover:underline">View All</button>
          </div>
          <div className="divide-y divide-white/5">
            {recentActivities.map((log, index) => (
              <div key={index} className={`p-4 flex items-center gap-4 transition-colors hover:bg-black/5`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDarkMode ? "bg-white/5 text-gray-400" : "bg-gray-50 text-gray-500"}`}>
                  <log.icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate ${isDarkMode ? "text-white" : "text-gray-900"}`}>{log.browser}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500">{log.ip}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                    <span className="text-[11px] text-gray-500">{log.time}</span>
                  </div>
                </div>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                  log.status === 'Session Active' 
                    ? "bg-emerald-500/10 text-emerald-500" 
                    : "bg-gray-500/10 text-gray-500"
                }`}>
                  {log.status === 'Session Active' ? 'Online' : 'Offline'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

const NotificationsPage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [settings, setSettings] = useState({
    unusualActivity: true,
    newBrowser: false,
    sales: true,
    features: false,
    tips: true,
  });

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const sections = [
    {
      title: "Security & Safety",
      desc: "Instant alerts for account protection.",
      items: [
        { id: "unusualActivity", label: "Unusual login behavior detection", icon: ShieldCheck },
        { id: "newBrowser", label: "New device signature notifications", icon: Monitor },
      ]
    },
    {
      title: "Learning & Updates",
      desc: "News about your learning progress.",
      items: [
        { id: "sales", label: "Course offers and promotions", icon: CreditCard },
        { id: "features", label: "New platform features & experiments", icon: Globe },
        { id: "tips", label: "Weekly learning tips and summary", icon: Calendar },
      ]
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <Card key={idx} isDarkMode={isDarkMode} className="p-6">
            <h3 className={`text-lg font-bold mb-1 ${isDarkMode ? "text-white" : "text-gray-900"}`}>{section.title}</h3>
            <p className="text-xs text-gray-500 mb-6">{section.desc}</p>
            <div className="space-y-6">
              {section.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isDarkMode ? "bg-white/5 text-gray-400" : "bg-gray-50 text-gray-500"}`}>
                      <item.icon size={16} />
                    </div>
                    <span className={`text-sm font-medium ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}>
                      {item.label}
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings[item.id as keyof typeof settings]}
                      onChange={() => toggle(item.id as keyof typeof settings)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const ProfilePage: React.FC<ProfilePageProps> = ({ isDarkMode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<Preferences>({
    language: "English (United States)",
    dateFormat: "M d, YYYY",
    timezone: "Dhaka (GMT +6)",
  });
  const [] = useState<{
    language: boolean;
    dateFormat: boolean;
    timezone: boolean;
  }>({
    language: false,
    dateFormat: false,
    timezone: false,
  });
  
  const [activeTab, setActiveTab] = useState<string>('Personal');
  const history = useHistory();
  const { logout } = useAuth();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedPreferences = localStorage.getItem("preferences");
    
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    
    if (storedPreferences) {
      setPreferences(JSON.parse(storedPreferences));
    }
  }, []);

  const handlePreferenceChange = (key: keyof Preferences, value: string) => {
    const updatedPreferences = { ...preferences, [key]: value };
    setPreferences(updatedPreferences);
    localStorage.setItem("preferences", JSON.stringify(updatedPreferences));
  };
  console.log(handlePreferenceChange)
  const handleSignOut = () => {
    logout(); 
    history.push("/"); 
  };

  if (!user) return (
    <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-emerald-500 font-bold tracking-widest text-xs uppercase">Loading Experience</p>
    </div>
  );

  const tabs = [
    { id: 'Personal', icon: UserIcon },
    { id: 'Billing', icon: CreditCard },
    { id: 'Settings', icon: Settings },
    { id: 'Notifications', icon: Bell },
  ];

  return (
    <div className={`min-h-screen pb-20 md:pb-10 p-4 md:p-8 ${isDarkMode ? "bg-transparent text-gray-100" : "bg-white"}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {/* <span className="h-1 w-8 bg-emerald-500 rounded-full"></span> */}
              {/* <h2 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">Control Panel</h2> */}
            </div>
            <h1 className="text-4xl font-black mb-2 tracking-tight">Account <span className="text-emerald-500">Profile</span></h1>
            <p className={`text-sm max-w-md ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
              Fine-tune your learning environment and security preferences.
            </p>
          </div>
          
          <button
            onClick={handleSignOut}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-2xl font-bold transition-all active:scale-95 group ${
              isDarkMode 
                ? "bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white" 
                : "bg-red-50 text-red-600 hover:bg-red-600 hover:text-white"
            }`}
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Terminate Session</span>
          </button>
        </div>

        {/* Profile Card Header */}
        <Card isDarkMode={isDarkMode} className="mb-8 p-8 relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl overflow-hidden ring-4 ring-emerald-500/20 group-hover:ring-emerald-500 transition-all duration-500">
                <img 
                  src={`https://ui-avatars.com/api/?name=${user.name}&background=10b981&color=fff&size=200`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </div>
              <button className="absolute -bottom-2 -right-2 p-2.5 rounded-xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/40 hover:scale-110 active:scale-90 transition-all">
                <Camera size={16} />
              </button>
            </div>
            
            <div className="text-center md:text-left flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                <h2 className="text-3xl font-black">{user.name}</h2>
                <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isDarkMode ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                  {user.role}
                </span>
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-4">
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <Mail size={14} className="text-emerald-500" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <ShieldCheck size={14} className="text-blue-500" />
                  <span>Identity Verified</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <Clock size={14} className="text-purple-500" />
                  <span>Joined Oct 2023</span>
                </div>
              </div>
            </div>
            
            <div className={`hidden lg:flex items-center gap-6 px-8 py-4 border-l ${isDarkMode ? "border-white/5" : "border-gray-100"}`}>
               <div className="text-center">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Courses</p>
                  <p className="text-2xl font-black">12</p>
               </div>
               <div className="text-center">
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1">Streak</p>
                  <p className="text-2xl font-black text-amber-500">🔥 7</p>
               </div>
            </div>
          </div>
        </Card>

        {/* Tabs Selection */}
        <div className="flex flex-wrap items-center gap-2 mb-8 bg-black/5 dark:bg-white/5 p-1.5 rounded-2xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeTab === tab.id
                  ? (isDarkMode ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "bg-white text-emerald-600 shadow-sm")
                  : `text-gray-500 hover:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5`
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.id}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'Personal' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="lg:col-span-2 space-y-6">
                <Card isDarkMode={isDarkMode} className="p-0">
                  <div className="p-6 border-b border-white/5">
                    <h3 className="text-lg font-bold">Base Information</h3>
                    <p className="text-xs text-gray-500 mt-1">Foundational data used across the HawC Platform.</p>
                  </div>
                  <div className="divide-y divide-white/5">
                    {[
                      { label: "Phone Identifier", value: "Not linked", icon: Phone },
                      { label: "Registered Address", value: "Not provided", icon: MapPin },
                      { label: "Date of Enrollment", value: "October 14, 2023", icon: Calendar },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center p-5 group hover:bg-black/5 transition-colors">
                        <div className="flex items-center gap-3">
                          <item.icon size={16} className="text-emerald-500" />
                          <span className="text-sm font-bold text-gray-500">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-medium ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
                            {item.value}
                          </span>
                          <ChevronRight size={14} className="text-gray-600 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <div className="space-y-6">
                <Card isDarkMode={isDarkMode} className="p-6">
                  <h3 className="text-lg font-bold mb-6">Regional Settings</h3>
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Experience Language</label>
                        <button className="text-[10px] font-bold text-emerald-500">Change</button>
                      </div>
                      <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-100"} flex items-center gap-3`}>
                        <Globe size={16} className="text-blue-400" />
                        <span className="text-sm font-bold">{preferences.language}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Chronology Format</label>
                        <button className="text-[10px] font-bold text-emerald-500">Change</button>
                      </div>
                      <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-100"} flex items-center gap-3`}>
                        <Calendar size={16} className="text-purple-400" />
                        <span className="text-sm font-bold">{preferences.dateFormat}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Active Timezone</label>
                        <button className="text-[10px] font-bold text-emerald-500">Change</button>
                      </div>
                      <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-gray-100"} flex items-center gap-3`}>
                        <Clock size={16} className="text-emerald-400" />
                        <span className="text-sm font-bold">{preferences.timezone}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}
          {activeTab === 'Billing' && <BillingPage isDarkMode={isDarkMode}/>}
          {activeTab === 'Settings' && <SettingsPage isDarkMode={isDarkMode}/>}
          {activeTab === 'Notifications' && <NotificationsPage isDarkMode={isDarkMode} />}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;