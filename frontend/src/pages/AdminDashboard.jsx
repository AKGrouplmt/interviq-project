
import { useEffect, useState } from "react";
import {
  Users,
  ClipboardList,
  ShieldCheck,
  UserCog,
  CheckCircle2,
  Clock,
  Trophy,
  RefreshCw,
  ArrowRight,
  CalendarDays,
  Mail,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import AdminSidebar from "../components/AdminSidebar";

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleString();
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/admin/dashboard");

      setStats(data.statistics);
      setRecentInterviews(data.recent_interviews || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats?.total_users ?? 0,
      icon: Users,
      description: "Registered candidates",
    },
    {
      title: "Total Admins",
      value: stats?.total_admins ?? 0,
      icon: ShieldCheck,
      description: "Platform administrators",
    },
    {
      title: "Total Interviews",
      value: stats?.total_interviews ?? 0,
      icon: ClipboardList,
      description: "All interview sessions",
    },
    {
      title: "Completed",
      value: stats?.completed_interviews ?? 0,
      icon: CheckCircle2,
      description: "Successfully completed",
    },
    {
      title: "In Progress",
      value: stats?.in_progress_interviews ?? 0,
      icon: Clock,
      description: "Currently active sessions",
    },
    {
      title: "Average Score",
      value:
        stats?.average_score != null
          ? `${stats.average_score}/10`
          : "N/A",
      icon: Trophy,
      description: "Across scored interviews",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F0F5F4] text-[#203536]">
      <AdminSidebar />

      <main className="min-h-screen p-5 sm:p-8 lg:ml-[258px]">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D5E1E0] pb-6">
            <div>
              <p className="text-xs font-bold tracking-[.2em] text-[#167C78]">
                ADMINISTRATION
              </p>

              <h1 className="mt-2 text-3xl font-extrabold text-[#203536]">
                Welcome, {user?.name || "Administrator"}
              </h1>

              <p className="mt-2 text-sm text-[#667C7B]">
                Monitor and manage your INTERVIQ platform.
              </p>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm font-semibold text-[#315453] shadow-sm transition hover:bg-[#E3ECEB] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </header>

          {/* Loading */}
          {loading && (
            <div className="mt-8 rounded-2xl border border-[#D5E1E0] bg-white p-8 text-center text-[#667C7B] shadow-sm">
              Loading dashboard statistics...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Statistics */}
              <section className="mt-8">
                <div className="mb-5">
                  <h2 className="text-lg font-bold text-[#203536]">
                    Platform Overview
                  </h2>

                  <p className="mt-1 text-sm text-[#667C7B]">
                    Live statistics from your INTERVIQ database.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {cards.map(
                    ({ title, value, icon: Icon, description }) => (
                      <article
                        key={title}
                        className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-[#667C7B]">
                            {title}
                          </p>

                          <span className="rounded-xl bg-[#E3ECEB] p-3">
                            <Icon
                              size={22}
                              className="text-[#167C78]"
                            />
                          </span>
                        </div>

                        <p className="mt-5 text-4xl font-extrabold text-[#203536]">
                          {value}
                        </p>

                        <p className="mt-2 text-xs text-[#829492]">
                          {description}
                        </p>
                      </article>
                    )
                  )}
                </div>
              </section>

              {/* Recent Interviews */}
              <section className="mt-8 rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <ClipboardList className="text-[#167C78]" />

                      <h2 className="text-lg font-bold text-[#203536]">
                        Recent Interviews
                      </h2>
                    </div>

                    <p className="mt-2 text-sm text-[#667C7B]">
                      Latest candidate interview activity.
                    </p>
                  </div>

                  <button
                    onClick={() => navigate("/admin/interviews")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#167C78] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#126B67]"
                  >
                    View All
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="mt-6 space-y-3">
                  {recentInterviews.length === 0 ? (
                    <div className="rounded-xl border border-[#D5E1E0] bg-[#F0F5F4] p-8 text-center text-sm text-[#667C7B]">
                      No interviews have been recorded yet.
                    </div>
                  ) : (
                    recentInterviews.map((interview) => (
                      <article
                        key={interview.id}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-[#D5E1E0] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-[#203536]">
                              {interview.candidate_name}
                            </h3>

                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                                interview.status === "completed"
                                  ? "bg-[#E3F2EC] text-[#167C78]"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {interview.status}
                            </span>
                          </div>

                          <p className="mt-2 flex items-center gap-2 text-xs text-[#667C7B]">
                            <Mail size={13} />
                            {interview.candidate_email || "No email"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#667C7B]">
                            <span className="flex items-center gap-2">
                              <UserCog size={14} />
                              {interview.role || "Role unavailable"}
                            </span>

                            <span className="flex items-center gap-2">
                              <CalendarDays size={14} />
                              {formatDate(interview.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-right">
                            <p className="text-xs text-[#667C7B]">
                              Interview score
                            </p>

                            <p className="mt-1 text-xl font-extrabold text-[#167C78]">
                              {interview.score != null
                                ? `${interview.score}/10`
                                : "—"}
                            </p>
                          </div>

                          <button
                            onClick={() =>
                              navigate("/admin/interviews")
                            }
                            className="rounded-lg border border-[#D5E1E0] px-3 py-2 text-xs font-semibold text-[#315453] transition hover:bg-[#E3ECEB]"
                          >
                            Details
                          </button>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>

              {/* Quick Actions */}
              <section className="mt-8 grid gap-5 md:grid-cols-2">
                <article className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <UserCog className="text-[#167C78]" size={24} />

                    <h2 className="font-bold text-[#203536]">
                      User Management
                    </h2>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[#667C7B]">
                    View registered candidates and manage their account status.
                  </p>

                  <button
                    onClick={() => navigate("/admin/users")}
                    className="mt-5 rounded-xl bg-[#167C78] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#126B67]"
                  >
                    Manage Users
                  </button>
                </article>

                <article className="rounded-2xl border border-[#D5E1E0] bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <ClipboardList className="text-[#167C78]" size={24} />

                    <h2 className="font-bold text-[#203536]">
                      Interview Management
                    </h2>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[#667C7B]">
                    Review candidate interviews, scores and AI feedback.
                  </p>

                  <button
                    onClick={() => navigate("/admin/interviews")}
                    className="mt-5 rounded-xl bg-[#167C78] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#126B67]"
                  >
                    Manage Interviews
                  </button>
                </article>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
