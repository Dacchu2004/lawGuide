import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import { Eye, EyeOff, User, Mail, Lock, Languages, MapPin } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
// import useSound from "use-sound";
import { useAuth } from "../context/AuthContext";
import { loginRequest, signupRequest } from "../api/auth";

// const clickSfx = "/assets/key-click.wav";
import SearchableDropdown from "../components/SearchableDropdown";

export default function AuthPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // const [playClick] = useSound(clickSfx, { volume: 0.6 });

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/home", { replace: true });
    }
  }, [user, navigate]);

  // State for Sliding Animation (true = showing Sign Up)
  const [isSignUp, setIsSignUp] = useState(false);

  // Form States
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [username, setUsername] = useState("");
  const [language, setLanguage] = useState("English");
  const [state, setState] = useState("Maharashtra");

  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Logic State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (signup: boolean) => {
    if (loading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSignUp(signup);
  };

  const handleKeyDown = () => {
    // playClick();
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Basic Validation
    if (!email || !pwd) {
      setErrorMsg("Email and password are required.");
      return;
    }

    if (isSignUp && !termsAccepted) {
      setErrorMsg("Please accept the terms & conditions.");
      return;
    }

    if (loading) return;
    if (isSignUp && !username.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    let created = false;
    try {
      setLoading(true);
      const credentials = { email: email.trim(), password: pwd };
      if (isSignUp) {
        await signupRequest({ ...credentials, state, language, username: username.trim() });
        created = true;
        setSuccessMsg("Account created. Signing you in…");
      }
      const data = await loginRequest(credentials);
      if (!data.user || !data.token) throw new Error("Missing session");
      login(data.user, data.token);
      toast.success(created ? "Account created. You’re signed in." : "Signed in successfully.");
      const { redirectTo, ...rest } = location.state || {};
      navigate(redirectTo || "/home", { replace: true, state: rest });
    } catch (err: any) {
      setSuccessMsg(null);
      const message = err?.response?.data?.message;
      if (created) {
        setIsSignUp(false);
        setErrorMsg("Account created, but automatic sign-in failed. Please log in below.");
      } else if (isSignUp && message === "User already exists") {
        setIsSignUp(false);
        setErrorMsg("This email already has an account. Please log in below.");
      } else {
        setErrorMsg(typeof message === "string" && message
          ? message
          : "Couldn’t confirm the request. Check your connection and try signing in.");
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Visily Styles in Tailwind ---
  const inputClass =
    "w-full h-[40px] px-3 pl-10 border border-[#DEE1E6] rounded-[6px] text-[14px] font-open-sans text-[#171A1F] placeholder-gray-400 focus:outline-none focus:border-[#2F8EFF] focus:ring-1 focus:ring-[#2F8EFF] bg-white transition-colors shadow-sm";

  return (
    <div className="flex items-center justify-center min-h-screen w-full bg-[#D9ECFF] font-sans overflow-hidden py-4 px-4 md:px-0">
      {/* === MAIN CONTAINER (Mobile: Auto Height, Desktop: 700px) === */}
      <div
        className={`relative w-full max-w-[1000px] min-h-[600px] md:h-[700px] bg-white rounded-[20px] md:rounded-[40px] shadow-[0_5px_15px_rgba(0,0,0,0.2)] overflow-hidden mx-auto ${
          isSignUp ? "active" : ""
        }`}
        id="container"
      >
        {/* ================= SIGN UP FORM CONTAINER (Left, moves to Right) ================= */}
        <div
          className={`absolute top-0 h-full transition-all duration-700 ease-in-out left-0 w-full md:w-1/2 ${
            isSignUp
              ? "translate-x-0 md:translate-x-[100%] opacity-100 z-50 block"
              : "opacity-0 z-0 hidden md:block" // Fix: z-0 to prevent clicking hidden form
          }`}
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white flex flex-col items-center justify-start h-full px-10 py-6 text-center relative overflow-y-auto"
          >
            <h1 className="font-roboto font-bold text-[28px] leading-tight text-[#171A1F] mb-1 mt-2">
              Create Account
            </h1>
            <p className="font-open-sans text-[13px] text-[#323743] mb-4">
              Join LawGuide India today
            </p>

            <div className="w-full max-w-[380px] space-y-3 relative z-10">
              {/* Full Name */}
              <div className="relative">
                <div className="absolute left-3 top-3 pointer-events-none">
                  <User className="text-[#323743] w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    handleKeyDown();
                  }}
                  className={inputClass}
                />
              </div>

              {/* Email */}
              <div className="relative">
                <div className="absolute left-3 top-3 pointer-events-none">
                  <Mail className="text-[#323743] w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    handleKeyDown();
                  }}
                  className={inputClass}
                />
              </div>

              {/* Password */}
              <div className="relative">
                <div className="absolute left-3 top-3 pointer-events-none">
                  <Lock className="text-[#323743] w-4 h-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#323743] hover:text-blue-600 z-10"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={pwd}
                  onChange={(e) => {
                    setPwd(e.target.value);
                    handleKeyDown();
                  }}
                  className={inputClass}
                />
              </div>

              {/* Dropdowns */}
              <div className="flex gap-3 w-full">
                <div className="w-1/2">
                  <SearchableDropdown
                    options={[
                      "English",
                      "Tamil",
                      "Hindi",
                      "Marathi",
                      "Kannada",
                      "Telugu",
                      "Gujarati",
                      "Bengali",
                      "Punjabi",
                      "Malayalam",
                    ]}
                    value={language}
                    onChange={(val) => {
                      setLanguage(val);
                      handleKeyDown();
                    }}
                    placeholder="Language"
                    icon={<Languages className="w-3.5 h-3.5" />}
                  />
                </div>

                <div className="w-1/2">
                  <SearchableDropdown
                    options={[
                      "Andhra Pradesh",
                      "Arunachal Pradesh",
                      "Assam",
                      "Bihar",
                      "Chhattisgarh",
                      "Goa",
                      "Gujarat",
                      "Haryana",
                      "Himachal Pradesh",
                      "Jharkhand",
                      "Karnataka",
                      "Kerala",
                      "Madhya Pradesh",
                      "Maharashtra",
                      "Manipur",
                      "Meghalaya",
                      "Mizoram",
                      "Nagaland",
                      "Odisha",
                      "Punjab",
                      "Rajasthan",
                      "Sikkim",
                      "Tamil Nadu",
                      "Telangana",
                      "Tripura",
                      "Uttar Pradesh",
                      "Uttarakhand",
                      "West Bengal",
                    ]}
                    value={state}
                    onChange={(val) => {
                      setState(val);
                      handleKeyDown();
                    }}
                    placeholder="State"
                    icon={<MapPin className="w-3.5 h-3.5" />}
                  />
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2 mt-1 text-left">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                    handleKeyDown();
                  }}
                  className="mt-1 w-3.5 h-3.5 rounded-[2px] border-[#DEE1E6] text-[#2E8CFF] focus:ring-[#2E8CFF]"
                />
                <span className="text-[11px] text-[#323743] font-open-sans leading-tight">
                  I agree to the Terms & Conditions & Privacy Policy
                </span>
              </div>

              {isSignUp && errorMsg && (
                <p role="alert" className="text-sm text-red-700">{errorMsg}</p>
              )}
              {isSignUp && successMsg && (
                <p role="status" className="text-sm text-green-700">{successMsg}</p>
              )}
              {/* Gradient Button */}
              <button
                disabled={loading}
                className="w-full h-[44px] mt-2 bg-gradient-to-r from-[#2563EB] to-[#60A5FA] hover:opacity-90 text-white rounded-[6px] font-medium text-[15px] shadow-sm transition-all"
              >
                {loading ? "Creating..." : "Sign Up"}
              </button>
            </div>

            {/* COMBINED MOBILE BOTTOM: Image + Switch Text */}
            <div className="md:hidden mt-auto w-full flex flex-col items-center z-10">
              {/* Court Building (Mobile) */}
              <div className="w-full flex justify-center overflow-hidden mb-[-20px]">
                <img
                  src="/assets/LP-supreme.png"
                  alt="Court Illustration"
                  className="w-[90%] max-w-[350px] object-contain opacity-95 relative top-[10px]"
                />
              </div>

              {/* Switch to Login Text */}
              <p className="text-sm text-gray-700 bg-white/80 backdrop-blur-sm px-4 py-1 rounded-full shadow-sm z-20">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode(false)}
                  className="font-bold text-[#2563EB] hover:underline"
                >
                  Sign In
                </button>
              </p>
            </div>

            {/* ILLUSTRATION: Court Building (Scaled for 700px height) - Desktop Only */}
            <div className="absolute bottom-0 left-0 w-full flex justify-center z-0 hidden md:flex">
              {/* IMAGE — free control */}
              <img
                src="/assets/LP-supreme.png"
                alt="Court Illustration"
                className="absolute object-contain pointer-events-none"
                style={{
                  width: "500px", // resize freely
                  bottom: "-05px", // move up/down
                  left: "50%", // move left/right
                  transform: "translateX(-50%)",
                  opacity: 0.95,
                }}
              />

              {/* INVISIBLE PLACEHOLDER — preserves layout */}
              <div className="h-[220px] w-full opacity-0"></div>
            </div>
          </form>
        </div>

        {/* ================= SIGN IN FORM CONTAINER (Left, Default Visible) ================= */}
        <div
          className={`absolute top-0 h-full transition-all duration-700 ease-in-out left-0 w-full md:w-1/2 z-20 ${
            isSignUp ? "translate-x-[100%] hidden md:block" : "block"
          }`}
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white flex flex-col items-center justify-start h-full px-10 py-8 text-center relative overflow-hidden"
          >
            <h1 className="font-roboto font-bold text-[30px] leading-[36px] text-[#171A1F] mb-2 mt-10">
              Welcome back to LawGuide!
            </h1>
            <p className="font-open-sans text-[14px] text-[#323743] mb-6">
              Sign in to access your legal tools
            </p>

            {!isSignUp && errorMsg && (
              <div className="w-full max-w-[380px] mb-4 p-2 bg-red-50 text-red-500 text-xs rounded border border-red-100">
                {errorMsg}
              </div>
            )}
            {!isSignUp && successMsg && (
              <div className="w-full max-w-[380px] mb-4 p-2 bg-green-50 text-green-600 text-xs rounded border border-green-100">
                {successMsg}
              </div>
            )}

            <div className="w-full max-w-[380px] space-y-5 relative z-10">
              <div className="relative">
                <div className="absolute left-3 top-3 pointer-events-none">
                  <Mail className="text-[#323743] w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Email or Mobile"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    handleKeyDown();
                  }}
                  className={inputClass}
                />
              </div>

              <div className="relative">
                <div className="absolute left-3 top-3 pointer-events-none">
                  <Lock className="text-[#323743] w-4 h-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#323743] hover:text-blue-600 z-10"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={pwd}
                  onChange={(e) => {
                    setPwd(e.target.value);
                    handleKeyDown();
                  }}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded-[2px] border-[#DEE1E6] text-[#2E8CFF]"
                  />
                  <span className="font-open-sans font-medium text-[13px] text-[#171A1F]">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-[#2F8EFF] hover:underline font-open-sans font-medium text-[13px]"
                >
                  Forgot password?
                </button>
              </div>

              <button
                disabled={loading}
                className="w-full h-[44px] mt-2 bg-gradient-to-r from-[#2563EB] to-[#60A5FA] hover:opacity-90 text-white rounded-[6px] font-medium text-[15px] shadow-sm transition-all"
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </div>

            {/* COMBINED MOBILE BOTTOM: Image + Switch Text */}
            <div className="md:hidden mt-auto w-full flex flex-col items-center z-10">
              {/* Lady Justice (Mobile) */}
              <div className="w-full flex justify-center overflow-hidden mb-[-10px]">
                <img
                  src="/assets/Login.png"
                  alt="Legal Illustration"
                  className="w-[80%] max-w-[300px] object-contain relative top-[5px]"
                />
              </div>

              {/* Switch to Signup Text */}
              <p className="text-sm text-gray-700 bg-white/80 backdrop-blur-sm px-4 py-1 rounded-full shadow-sm z-20">
                New to LawGuide?{" "}
                <button
                  type="button"
                  onClick={() => switchMode(true)}
                  className="font-bold text-[#2563EB] hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </div>

            {/* ILLUSTRATION: Lady Justice (Scaled for 700px height) */}
            <div className="absolute bottom-0 left-0 w-full flex justify-center z-0 hidden md:flex">
              <img
                src="/assets/Login.png"
                alt="Legal Illustration"
                className="absolute object-contain pointer-events-none"
                style={{
                  width: "450px",
                  bottom: "0px",
                  right: "68%",
                  transform: "translateX(50%)",
                }}
              />

              <div className="h-[200px] w-full opacity-0"></div>
            </div>
          </form>
        </div>

        {/* ================= OVERLAY CONTAINER (Slides Left/Right) ================= */}
        <div
          className={`hidden md:block absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-all duration-700 ease-in-out z-100 rounded-l-[100px] ${
            isSignUp ? "-translate-x-full rounded-l-none rounded-r-[100px]" : ""
          }`}
        >
          <div
            className={`bg-gradient-to-br from-[#125D95] to-[#2F8EFF] text-white relative -left-full h-full w-[200%] transform transition-all duration-700 ease-in-out ${
              isSignUp ? "translate-x-1/2" : "translate-x-0"
            }`}
          >
            {/* Overlay Left Panel (Visible when showing Sign In option on Signup Page) */}
            <div
              className={`absolute top-0 flex flex-col items-center justify-center h-full w-1/2 px-10 text-center transform transition-all duration-700 ease-in-out ${
                isSignUp ? "translate-x-0" : "-translate-x-[20%]"
              }`}
            >
              <h1 className="font-roboto font-bold text-[36px] mb-4">
                Welcome back to LawGuide!
              </h1>
              <p className="font-open-sans text-[14px] mb-8 leading-6">
                Sign in to continue exploring laws and legal guidance.
              </p>
              <button
                onClick={() => switchMode(false)}
                className="bg-transparent border border-white text-white py-2 px-10 rounded-[6px] font-bold uppercase text-xs tracking-wider hover:bg-white hover:text-[#125D95] transition-colors"
              >
                Sign In
              </button>
            </div>

            {/* Overlay Right Panel (Visible when showing Sign Up option on Login Page) */}
            <div
              className={`absolute top-0 right-0 flex flex-col items-center justify-center h-full w-1/2 px-10 text-center transform transition-all duration-700 ease-in-out ${
                isSignUp ? "translate-x-[20%]" : "translate-x-0"
              }`}
            >
              <h1 className="font-roboto font-bold text-[36px] mb-4">
                New to LawGuide?
              </h1>
              <p className="font-open-sans text-[14px] mb-8 leading-6">
                Create your account to explore laws, understand your rights, and
                get AI-powered legal guidance.
              </p>
              <button
                onClick={() => switchMode(true)}
                className="bg-transparent border border-white text-white py-2 px-10 rounded-[6px] font-bold uppercase text-xs tracking-wider hover:bg-white hover:text-[#125D95] transition-colors"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// frontend/src/pages/AuthPage.tsx

// import { useState, useRef, useEffect } from "react";
// import TypewriterScene from "../components/TypewriterScene";
// import { usePaperForm } from "../hooks/usePaperForm";
// import useSound from "use-sound";
// import { loginRequest, signupRequest } from "../api/auth";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// const clickSfx = "/assets/key-click.wav";

// export default function AuthPage() {
//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const [mode, setMode] = useState<"login" | "signup">("login");
//   const [email, setEmail] = useState("");
//   const [pwd, setPwd] = useState("");
//   const [language, setLanguage] = useState("");
//   const [state, setState] = useState("");
//   const [username, setUsername] = useState("");

//   const [termsAccepted, setTermsAccepted] = useState(false);
//   const [termsViewed, setTermsViewed] = useState(false);

//   const [scrollTarget, setScrollTarget] = useState<
//     "login" | "signup" | "terms"
//   >("login");

//   const scrollContainerRef = useRef<HTMLDivElement>(null);
//   const [playClick] = useSound(clickSfx, { volume: 0.6 });

//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState<string | null>(null);
//   const [successMsg, setSuccessMsg] = useState<string | null>(null);

//   const handleKeyDown = () => {
//     playClick();
//     setErrorMsg(null);
//   };

//   useEffect(() => {
//     setScrollTarget(mode === "login" ? "login" : "signup");
//   }, [mode]);

//   useEffect(() => {
//     if (!scrollContainerRef.current) return;
//     const container = scrollContainerRef.current;

//     setTimeout(() => {
//       if (scrollTarget === "login") {
//         container.scrollTo({ top: 30, behavior: "smooth" });
//       } else if (scrollTarget === "signup") {
//         const signupPos = container.scrollHeight * 0.4;
//         container.scrollTo({ top: signupPos, behavior: "smooth" });
//       } else if (scrollTarget === "terms") {
//         container.scrollTo({
//           top: container.scrollHeight,
//           behavior: "smooth",
//         });
//       }
//     }, 80);
//   }, [scrollTarget]);

//   const { canvasRef, texture } = usePaperForm({
//     mode,
//     email,
//     password: pwd,
//     language,
//     state,
//     username,
//     termsAccepted,
//   });

//   const handleSubmit = async () => {
//     setErrorMsg(null);
//     setSuccessMsg(null);

//     if (!email || !pwd) {
//       setErrorMsg("Email and password are required.");
//       return;
//     }

//     if (mode === "signup") {
//       if (!state || !language) {
//         setErrorMsg("State and language are required for signup.");
//         return;
//       }
//       if (!termsAccepted) {
//         setErrorMsg("Please accept the terms & conditions to signup.");
//         return;
//       }
//     }

//     try {
//       setLoading(true);

//       if (mode === "login") {
//         const data = await loginRequest({ email, password: pwd });

//         login(data.user, data.token); // ✅ same effect as before

//         setSuccessMsg("Login successful!");
//         navigate("/home");
//       } else {
//         const data = await signupRequest({
//           email,
//           password: pwd,
//           state,
//           language,
//           username: username || undefined,
//         });

//         setSuccessMsg("Signup successful! You can now login.");
//         setMode("login");
//       }
//     } catch (err: any) {
//       const msg =
//         err?.response?.data?.message ||
//         err?.message ||
//         "Something went wrong. Please try again.";

//       setErrorMsg(msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const switchMode = () => {
//     setMode((prev) => (prev === "login" ? "signup" : "login"));
//     setErrorMsg(null);
//     setSuccessMsg(null);
//   };

//   return (
//     <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
//       {/* LEFT SIDE FORM */}
//       <div
//         style={{
//           width: "40%",
//           padding: "40px",
//           background: "#0F172A",
//           color: "white",
//           display: "flex",
//           flexDirection: "column",
//           justifyContent: "center",
//         }}
//       >
//         <h2 style={{ marginBottom: "20px", fontSize: "1.8rem" }}>
//           {mode === "login" ? "Login" : "Signup"}
//         </h2>

//         {errorMsg && (
//           <p style={{ color: "#f97373", marginBottom: "10px" }}>{errorMsg}</p>
//         )}

//         {successMsg && (
//           <p style={{ color: "#4ade80", marginBottom: "10px" }}>{successMsg}</p>
//         )}

//         <input
//           type="text"
//           placeholder="Email"
//           value={email}
//           onFocus={() => mode === "signup" && setScrollTarget("signup")}
//           onChange={(e) => {
//             setEmail(e.target.value);
//             handleKeyDown();
//           }}
//           style={{
//             width: "100%",
//             padding: "12px",
//             marginBottom: "20px",
//             borderRadius: "8px",
//             border: "1px solid #475569",
//             background: "#1E293B",
//             color: "white",
//           }}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           value={pwd}
//           onFocus={() => mode === "signup" && setScrollTarget("signup")}
//           onChange={(e) => {
//             setPwd(e.target.value);
//             handleKeyDown();
//           }}
//           style={{
//             width: "100%",
//             padding: "12px",
//             marginBottom: "20px",
//             borderRadius: "8px",
//             border: "1px solid #475569",
//             background: "#1E293B",
//             color: "white",
//           }}
//         />

//         {mode === "signup" && (
//           <>
//             <input
//               type="text"
//               placeholder="Username"
//               value={username}
//               onFocus={() => setScrollTarget("signup")}
//               onChange={(e) => {
//                 setUsername(e.target.value);
//                 handleKeyDown();
//               }}
//               style={{
//                 width: "100%",
//                 padding: "12px",
//                 marginBottom: "20px",
//                 borderRadius: "8px",
//                 border: "1px solid #475569",
//                 background: "#1E293B",
//                 color: "white",
//               }}
//             />

//             <input
//               type="text"
//               placeholder="Preferred Language"
//               value={language}
//               onFocus={() => setScrollTarget("signup")}
//               onChange={(e) => {
//                 setLanguage(e.target.value);
//                 handleKeyDown();
//               }}
//               style={{
//                 width: "100%",
//                 padding: "12px",
//                 marginBottom: "20px",
//                 borderRadius: "8px",
//                 border: "1px solid #475569",
//                 background: "#1E293B",
//                 color: "white",
//               }}
//             />

//             <input
//               type="text"
//               placeholder="State / Union Territory"
//               value={state}
//               onFocus={() => setScrollTarget("signup")}
//               onChange={(e) => {
//                 setState(e.target.value);
//                 handleKeyDown();
//               }}
//               style={{
//                 width: "100%",
//                 padding: "12px",
//                 marginBottom: "20px",
//                 borderRadius: "8px",
//                 border: "1px solid #475569",
//                 background: "#1E293B",
//                 color: "white",
//               }}
//             />

//             <button
//               onClick={() => {
//                 setTermsViewed(true);
//                 setScrollTarget("terms");
//               }}
//               style={{
//                 background: "none",
//                 border: "none",
//                 color: "#3B82F6",
//                 textDecoration: "underline",
//                 cursor: "pointer",
//                 marginBottom: "10px",
//               }}
//             >
//               View Terms & Conditions
//             </button>

//             <div style={{ display: "flex", alignItems: "start" }}>
//               <input
//                 type="checkbox"
//                 checked={termsAccepted}
//                 disabled={!termsViewed}
//                 onChange={(e) => {
//                   setTermsAccepted(e.target.checked);
//                   if (e.target.checked) {
//                     setScrollTarget("terms");
//                   }
//                   handleKeyDown();
//                 }}
//                 style={{ marginTop: "5px", marginRight: "10px" }}
//               />
//               <label
//                 style={{
//                   fontSize: "0.9rem",
//                   color: termsViewed ? "#CBD5E1" : "#64748B",
//                 }}
//               >
//                 I have read the terms and agree.
//               </label>
//             </div>
//           </>
//         )}

//         <button
//           onClick={handleSubmit}
//           disabled={loading}
//           style={{
//             width: "100%",
//             padding: "12px",
//             background: loading ? "#1d4ed8" : "#3B82F6",
//             opacity: loading ? 0.7 : 1,
//             color: "white",
//             borderRadius: "8px",
//             border: "none",
//             fontWeight: "bold",
//             marginTop: "20px",
//             cursor: loading ? "not-allowed" : "pointer",
//           }}
//         >
//           {loading
//             ? mode === "login"
//               ? "Logging in..."
//               : "Signing up..."
//             : mode === "login"
//             ? "Login"
//             : "Signup"}
//         </button>

//         <p
//           style={{
//             marginTop: "20px",
//             cursor: "pointer",
//             textAlign: "center",
//             color: "#94A3B8",
//             fontSize: "0.9rem",
//           }}
//           onClick={switchMode}
//         >
//           {mode === "login"
//             ? "Don't have an account? Signup"
//             : "Already have an account? Login"}
//         </p>
//       </div>

//       <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
//         <div
//           ref={scrollContainerRef}
//           style={{
//             flex: 1,
//             overflowY: "auto",
//             padding: "10px",
//           }}
//         >
//           <canvas
//             ref={canvasRef}
//             style={{
//               width: "98%",
//               height: "auto",
//               display: "block",
//               boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
//             }}
//           />
//         </div>

//         <div style={{ height: "300px" }}>
//           <TypewriterScene
//             mode={mode}
//             email={email}
//             password={pwd}
//             language={language}
//             state={state}
//             texture={texture}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }
