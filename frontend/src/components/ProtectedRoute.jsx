
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyProfile } from "../services/api";

// Cache profile completion status for the current login session.
let cachedToken = null;
let cachedProfileCompleted = null;
let profileCheckPromise = null;

// Call this after the user successfully saves their profile.
export function invalidateProfileCompletionCache() {
  cachedToken = null;
  cachedProfileCompleted = null;
  profileCheckPromise = null;
}

async function checkProfileCompletion(token) {
  if (cachedToken !== token) {
    cachedToken = token;
    cachedProfileCompleted = null;
    profileCheckPromise = null;
  }

  if (cachedProfileCompleted !== null) {
    return cachedProfileCompleted;
  }

  if (!profileCheckPromise) {
    profileCheckPromise = getMyProfile()
      .then((data) => {
        cachedProfileCompleted = Boolean(data.profile_completed);
        return cachedProfileCompleted;
      })
      .catch(() => {
        cachedProfileCompleted = false;
        return false;
      })
      .finally(() => {
        profileCheckPromise = null;
      });
  }

  return profileCheckPromise;
}

export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();

  const isProfilePage =
    location.pathname === "/profile" ||
    location.pathname === "/profile/setup";

  const needsProfileCheck =
    role === "user" && user?.role === "user" && !isProfilePage;

  const [profileStatus, setProfileStatus] = useState(
    needsProfileCheck ? "checking" : "ready"
  );

  useEffect(() => {
    if (!needsProfileCheck) {
      setProfileStatus("ready");
      return;
    }

    let active = true;
    const token = localStorage.getItem("interviq_token");

    setProfileStatus("checking");

    checkProfileCompletion(token).then((completed) => {
      if (active) {
        setProfileStatus(completed ? "completed" : "incomplete");
      }
    });

    return () => {
      active = false;
    };
  }, [needsProfileCheck, user, location.pathname]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin/dashboard" : "/"}
        replace
      />
    );
  }

  // Admins and profile pages do not need a completion check.
  if (!needsProfileCheck) {
    return children;
  }

  if (profileStatus === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F5F4]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#D5E1E0] border-t-[#167C78] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#667C7B] font-medium">
            Checking your profile...
          </p>
        </div>
      </div>
    );
  }

  if (profileStatus === "incomplete") {
    return (
      <Navigate
        to="/profile/setup"
        state={{ from: location }}
        replace
      />
    );
  }

  return children;
}
