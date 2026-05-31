import React, { useState } from "react";
import { useHistory, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../auth/AuthContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";

axios.defaults.baseURL = import.meta.env.VITE_API_URL;
axios.defaults.withCredentials = true;

const Login: React.FC = () => {
  const history = useHistory();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailWarning, setEmailWarning] = useState("");

  // Forgot Password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const validateEmail = () => {
    if (email && !email.includes('@')) {
      setEmailWarning("Please enter a valid email address");
      return false;
    } else {
      setEmailWarning("");
      return true;
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    if (!validateEmail()) return;

    setLoading(true);
    setError("");

    try {
      await axios.get(`${import.meta.env.VITE_AUTH_URL}/sanctum/csrf-cookie`);
      const response = await axios.post(
        `${import.meta.env.VITE_AUTH_URL}/api/login`,
        { email, password }
      );

      const data = response.data;

      if (data && (data.user || data.token)) {
        const user = data.user || {};
        const userData = {
          token: data.token,
          refresh_token: data.refresh_token,
          name: user.name,
          email: user.email,
          role_id: user.role_id,
          board_id: user.board || user.board_id,
          class_id: user.grade || user.class_id,
          ...user,
          role: user.role?.toLowerCase() === "junior_lecturer" ? "jr_lecturer" : user.role?.toLowerCase(),
        };

        login(userData);
        if (userData.role === "teacher" || userData.role === "main_lecturer" || userData.role === "jr_lecturer") {
          history.push("/lecturer");
        } else {
          history.push("/");
        }
      } else {
        setError("Login failed: No user data received");
      }
    } catch (err: any) {
      const errorData = err.response?.data;
      setError(errorData?.detail || errorData?.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const startCooldown = () => {
    setCooldown(60);
    const interval = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError("Please enter a valid email address");
      return;
    }

    setForgotLoading(true);
    setForgotError("");

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/forgot-password`,
        { email: forgotEmail },
        { headers: { "Content-Type": "application/json" } }
      );

      setForgotSuccess(true);
      startCooldown();
    } catch (err: any) {
      const errorData = err.response?.data;
      setForgotError(errorData?.detail || errorData?.message || "Something went wrong. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="h-screen flex bg-[#0f0f0f] overflow-hidden ">
      <div className="hidden xl:block w-1/2 bg-pattern relative left-20 h-full">
        <div className="absolute top-0 bottom-0 left-1/3 w-[2px] bg-white/20"></div>
        <div className="absolute top-0 bottom-0 left-2/3 w-[2px] bg-white/20"></div>
        <div className="absolute left-0 right-0 top-1/3 h-[2px] bg-white/20"></div>
        <div className="absolute left-0 right-0 top-2/3 h-[2px] bg-white/20"></div>
      </div>

      <div className="flex-1 flex items-center justify-center xl:justify-end mb:relative xl:pr-[20px] xl:left-20 ">
        <div className="xl:h-5/6 xl:w-[700px] h-auto w-[90%] max-w-3xl bg-[#1a1a1a] rounded-3xl shadow-xl flex flex-col justify-center px-8 py-12 xl:px-16 md:right-20 md:relative relative mb-20 md:mb-0">

          {showForgotPassword ? (
            /* ── Forgot Password Panel ── */
            <>
              <div className="flex items-center gap-3 mb-8">
                <button
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotSuccess(false);
                    setForgotError("");
                    setForgotEmail("");
                    setCooldown(0);
                  }}
                  className="text-gray-400 hover:text-white transition-colors text-sm"
                >
                  ← Back to Login
                </button>
              </div>

              <h2 className="xl:text-3xl text-2xl font-semibold text-white mb-2">
                Forgot Password
              </h2>
              <p className="text-gray-400 mt-2 mb-10 xl:text-lg text-[13px]">
                Enter your email and we'll send you a reset link.
              </p>

              {forgotError && <p className="text-red-500 mb-4 text-sm">{forgotError}</p>}

              {forgotSuccess && (
                <div className="mb-6 p-4 rounded-xl bg-[#00a67d]/10 border border-[#00a67d]/30">
                  <p className="font-semibold text-base text-[#00a67d]">✅ Email sent!</p>
                  <p className="text-sm mt-1 text-gray-300">
                    A password reset link has been sent to{" "}
                    <span className="font-medium text-white">{forgotEmail}</span>.
                    Please check your inbox.
                  </p>
                  {cooldown > 0 && (
                    <p className="text-xs mt-2 text-gray-500">
                      You can request again in{" "}
                      <span className="text-[#00a67d] font-bold">{cooldown}s</span>
                    </p>
                  )}
                </div>
              )}

              <div className="mb-8">
                <label className="text-gray-300 text-[15px] block mb-2">Email</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && cooldown === 0 && handleForgotPassword()}
                  disabled={cooldown > 0}
                  className="bg-[#2a2a2a] text-white px-4 py-4 rounded-lg border border-gray-700 outline-none w-full xl:text-lg text-base h-14 placeholder-gray-500 focus:border-[#00a67d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <button
                onClick={handleForgotPassword}
                disabled={forgotLoading || cooldown > 0}
                className="bg-white text-gray-800 w-full h-14 font-semibold py-4 xl:text-lg text-base rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {forgotLoading
                  ? "Sending..."
                  : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : "Send Reset Email"}
              </button>
            </>
          ) : (
            /* ── Normal Login Panel ── */
            <>
              <div className="flex relative items-center gap-3 mb-8">
                <h1 className="xl:text-5xl text-4xl font-semibold text-[#00a67d]">HawC</h1>
              </div>
              <h2 className="xl:text-3xl text-2xl font-semibold text-white mb-2">
                Welcome Back
                <span className="text-yellow-400 ml-2">👋</span>
              </h2>
              <p className="text-gray-400 mt-2 mb-10 xl:text-lg text-[13px]">
                Let's continue your learning journey...
              </p>

              {error && <p className="text-red-500 mb-4">{error}</p>}

              <div className="mb-8 space-y-6">
                <div>
                  <label className="text-gray-300 text-[15px] block mb-2">Email</label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={validateEmail}
                      className="bg-[#2a2a2a] text-white px-4 py-4 rounded-lg border border-gray-700 outline-none w-full xl:text-lg text-base h-14 placeholder-gray-500 focus:border-[#00a67d] transition-colors"
                    />
                  </div>
                  {emailWarning && <p className="text-red-500 text-xs mt-1">{emailWarning}</p>}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-gray-300 text-[15px]">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setShowForgotPassword(true);
                        setForgotSuccess(false);
                        setForgotError("");
                      }}
                      className="text-[#00a67d] text-sm hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                      className="bg-[#2a2a2a] text-white px-4 py-4 rounded-lg border border-gray-700 outline-none w-full xl:text-lg text-base h-14 placeholder-gray-500 focus:border-[#00a67d] transition-colors pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogin}
                disabled={loading}
                className="bg-white text-gray-800 w-full h-14 font-semibold py-4 xl:text-lg text-base rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Logging in..." : "Next"}
              </button>

              <div className="mt-6 text-center text-gray-400">
                Don't have an account?{" "}
                <Link to="/register" className="text-[#00a67d] hover:underline">Register here</Link>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default Login;