
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MyProfile from "./pages/MyProfile";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import InterviewSetup from "./pages/InterviewSetup";
import Interview from "./pages/Interview";
import History from "./pages/History";
import FinalInterviewReport from "./pages/FinalInterviewReport";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminInterviews from "./pages/AdminInterviews";
import ProfileSetup from "./pages/ProfileSetup";

function HomeRedirect() {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <ProtectedRoute role="user">
      <Dashboard />
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* User pages */}
      <Route path="/dashboard" element={<HomeRedirect />} />

      <Route
        path="/interview/setup"
        element={
          <ProtectedRoute role="user">
            <InterviewSetup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/interview"
        element={
          <ProtectedRoute role="user">
            <Interview />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute role="user">
            <History />
          </ProtectedRoute>
        }
      />

      {/* Final Interview Report */}
      <Route
        path="/interview/report/:interviewId"
        element={
          <ProtectedRoute role="user">
            <FinalInterviewReport />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile/setup"
        element={
          <ProtectedRoute role="user">
            <ProfileSetup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute role="user">
            <MyProfile />
          </ProtectedRoute>
        }
      />

      {/* Admin pages */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute role="admin">
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/interviews"
        element={
          <ProtectedRoute role="admin">
            <AdminInterviews />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
