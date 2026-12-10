
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ClipboardList,
  CheckCircle2,
  Clock,
  Trophy,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  User,
  Mail,
  BriefcaseBusiness,
  CalendarDays,
  MessageSquare,
  BrainCircuit,
} from "lucide-react";

import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import FeedbackDisplay from "../components/FeedbackDisplay";

export default function AdminInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadInterviews() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/admin/interviews");
      setInterviews(data.interviews || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load interview records."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterviews();
  }, []);

  const filteredInterviews = useMemo(() => {
    return interviews.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.candidate_name || "").toLowerCase().includes(searchText) ||
        (item.candidate_email || "").toLowerCase().includes(searchText) ||
        (item.role || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "all" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [interviews, search, filter]);

  const completedCount = interviews.filter(
    (item) => item.status === "completed"
  ).length;

  const progressCount = interviews.filter(
    (item) => item.status === "in_progress"
  ).length;

  const scoredInterviews = interviews.filter(
    (item) => typeof item.score === "number"
  );

  const averageScore = scoredInterviews.length
    ? (
        scoredInterviews.reduce((total, item) => total + item.score, 0) /
        scoredInterviews.length
      ).toFixed(1)
    : "—";

  function formatDate(date) {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Not available";
    }

    return parsed.toLocaleString();
  }

  function toggleDetails(id) {
    setExpandedId((previous) =>
      previous === id ? null : id
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F5F4] text-[#203536]">
      <AdminSidebar />

      <main className="min-h-screen p-5 sm:p-8 lg:ml-[258px]">
        <div className="mx-auto max-w-7xl">

          {/* Page Heading */}
          <header className="mb-8 border-b border-[#D5E1E0] pb-6">
            <p className="text-xs font-bold tracking-[.2em] text-[#167C78]">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#203536]">
              Interview Management
            </h1>

            <p className="mt-2 text-sm text-[#667C7B]">
              Monitor candidate interviews, scores and AI feedback.
            </p>
          </header>

          {/* Statistics */}
          <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Interviews"
              value={interviews.length}
              icon={ClipboardList}
            />

            <StatCard
              title="Completed"
              value={completedCount}
              icon={CheckCircle2}
            />

            <StatCard
              title="In Progress"
              value={progressCount}
              icon={Clock}
            />

            <StatCard
              title="Average Score"
              value={averageScore === "—" ? averageScore : `${averageScore}/10`}
              icon={Trophy}
            />
          </section>

          {/* Interview Records */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-6">
              <h2 className="text-lg font-bold text-[#203536]">
                Interview Records
              </h2>

              <p className="mt-1 text-sm text-[#667C7B]">
                Search, filter and review candidate interview results.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829492]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidate, email or role..."
                  className="w-full rounded-xl border border-[#D5E1E0] bg-[#F8FAF9] py-3 pl-10 pr-4 text-sm text-[#203536] outline-none transition focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="min-w-0 rounded-xl border border-[#D5E1E0] bg-white px-3 py-3 text-sm text-[#405756] outline-none focus:border-[#167C78]"
                >
                  <option value="all">All interviews</option>
                  <option value="completed">Completed</option>
                  <option value="in_progress">In progress</option>
                </select>

                <button
                  onClick={loadInterviews}
                  disabled={loading}
                  title="Refresh interviews"
                  className="rounded-xl border border-[#D5E1E0] bg-white px-4 text-[#315453] transition hover:bg-[#E3ECEB] disabled:opacity-50"
                >
                  <RefreshCw
                    size={18}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Loading / Empty / Records */}
            {loading ? (
              <p className="py-12 text-center text-sm text-[#667C7B]">
                Loading interview records...
              </p>
            ) : filteredInterviews.length === 0 ? (
              <div className="py-12 text-center">
                <ClipboardList
                  size={34}
                  className="mx-auto mb-3 text-[#A7CFCA]"
                />

                <p className="font-semibold text-[#405756]">
                  No interview records found
                </p>

                <p className="mt-1 text-sm text-[#829492]">
                  Try changing your search or filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInterviews.map((item) => {
                  const expanded = expandedId === item.id;

                  const questions = Array.isArray(item.questions)
                    ? item.questions
                    : [];

                  return (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-2xl border border-[#D5E1E0] bg-[#F8FAF9] transition hover:shadow-sm"
                    >
                      {/* Interview Summary */}
                      <div className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-[#203536]">
                              {item.candidate_name || "Unknown candidate"}
                            </h3>

                            <StatusBadge status={item.status} />
                          </div>

                          <p className="mt-2 flex items-center gap-2 text-xs text-[#667C7B]">
                            <Mail size={13} />
                            {item.candidate_email || "No email"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#667C7B]">
                            <span className="flex items-center gap-1.5">
                              <BriefcaseBusiness size={14} />
                              {item.role || "Not specified"}
                            </span>

                            <span>
                              {item.difficulty || "—"} difficulty
                            </span>

                            <span>
                              {item.interview_type || "—"} interview
                            </span>

                            <span className="flex items-center gap-1.5">
                              <CalendarDays size={14} />
                              {formatDate(item.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 lg:justify-end">
                          <div className="text-right">
                            <p className="text-xs text-[#667C7B]">
                              Interview score
                            </p>

                            <p className="mt-1 text-xl font-extrabold text-[#167C78]">
                              {typeof item.score === "number"
                                ? `${item.score}/10`
                                : "—"}
                            </p>
                          </div>

                          <button
                            onClick={() => toggleDetails(item.id)}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#D5E1E0] bg-white px-3 py-2 text-xs font-semibold text-[#315453] transition hover:bg-[#E3ECEB]"
                          >
                            {expanded ? "Hide details" : "View details"}

                            {expanded ? (
                              <ChevronUp size={15} />
                            ) : (
                              <ChevronDown size={15} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expanded Interview Details */}
                      {expanded && (
                        <div className="space-y-5 border-t border-[#D5E1E0] bg-[#EAF1F0] p-4 sm:p-5">

                          <div className="grid gap-3 sm:grid-cols-2">
                            <DetailCard
                              icon={User}
                              label="Candidate"
                              value={item.candidate_name}
                            />

                            <DetailCard
                              icon={Mail}
                              label="Email"
                              value={item.candidate_email}
                            />

                            <DetailCard
                              icon={BriefcaseBusiness}
                              label="Experience"
                              value={item.experience}
                            />

                            <DetailCard
                              icon={CalendarDays}
                              label="Completed at"
                              value={formatDate(item.completed_at)}
                            />
                          </div>

                          {/* Questions and AI Evaluation */}
                          <div className="rounded-2xl border border-[#D5E1E0] bg-white p-4 sm:p-5">
                            <h4 className="mb-5 flex items-center gap-2 font-bold text-[#167C78]">
                              <BrainCircuit size={19} />
                              Questions and AI Evaluation
                            </h4>

                            {questions.length === 0 ? (
                              <p className="text-sm text-[#667C7B]">
                                No question details available.
                              </p>
                            ) : (
                              <div className="space-y-6">
                                {questions.map((question, index) => (
                                  <div
                                    key={index}
                                    className="border-b border-[#E5ECEA] pb-5 last:border-0 last:pb-0"
                                  >
                                    <div>
                                      <p className="text-xs font-bold tracking-wider text-[#167C78]">
                                        QUESTION {index + 1}
                                      </p>

                                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#203536]">
                                        {question.question || "No question"}
                                      </p>
                                    </div>

                                    <div className="mt-4 rounded-xl bg-[#F0F5F4] p-4">
                                      <p className="flex items-center gap-2 text-xs font-bold text-[#426B70]">
                                        <MessageSquare size={14} />
                                        CANDIDATE ANSWER
                                      </p>

                                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#405756]">
                                        {question.answer || "Not answered yet."}
                                      </p>
                                    </div>

                                    <div className="mt-4">
                                      <p className="mb-3 text-xs font-bold tracking-wider text-[#167C78]">
                                        AI FEEDBACK
                                      </p>

                                      {question.evaluation ? (
                                        <FeedbackDisplay
                                          feedback={question.evaluation}
                                        />
                                      ) : (
                                        <p className="rounded-xl bg-[#F0F5F4] p-4 text-sm text-[#667C7B]">
                                          Evaluation not available yet.
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-5 border-t border-[#D5E1E0] pt-4 text-xs text-[#829492]">
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#667C7B]">
          {title}
        </p>

        <span className="rounded-xl bg-[#E3ECEB] p-3">
          <Icon size={21} className="text-[#167C78]" />
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#203536]">
        {value}
      </p>
    </article>
  );
}

function StatusBadge({ status }) {
  const completed = status === "completed";

  return (
    <span
      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
        completed
          ? "bg-[#E3F2EC] text-[#167C78]"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {completed ? "Completed" : "In Progress"}
    </span>
  );
}

function DetailCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-[#D5E1E0] bg-[#F8FAF9] p-4">
      <p className="flex items-center gap-2 text-xs text-[#667C7B]">
        <Icon size={14} />
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold text-[#203536]">
        {value || "Not available"}
      </p>
    </div>
  );
}
