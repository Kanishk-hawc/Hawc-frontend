import React, { useState, useEffect } from "react";
import { Route, Switch, useHistory, useLocation, } from "react-router-dom";
import Header from "./student/view/header";
import Footer from "./student/view/footer";
import Home from "./student/view/Dashbord";
import Plan from "./student/view/header/Plans";
import Test from "./student/view/header/Test";
import TestsWeekly from "./student/view/header/TestWeekly";
import LiveVedio from "./student/cards/LiveVideo";
import CourseClass from "./student/components/CourseClass";
import Dyte from "./student/components/dyte";
import VideoPlayer from "./student/cards/VideoPlayer";
import Assignments from "./student/view/sidebar_pages/Assignments";
import Demos from "./student/view/sidebar_pages/Demos";
import Doubts from "./student/view/sidebar_pages/Doubts";
import Notes from "./student/view/sidebar_pages/Notes";
import Practice from "./student/view/sidebar_pages/Practice";
import LiveClasses from "./student/view/sidebar_pages/LiveClasses";
import RecordedLectures from "./student/view/sidebar_pages/RecordedLectures";
import Policy from "./student/view/footer/policies";
import RefundPolicy from './student/view/footer/RefundPolicy';
import TermsOfUse from "./student/view/footer/TermsOfUse";
import AboutUs from "./student/view/footer/AboutUs";
import CheckoutPanel from "./student/view/header/checkout_and_payment/Checkout";
import ProfilePage from "./student/view/Profile";
import Subscrition from "./student/view/sidebar_pages/subscritions";
import ContactPage from "./student/view/footer/ContectUs";
import NotificationsPage from "./student/view/components/NotificationsPage";
import LecturerApp from "./lecturer/LecturerApp";
import { useAuth } from "./auth/AuthContext";
import DyteDoubt from "./student/components/dyte_doubt"
import ViewAllPage from "./student/components/page/view_all_page";
import CommingSoon from "./student/view/footer/commingsoon";
import Login from "./student/view/login";
import Register from "./student/view/register";
import { SessionManager } from "./auth/sessionManager";
import TakePracticeTest from "./student/components/TakePracticeTest";
import PracticeTestResult from "./student/components/PracticeTestResult";
import TakeExam from "./student/components/TakeExam";
import ExamResult from "./student/components/ExamResult";
import TakeExternalTest from "./student/components/TakeExternalTest";
import { Toaster } from "react-hot-toast";

const AppFront: React.FC = () => {
  const [theme, setTheme] = useState("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const { user, } = useAuth();
  
  useEffect(() => {
    // Initialize session monitoring
    if (user) {
      SessionManager.init();
    }
    return () => SessionManager.close();
  }, [user]);
  const history = useHistory();
  const location = useLocation();
  const isRegisterPage = location.pathname === "/register";
  const isLoginPage = location.pathname === "/login";
  const isTakeExamPage = location.pathname.startsWith("/take-exam") || location.pathname.startsWith("/take-practice") || location.pathname.startsWith("/external");

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  }, [theme]);

  useEffect(() => {
    setCheckoutOpen(location.pathname === "/checkout");
  }, [location.pathname]);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const isDarkMode = theme === "dark";

  const handleCheckoutClose = () => {
    setCheckoutOpen(false);
    history.push("/");
  };
  console.log("Current User Role:", user?.role, "Normalized:", user?.role?.toLowerCase());
  const normalizedRole = user?.role?.toLowerCase();
  if (user && (normalizedRole === "main_lecturer" || normalizedRole === "jr_lecturer" || normalizedRole === "junior_lecturer" || normalizedRole === "teacher")) {
    return <LecturerApp />;
  }

  return (
    <div
      className={`min-h-screen flex flex-col ${isLoginPage ? "bg-black" : (isDarkMode
        ? "bg-dark-gradient"
        : "bg-white"
      )} transition-colors duration-300`}
    >
      <Toaster position="top-center" reverseOrder={false} />
      {!isRegisterPage && !isTakeExamPage && (
        <Header
          toggleTheme={toggleTheme}
          isDarkMode={isDarkMode}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          isLoginPage={isLoginPage}
        />
      )}

      <div className={`flex flex-1 ${!isRegisterPage && !isTakeExamPage ? "pt-10" : ""}`}>
        {sidebarOpen && !isRegisterPage && !isTakeExamPage && (
          <aside
            className={`w-80 shrink-0 border-r border-gray-300 dark:border-gray-700 ${isLoginPage ? "bg-black text-white" : (isDarkMode
              ? "bg-dark-gradient text-gray-200"
              : "bg-gray-100 text-gray-800"
            )} transition-all duration-300`}
          ></aside>
        )}

        <main
          className={`flex-1 overflow-x-hidden ${(!isRegisterPage && !isTakeExamPage) && (sidebarOpen ? "md:ml-0" : "md:ml-14")
            } text-gray-900 dark:text-white`}
        >
          <Switch>
            <Route exact path="/">
              <Home isDarkMode={isDarkMode} />
            </Route>
            <Route path="/test">
              <Test />
            </Route>
            <Route path="/tests/weekly">
              <TestsWeekly />
            </Route>
            <Route path="/doubts">
              <Doubts isDarkMode={isDarkMode} />
            </Route>
            <Route path="/practice">
              <Practice isDarkMode={isDarkMode} />
            </Route>
            <Route path="/assignments">
              <Assignments isDarkMode={isDarkMode} />
            </Route>
            <Route path="/live-class">
              <Dyte />
            </Route>
            <Route path="/live-classes">
              <LiveClasses isDarkMode={isDarkMode} />
            </Route>
            <Route path="/live-recordings">
              <RecordedLectures key="live" isDarkMode={isDarkMode} recordingType="LIVE_RECORDING" />
            </Route>
            <Route path="/recorded-lectures">
              <RecordedLectures key="recorded" isDarkMode={isDarkMode} recordingType="RECORDED" />
            </Route>
            <Route path="/doubt-class">
              <DyteDoubt />
            </Route>
            <Route path="/demos">
              <Demos isDarkMode={isDarkMode} />
            </Route>
            <Route path="/plan">
              <Plan />
            </Route>
            <Route path="/notes">
              <Notes isDarkMode={isDarkMode} />
            </Route>
            <Route path="/live">
              <LiveVedio isDarkMode={isDarkMode} />
            </Route>
            <Route path="/course">
              <CourseClass isDarkMode={isDarkMode} />
            </Route>
            <Route path="/notifications">
              <NotificationsPage />
            </Route>
            <Route path="/play">
              <VideoPlayer />
            </Route>
            <Route path="/policy">
              <Policy isDarkMode={isDarkMode} />
            </Route>
            <Route path="/refund-policy">
              <RefundPolicy isDarkMode={isDarkMode} />
            </Route>
            <Route path="/termsofuse">
              <TermsOfUse />
            </Route>
            <Route path="/about-us">
              <AboutUs isDarkMode={isDarkMode} />
            </Route>
            <Route path="/profile/:username">
              <ProfilePage isDarkMode={isDarkMode} />
            </Route>
            <Route path="/sub">
              <Subscrition isDarkMode={isDarkMode} />
            </Route>
            <Route path="/contact">
              <ContactPage isDarkMode={isDarkMode} />
            </Route>
            <Route path="/checkout">

            </Route>
            <Route path="/subject/:subjectName/chapter-:chapterNumber">
              <ViewAllPage isDarkMode={isDarkMode} />
            </Route>
            <Route path="/take-practice/:testId">
              <TakePracticeTest isDarkMode={isDarkMode} />
            </Route>
            <Route path="/practice-result/:attemptId">
              <PracticeTestResult isDarkMode={isDarkMode} />
            </Route>
            <Route path="/take-exam/:testId">
              <TakeExam isDarkMode={isDarkMode} />
            </Route>
            <Route path="/exam-result/:attemptId">
              <ExamResult isDarkMode={isDarkMode} />
            </Route>
            <Route path="/external/take-test/:testId">
              <TakeExternalTest isDarkMode={isDarkMode} />
            </Route>
            <Route path="/external-result/:attemptId">
              <ExamResult isDarkMode={isDarkMode} />
            </Route>
            <Route path="/commingsoon">
              <CommingSoon isDarkMode={isDarkMode} />
            </Route>
            <Route path="/login">
              <Login />
            </Route>
            <Route path="/register">
              <Register />
            </Route>
          </Switch>
        </main>
      </div>

      <CheckoutPanel
        isOpen={checkoutOpen}
        onClose={handleCheckoutClose}
      />

      {!isRegisterPage && !isTakeExamPage && <Footer isDarkMode={isDarkMode} sidebarOpen={sidebarOpen} isLoginPage={isLoginPage} />}
    </div>
  );
};

export default AppFront;