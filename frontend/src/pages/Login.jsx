
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getMyProfile } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
  e.preventDefault();
  setError("");

  try {
    const user = await login(email.trim(), password);

    // Admin goes directly to Admin Dashboard
    if (user.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    // Check profile completion from MongoDB
    try {
      const profileData = await getMyProfile();

      if (profileData.profile_completed) {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/profile/setup", { replace: true });
      }
    } catch {
      // If profile status cannot be checked, send user to setup
      navigate("/profile/setup", { replace: true });
    }
  } catch (err) {
    setError(
      err.response?.data?.detail || err.message || "Login failed."
    );
  }
}

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F5F4] p-4 sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-[#D5E1E0] bg-white shadow-xl shadow-[#203536]/10 md:grid-cols-2">

        {/* Left branding section */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#167C78] via-[#216F6C] to-[#203536] p-10 text-white md:flex">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="relative flex items-center gap-3">
            <img
              src="/interviq-logo.png"
              alt="INTERVIQ"
              className="h-11 w-11 rounded-xl bg-white p-1 object-contain"
            />
            <strong className="font-['Manrope'] text-lg tracking-[.14em]">
              INTERVIQ
            </strong>
          </div>

          <div className="relative">
            <div className="mb-6 inline-flex rounded-2xl bg-white/15 p-4">
              <Sparkles size={30} />
            </div>

            <h1 className="font-['Manrope'] text-4xl font-extrabold leading-tight">
              Your next opportunity starts with preparation.
            </h1>

            <p className="mt-5 text-sm leading-7 text-white/80">
              Build confidence with focused interview practice,
              personalized questions and thoughtful AI feedback.
            </p>

            <div className="mt-8 space-y-3 text-sm text-white/90">
              <p className="flex items-center gap-2">
                <ShieldCheck size={18} />
                Personalized interview preparation
              </p>
              <p className="flex items-center gap-2">
                <BrainCircuit size={18} />
                AI-powered practice and evaluation
              </p>
            </div>
          </div>

          <p className="relative text-xs text-white/60">
            Practice smarter. Interview better.
          </p>
        </section>

        {/* Login form */}
        <section className="p-7 sm:p-12">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <img
              src="/interviq-logo.png"
              alt="INTERVIQ"
              className="h-10 w-10 rounded-xl object-contain"
            />
            <strong className="font-['Manrope'] tracking-[.14em]">
              INTERVIQ
            </strong>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3ECEB] text-[#167C78]">
            <BrainCircuit size={27} />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-[#167C78]">
            WELCOME TO INTERVIQ
          </p>

          <h2 className="mt-2 font-['Manrope'] text-3xl font-extrabold text-[#203536]">
            Welcome back
          </h2>

          <p className="mt-2 text-sm text-[#667C7B]">
            Sign in to continue your interview preparation.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#203536]">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#91A4A2] focus:border-[#167C78] focus:ring-2 focus:ring-[#A7CFCA]/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#203536]">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#91A4A2] focus:border-[#167C78] focus:ring-2 focus:ring-[#A7CFCA]/40"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#167C78] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#126B67] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#667C7B]">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-[#167C78] hover:underline"
            >
              Create account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-[#91A4A2]">
            © {new Date().getFullYear()} INTERVIQ
          </p>
        </section>
      </div>
    </main>
  );
}
