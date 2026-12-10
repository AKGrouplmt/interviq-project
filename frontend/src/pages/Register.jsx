
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  UserPlus,
  BrainCircuit,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
  e.preventDefault();
  setError("");

  try {
    const user = await register(name.trim(), email.trim(), password);

    if (user.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    } else {
      navigate("/profile/setup", { replace: true });
    }
  } catch (err) {
    setError(
      err.response?.data?.detail || err.message || "Registration failed."
    );
  }
}

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F0F5F4] p-4 sm:p-6">

      <section className="w-full max-w-lg rounded-[28px] border border-[#D5E1E0] bg-white p-7 shadow-xl shadow-[#203536]/10 sm:p-10">

        {/* Logo */}
        <div className="mb-8 flex items-center gap-3">
          <img
            src="/interviq-logo.png"
            alt="INTERVIQ"
            className="h-11 w-11 rounded-xl object-contain"
          />

          <div>
            <strong className="font-['Manrope'] tracking-[.14em] text-[#203536]">
              INTERVIQ
            </strong>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#667C7B]">
              AI Interview Platform
            </p>
          </div>
        </div>

        {/* Heading */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3ECEB] text-[#167C78]">
          <UserPlus size={26} />
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[.16em] text-[#167C78]">
          JOIN INTERVIQ
        </p>

        <h1 className="mt-2 font-['Manrope'] text-3xl font-extrabold text-[#203536]">
          Create your account
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#667C7B]">
          Start preparing for your next interview and build your confidence.
        </p>

        {/* Registration form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#203536]">
              Full name
            </label>

            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#91A4A2] focus:border-[#167C78] focus:ring-2 focus:ring-[#A7CFCA]/40"
            />
          </div>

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
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[#91A4A2] focus:border-[#167C78] focus:ring-2 focus:ring-[#A7CFCA]/40"
            />

            <p className="mt-2 text-xs text-[#91A4A2]">
              Use at least 8 characters for your password.
            </p>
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
            {loading ? "Creating account..." : "Create account"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        {/* Login link */}
        <p className="mt-7 text-center text-sm text-[#667C7B]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-[#167C78] hover:underline"
          >
            Sign in
          </Link>
        </p>

        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#91A4A2]">
          <Sparkles size={14} />
          Practice smarter. Interview better.
        </div>
      </section>
    </main>
  );
}
