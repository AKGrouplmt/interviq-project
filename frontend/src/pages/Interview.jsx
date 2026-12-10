
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Send,
  BrainCircuit,
  Mic,
  Sparkles,
  FileText,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Clock,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import FeedbackDisplay from "../components/FeedbackDisplay";
import {
  submitInterviewAnswer,
  getNextInterviewQuestion,
  getInterviewSession,
} from "../services/api";

export default function Interview() {
  const location = useLocation();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(location.state || null);

  const TOTAL_QUESTIONS =
    Number(interview?.totalQuestions) || 5;

  const [currentQuestion, setCurrentQuestion] = useState(
    interview?.question || ""
  );

  const [questionNumber, setQuestionNumber] = useState(1);
  const [answer, setAnswer] = useState("");
  const [draftStatus, setDraftStatus] = useState("idle");
  const [submitting, setSubmitting] = useState(false);
  const [loadingNext, setLoadingNext] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [finalScore, setFinalScore] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState("");

  const [deadline, setDeadline] = useState(
    location.state?.deadline || null
  );

  const [secondsRemaining, setSecondsRemaining] = useState(null);
  const [recovering, setRecovering] = useState(!location.state);
  const [expired, setExpired] = useState(false);

  const interviewId =
    interview?.interviewId ||
    sessionStorage.getItem("interviq_active_interview_id");

  // Keep a separate draft for each interview question.
  const draftKey = interviewId
    ? `interviq_draft_${interviewId}_${questionNumber}`
    : null;

  // Restore the saved draft when opening or recovering a question.
  useEffect(() => {
    if (!draftKey) return;

    try {
      const savedDraft = localStorage.getItem(draftKey);

      if (savedDraft) {
        const parsedDraft = JSON.parse(savedDraft);
        setAnswer(parsedDraft.answer || "");
        setDraftStatus("saved");
      } else {
        setDraftStatus("idle");
      }
    } catch (err) {
      console.error("Unable to restore answer draft:", err);
    }
  }, [draftKey]);

  // Automatically save the answer 500ms after typing stops.
  useEffect(() => {
    if (!draftKey || evaluation || isCompleted || !answer.trim()) {
      return;
    }

    setDraftStatus("saving");

    const saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({
            answer,
            savedAt: new Date().toISOString(),
          })
        );

        setDraftStatus("saved");
      } catch (err) {
        console.error("Unable to save answer draft:", err);
        setDraftStatus("error");
      }
    }, 500);

    return () => clearTimeout(saveTimer);
  }, [answer, draftKey, evaluation, isCompleted]);


  // Save the active interview ID for refresh recovery.
  useEffect(() => {
    if (location.state?.interviewId) {
      sessionStorage.setItem(
        "interviq_active_interview_id",
        location.state.interviewId
      );
    }
  }, [location.state]);

  // Recover the interview from the backend after refresh.
  useEffect(() => {
    if (location.state?.interviewId) {
      setRecovering(false);
      return;
    }

    const savedId = sessionStorage.getItem(
      "interviq_active_interview_id"
    );

    if (!savedId) {
      setRecovering(false);
      return;
    }

    let active = true;

    const recoverInterview = async () => {
      try {
        const result = await getInterviewSession(savedId);
        const session = result?.session;

        if (!session) {
          throw new Error(
            "Interview session could not be recovered."
          );
        }

        if (!active) return;

        const questions = session.questions || [];
        const lastQuestion = questions[questions.length - 1];

        setInterview({
          interviewId: savedId,
          role: session.role,
          experience: session.experience,
          difficulty: session.difficulty,
          interviewType: session.interview_type,
          question: lastQuestion?.question || "",
          totalQuestions: session.total_questions,
          durationMinutes: session.duration_minutes,
          deadline: session.deadline,
          resumeName: session.resume_name,
        });

        setDeadline(session.deadline || null);
        setQuestionNumber(questions.length || 1);
        setCurrentQuestion(lastQuestion?.question || "");

        if (lastQuestion?.answer) {
          setAnswer(lastQuestion.answer);
        }

        if (lastQuestion?.evaluation) {
          setEvaluation({
            evaluation: lastQuestion.evaluation,
            score: session.score,
            is_completed: session.status === "completed",
          });

          setFinalScore(session.score);
        }

        setIsCompleted(session.status === "completed");

        if (session.status === "expired") {
          setExpired(true);
        }
      } catch (err) {
        if (!active) return;

        const message = err.message || "";

        if (
          message.toLowerCase().includes("expired") ||
          message.includes("409")
        ) {
          setExpired(true);
        } else {
          setError(
            message || "Unable to recover your interview."
          );
        }
      } finally {
        if (active) {
          setRecovering(false);
        }
      }
    };

    recoverInterview();

    return () => {
      active = false;
    };
  }, [location.state]);

  // Countdown based on the original backend deadline.
  useEffect(() => {
    if (!deadline || isCompleted || expired) return;

    const endTime = new Date(deadline).getTime();

    if (Number.isNaN(endTime)) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor((endTime - Date.now()) / 1000)
      );

      setSecondsRemaining(remaining);

      if (remaining <= 0) {
        setExpired(true);

        if (interviewId) {
          getInterviewSession(interviewId).catch(() => {});
        }
      }
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [deadline, isCompleted, expired, interviewId]);

  // Format countdown as MM:SS or HH:MM:SS.
  const formatTime = (seconds) => {
    if (seconds === null) return "--:--";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return hours > 0
      ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const progress = Math.min(
    (questionNumber / TOTAL_QUESTIONS) * 100,
    100
  );

  // Submit the current answer for AI evaluation.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!answer.trim() || submitting || expired) return;

    if (!interviewId) {
      setError("Interview session ID is missing.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await submitInterviewAnswer(
        interviewId,
        answer.trim()
      );
      // Remove the local draft only after the backend accepts the answer.
      if (draftKey) {
        localStorage.removeItem(draftKey);
      }

      setDraftStatus("idle");

      const data = response?.data ?? response;

      const feedback =
        data?.evaluation ??
        data?.feedback ??
        data;

      const completed = Boolean(
        data?.is_completed ??
        data?.completed ??
        false
      );

      setEvaluation({
        evaluation: feedback,
        score: data?.score ?? null,
        is_completed: completed,
      });

      setFinalScore(data?.score ?? null);
      setIsCompleted(completed);
    } catch (err) {
      setError(
        err.message || "Unable to submit your answer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Request the next question after evaluation.
  const handleNextQuestion = async () => {
    if (loadingNext || expired || !interviewId) return;

    setLoadingNext(true);
    setError("");

    try {
      const response = await getNextInterviewQuestion(
        interviewId
      );

      const data = response?.data ?? response;

      const nextQuestion =
        typeof data?.question === "string"
          ? data.question
          : data?.question?.question ||
            data?.next_question ||
            "";

      if (!nextQuestion) {
        throw new Error(
          "The next question was not returned by the server."
        );
      }

      setCurrentQuestion(nextQuestion);
      setQuestionNumber((previous) => previous + 1);
      setAnswer("");
      setEvaluation(null);
      setFinalScore(null);
    } catch (err) {
      setError(
        err.message || "Unable to load the next question."
      );
    } finally {
      setLoadingNext(false);
    }
  };

  // Loading screen while recovering a session.
  if (recovering) {
    return (
      <AppLayout title="Recovering interview">
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <LoaderCircle
            size={42}
            className="animate-spin text-[#167C78]"
          />

          <h2 className="mt-5 text-xl font-bold text-[#203536]">
            Recovering your interview
          </h2>

          <p className="mt-2 text-sm text-[#667C7B]">
            Please wait while we restore your session.
          </p>
        </div>
      </AppLayout>
    );
  }

  // Expired interview screen.
  if (expired) {
    return (
      <AppLayout title="Interview expired">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#D5E1E0] bg-white p-8 text-center shadow-sm">
          <Clock
            size={46}
            className="mx-auto text-rose-500"
          />

          <h2 className="mt-5 text-2xl font-extrabold text-[#203536]">
            Interview time expired
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#667C7B]">
            Your interview time has ended. You can start a
            new interview from the setup page.
          </p>

          <button
            onClick={() => navigate("/interview/setup")}
            className="mt-6 w-full rounded-xl bg-[#167C78] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#126763]"
          >
            Start a new interview
          </button>

          <button
            onClick={() => navigate("/history")}
            className="mt-3 w-full rounded-xl border border-[#D5E1E0] px-5 py-4 text-sm font-bold text-[#167C78] transition hover:bg-[#EDF6F4]"
          >
            View interview history
          </button>
        </div>
      </AppLayout>
    );
  }

  // No active interview found.
  if (!interview?.question || !interview?.interviewId) {
    return (
      <AppLayout title="Interview">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#D5E1E0] bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={42}
            className="mx-auto text-[#167C78]"
          />

          <h2 className="mt-4 text-xl font-bold text-[#203536]">
            No active interview found
          </h2>

          <p className="mt-2 text-sm text-[#667C7B]">
            Start a new interview to begin practising.
          </p>

          {error && (
            <p className="mt-3 text-sm text-rose-600">
              {error}
            </p>
          )}

          <button
            onClick={() => navigate("/interview/setup")}
            className="mt-6 w-full rounded-xl bg-[#167C78] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#126763]"
          >
            Start interview
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="AI Interview">
      <div className="mx-auto max-w-5xl pb-10">

        {/* Page heading */}
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#167C78]">
            INTERVIQ AI INTERVIEWER
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#203536] sm:text-3xl">
            Your interview session
          </h1>

          <p className="mt-2 text-sm text-[#667C7B]">
            Answer each question carefully and receive AI-powered feedback.
          </p>
        </div>

        {/* Interview information */}
        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#D5E1E0] bg-white p-4 shadow-sm">
            <p className="text-xs text-[#829493]">Job role</p>
            <p className="mt-1 font-bold text-[#203536]">
              {interview.role || "Not specified"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1E0] bg-white p-4 shadow-sm">
            <p className="text-xs text-[#829493]">Difficulty</p>
            <p className="mt-1 font-bold capitalize text-[#203536]">
              {interview.difficulty || "Not specified"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5E1E0] bg-white p-4 shadow-sm">
            <p className="text-xs text-[#829493]">Interview type</p>
            <p className="mt-1 font-bold capitalize text-[#203536]">
              {interview.interviewType || "General"}
            </p>
          </div>
        </section>

        {/* Countdown timer */}
        {!isCompleted && deadline && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#667C7B]">
                Time remaining
              </p>

              <p className="mt-1 text-xs text-[#829493]">
                Your session deadline is saved automatically.
              </p>
            </div>

            <div
              className={`text-2xl font-extrabold tabular-nums ${
                secondsRemaining !== null &&
                secondsRemaining < 300
                  ? "text-rose-600"
                  : "text-[#167C78]"
              }`}
            >
              {formatTime(secondsRemaining)}
            </div>
          </div>
        )}

        {/* Progress */}
        <section className="mb-6 rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#203536]">
                Interview progress
              </h3>

              <p className="mt-1 text-xs text-[#667C7B]">
                Keep going. You're making progress.
              </p>
            </div>

            <span className="text-sm font-extrabold text-[#167C78]">
              {questionNumber} / {TOTAL_QUESTIONS}
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-[#E3ECEB]">
            <div
              className="h-full rounded-full bg-[#167C78] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-[11px] text-[#829493]">
            <span>Question 1</span>
            <span>Question {TOTAL_QUESTIONS}</span>
          </div>
        </section>

        {/* Resume information */}
        {interview.resumeName && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#D5E1E0] bg-[#E3ECEB] px-4 py-3 text-xs text-[#203536]">
            <FileText
              size={18}
              className="shrink-0 text-[#167C78]"
            />

            <span>Resume added:</span>

            <strong className="truncate">
              {interview.resumeName}
            </strong>
          </div>
        )}

        {/* Question card */}
        {!isCompleted && (
          <section className="overflow-hidden rounded-3xl border border-[#D5E1E0] bg-white shadow-sm">
            <div className="bg-[#203536] p-6 text-white sm:p-9">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-white/10 p-3 text-[#A7CFCA]">
                  <BrainCircuit size={24} />
                </span>

                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#A7CFCA]">
                    INTERVIQ AI INTERVIEWER
                  </p>

                  <p className="mt-1 text-sm text-white/70">
                    Question {String(questionNumber).padStart(2, "0")}
                  </p>
                </div>
              </div>

              <h3 className="mt-7 text-xl font-bold text-white">
                {questionNumber === 1
                  ? "Let's start with this question"
                  : "Here is your next question"}
              </h3>

              <p className="mt-4 text-lg leading-8 text-[#E3ECEB]">
                {currentQuestion}
              </p>

              <div className="mt-7 flex items-center gap-2 text-xs text-[#A7CFCA]">
                <Sparkles size={15} />
                Think aloud and explain your approach.
              </div>
            </div>
          </section>
        )}

        {/* Answer and feedback */}
        <section className="mt-6 rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-7">

          {!isCompleted && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-[#203536]">
                    Your answer
                  </h3>

                  <p className="mt-1 text-xs text-[#667C7B]">
                    Write a clear answer with examples where possible.
                  </p>
                </div>

                <button
                  type="button"
                  title="Voice input is not connected yet"
                  disabled
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D5E1E0] px-3 py-2 text-xs font-semibold text-[#829493]"
                >
                  <Mic size={15} />
                  Voice soon
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={Boolean(evaluation) || submitting}
                  rows={8}
                  placeholder="Start typing your answer..."
                  className="mt-5 w-full resize-y rounded-xl border border-[#D5E1E0] bg-[#F8FAF9] p-4 text-sm leading-7 text-[#203536] outline-none transition placeholder:text-[#9AAEAC] focus:border-[#167C78] focus:bg-white focus:ring-4 focus:ring-[#167C78]/10 disabled:opacity-70"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  
  <div className="flex flex-wrap items-center gap-3">
    <span className="text-xs text-[#829493]">
      {answer.trim().split(/\s+/).filter(Boolean).length} words
    </span>

    <span className="text-xs font-semibold text-[#167C78]">
      {draftStatus === "saving" && "Saving draft..."}
      {draftStatus === "saved" && "✓ Draft saved"}
      {draftStatus === "error" && "Draft could not be saved"}
      {draftStatus === "idle" && "Auto-save enabled"}
    </span>
  </div>


                  {!evaluation && (
                    <button
                      type="submit"
                      disabled={!answer.trim() || submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#167C78] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#126763] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                          Evaluating answer...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Submit answer
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}

          {/* Error message */}
          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />
              {error}
            </div>
          )}

          {/* Feedback after each answer */}
          {evaluation && (
            <div className="mt-6 space-y-5">

              <div className="rounded-2xl border border-[#B8D9D4] bg-[#EDF6F4] p-5">
                <div className="flex items-center gap-2 text-[#167C78]">
                  <CheckCircle2 size={21} />

                  <h3 className="font-bold">
                    Question {questionNumber} evaluated successfully!
                  </h3>
                </div>

                <p className="mt-2 text-sm text-[#52716F]">
                  Your answer and AI feedback have been saved.
                </p>
              </div>

              <div className="rounded-2xl border border-[#D5E1E0] bg-[#F0F5F4] p-5">
                <div className="flex items-center gap-3">
                  <span className="rounded-xl bg-white p-3 text-[#167C78]">
                    <Trophy size={24} />
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-[#667C7B]">
                      {isCompleted
                        ? "Final interview score"
                        : "Current average score"}
                    </p>

                    {finalScore !== null &&
                    finalScore !== undefined ? (
                      <p className="mt-1 text-3xl font-extrabold text-[#167C78]">
                        {finalScore}
                        <span className="text-base font-semibold text-[#667C7B]">
                          {" "}/ 10
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-[#667C7B]">
                        Score not detected in AI feedback
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D5E1E0] bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <BrainCircuit
                    size={20}
                    className="text-[#167C78]"
                  />

                  <h3 className="font-extrabold text-[#203536]">
                    AI feedback and evaluation
                  </h3>
                </div>

                <FeedbackDisplay
                  feedback={evaluation.evaluation}
                />
              </div>

              {isCompleted ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#B8D9D4] bg-[#EDF6F4] p-6 text-center">
                    <Trophy
                      size={38}
                      className="mx-auto text-[#167C78]"
                    />

                    <h3 className="mt-3 text-xl font-extrabold text-[#203536]">
                      Interview completed!
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#667C7B]">
                      Congratulations! You have answered all{" "}
                      {TOTAL_QUESTIONS} questions. Your final result
                      has been saved to your interview history.
                    </p>
                  </div>

                  <button
                    onClick={() => navigate("/history")}
                    className="w-full rounded-xl border border-[#167C78] px-5 py-4 text-sm font-bold text-[#167C78] transition hover:bg-[#EDF6F4]"
                  >
                    View interview history
                  </button>

                  <button
                    onClick={() => navigate("/interview/setup")}
                    className="w-full rounded-xl bg-[#167C78] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#126763]"
                  >
                    Start another interview
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  disabled={loadingNext}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#167C78] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#126763] disabled:opacity-60"
                >
                  {loadingNext ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Preparing next question...
                    </>
                  ) : (
                    <>
                      Next question
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
