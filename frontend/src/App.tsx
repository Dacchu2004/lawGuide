import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import LibraryPage from "./pages/LibraryPage";
import RightsPage from "./pages/RightsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ProtectedRoute from "./components/ProtectedRoute";
import HomeLayout from "./layouts/HomeLayout";

const WorkedExamplePage = lazy(() => import("./pages/WorkedExamplePage"));

function App() {
  return (
    <Routes>
      {/* ✅ Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/example" element={<Suspense fallback={<p role="status">Loading example…</p>}><WorkedExamplePage /></Suspense>} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* ✅ Protected layout: /home, /home/chat, /home/library */}
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomeLayout />
          </ProtectedRoute>
        }
      >
        {/* /home */}
        <Route index element={<HomePage />} />
        {/* /home/chat */}
        <Route path="chat" element={<ChatPage />} />
        {/* /home/library */}
        <Route path="library" element={<LibraryPage />} />
        {/* /home/rights */}
        <Route path="rights" element={<RightsPage />} />
      </Route>

      {/* ✅ Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
