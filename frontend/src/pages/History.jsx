
import { useEffect, useState } from "react";
import {
  Clock3,
  History as HistoryIcon,
  ArrowRight,
  Trophy,
  CheckCircle2,
  CalendarDays,
  BriefcaseBusiness,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  FileText,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import api from "../services/api";

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleString();
}

export default function History() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  // Load interview history from backend.
  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/interview/sessions");
      setSessions(data.sessions || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your interview history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  // Calculate interview statistics.
  const completed = sessions.filter(
    (item) => item.status === "completed"
  );

  const scored = completed.filter(
    (item) => typeof item.score === "number"
  );

  const averageScore = scored.length
    ? (
        scored.reduce((total, item) => total + item.score, 0) /
        scored.length
      ).toFixed(1)
    : "—";

  function toggleDetails(id) {
    setExpandedId((previous) => (previous === id ? null : id));
  }

  return (
    <AppLayout
      title="Interview history"
      subtitle="Review your practice sessions and track your progress."
    >
      {/* Page heading */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#167C78]">
            Your progress
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-[#203536]">
            Your interview journey
          </h2>

          <p className="mt-2 text-sm text-[#667C7B]">
            Track your practice and learn from every interview.
          </p>
        </div>

        <button
          onClick={loadHistory}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm font-semibold text-[#52716F] transition hover:bg-[#E3ECEB] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <section className="mb-7 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={HistoryIcon}
          title="Total Interviews"
          value={sessions.length}
        />

        <StatCard
          icon={CheckCircle2}
          title="Completed"
          value={completed.length}
        />

        <StatCard
          icon={Trophy}
          title="Average Score"
          value={averageScore === "—" ? averageScore : `${averageScore}/10`}
        />
      </section>

      {/* Error message */}
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Interview records */}
      <section className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-7">
        {/* Section heading */}
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-xl bg-[#E3ECEB] p-3 text-[#167C78]">
            <HistoryIcon size={21} />
          </span>

          <div>
            <h3 className="font-extrabold text-[#203536]">
              Previous interviews
            </h3>

            <p className="mt-1 text-xs text-[#667C7B]">
              Your saved interview sessions and AI feedback.
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="py-12 text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-[#167C78]"
            />
            <p className="mt-3 text-sm text-[#667C7B]">
              Loading your interview history...
            </p>
          </div>
        ) : error ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#667C7B]">
              Could not load your interview records.
            </p>

            <button
              onClick={loadHistory}
              className="mt-4 rounded-xl bg-[#167C78] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#126763]"
            >
              Try again
            </button>
          </div>
        ) : sessions.length === 0 ? (
          /* Empty state */
          <div className="py-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3ECEB] text-[#167C78]">
              <HistoryIcon size={28} />
            </div>

            <h3 className="mt-5 text-xl font-extrabold text-[#203536]">
              Your story starts with one interview
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#667C7B]">
              Your completed practice sessions will appear here.
              Start an interview to begin tracking your progress.
            </p>

            <button
              onClick={() => navigate("/interview/setup")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#167C78] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#126763]"
            >
              Start your first interview
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          /* Interview list */
          <div className="space-y-4">
            {sessions.map((item) => {
              const expanded = expandedId === item.id;

              const questions = Array.isArray(item.questions)
                ? item.questions
                : [];

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#D5E1E0] transition hover:border-[#A7CFCA]"
                >
                  {/* Interview summary */}
                  <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-[#203536]">
                          {item.role || "Interview"}
                        </h4>

                        <span
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                            item.status === "completed"
                              ? "bg-[#E3ECEB] text-[#167C78]"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status === "completed"
                            ? "Completed"
                            : "In Progress"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#667C7B]">
                        <span className="flex items-center gap-1.5">
                          <BriefcaseBusiness size={14} />
                          {item.experience || "Not specified"}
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

                    {/* Score and details button */}
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right">
                        <p className="text-xs text-[#829493]">
                          Your score
                        </p>

                        <p className="mt-1 text-xl font-extrabold text-[#167C78]">
                          {typeof item.score === "number"
                            ? `${item.score}/10`
                            : "—"}
                        </p>
                      </div>

                      <button
                        onClick={() => toggleDetails(item.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#D5E1E0] px-3 py-2 text-xs font-semibold text-[#52716F] transition hover:bg-[#E3ECEB]"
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

                  {/* Expanded details */}
                  {expanded && (
                    <div className="space-y-5 border-t border-[#D5E1E0] bg-[#F0F5F4] p-4 sm:p-5">
                      <div className="flex flex-wrap gap-4 text-xs text-[#667C7B]">
                        <span className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          Completed: {formatDate(item.completed_at)}
                        </span>
                      </div>

                      {questions.length === 0 ? (
                        <p className="text-sm text-[#667C7B]">
                          No question details available.
                        </p>
                      ) : (
                        questions.map((question, index) => (
                          <div
                            key={index}
                            className="space-y-4 rounded-xl border border-[#D5E1E0] bg-white p-4"
                          >
                            {/* Question */}
                            <div>
                              <p className="text-xs font-bold text-[#167C78]">
                                QUESTION {index + 1}
                              </p>

                              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#203536]">
                                {question.question || "No question available."}
                              </p>
                            </div>

                            {/* Candidate answer */}
                            <div>
                              <p className="flex items-center gap-2 text-xs font-bold text-[#667C7B]">
                                <MessageSquare size={14} />
                                YOUR ANSWER
                              </p>

                              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#52716F]">
                                {question.answer || "Not answered yet."}
                              </p>
                            </div>

                            {/* AI feedback */}
                            <div>
                              <p className="flex items-center gap-2 text-xs font-bold text-[#167C78]">
                                <BrainCircuit size={14} />
                                AI FEEDBACK
                              </p>

                              <div className="mt-2 whitespace-pre-wrap rounded-xl border border-[#D5E1E0] bg-[#EDF6F4] p-4 text-sm leading-7 text-[#203536]">
                                {question.evaluation || "Feedback not available."}
                              </div>
                            </div>
                          </div>
                        ))
                      )}

                      {/* Resume information */}
                      {item.resume_name && (
                        <p className="flex items-center gap-2 text-xs text-[#667C7B]">
                          <FileText size={15} className="text-[#167C78]" />
                          Resume: {item.resume_name}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </AppLayout>
  );
}

// Statistics card component.
function StatCard({ icon: Icon, title, value }) {
  return (
    <article className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm transition hover:border-[#A7CFCA]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#667C7B]">
          {title}
        </p>

        <span className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
          <Icon size={21} />
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#203536]">
        {value}
      </p>
    </article>
  );
}
