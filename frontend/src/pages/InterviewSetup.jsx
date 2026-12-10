
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  FileText,
  X,
  Sparkles,
  BriefcaseBusiness,
  LoaderCircle,
  ShieldCheck
} from "lucide-react";

import AppLayout from "../components/AppLayout";

import {
  uploadResume,
  extractResumeProfile,
  generateInterviewQuestion,
  createInterviewSession
} from "../services/api";

const roles = [
  "Python Developer",
  "Java Developer",
  "React Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Software Engineer",
  "Other"
];

const inputClass =
  "mt-2 w-full rounded-xl border border-[#D5E1E0] bg-white px-4 py-3 text-sm font-normal text-[#203536] outline-none transition focus:border-[#167C78] focus:ring-2 focus:ring-[#A7CFCA]/40";

const cardClass =
  "rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-7";

export default function InterviewSetup() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef(null);

  const [role, setRole] = useState("Python Developer");
  const [customRole, setCustomRole] = useState("");
  const [experience, setExperience] = useState("Fresher");
  const [difficulty, setDifficulty] = useState("Medium");

  const [questionCount, setQuestionCount] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(60);

  const [interviewType, setInterviewType] = useState(
    location.state?.interviewType || "Technical"
  );

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  // ---------------- RESUME VALIDATION ----------------

  const chooseFile = (file) => {
    setError("");

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload your resume as a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your PDF must be smaller than 5 MB.");
      return;
    }

    setResume(file);
  };

  // ---------------- OPTION STYLING ----------------

  const optionClass = (selected) =>
    `rounded-xl border p-3 text-left transition ${
      selected
        ? "border-[#167C78] bg-[#E3ECEB] ring-2 ring-[#A7CFCA]/40"
        : "border-[#D5E1E0] hover:border-[#167C78] hover:bg-[#F0F5F4]"
    }`;

  // ---------------- START INTERVIEW ----------------

  const start = async (event) => {
    event.preventDefault();
    setError("");

    const selectedRole =
      role === "Other" ? customRole.trim() : role;

    if (!selectedRole || selectedRole.length < 2) {
      setError("Please enter a valid target job role.");
      return;
    }

    setLoading(true);

    try {
      let resumeProfile = null;

      // Step 1: Upload and analyze resume if provided
      if (resume) {
        const uploadedResume = await uploadResume(resume);

        if (!uploadedResume?.extracted_text) {
          throw new Error(
            "Could not extract text from your resume."
          );
        }

        resumeProfile = await extractResumeProfile(
          uploadedResume.extracted_text
        );
      }

      // Step 2: Generate first interview question
      const result = await generateInterviewQuestion({
        role: selectedRole,
        difficulty,
        previous_questions: [],
        interview_type: interviewType,
        experience,
        resume_profile: resumeProfile?.profile || null
      });

      if (!result?.question) {
        throw new Error(
          "The backend did not return an interview question."
        );
      }

      // Step 3: Create interview session in MongoDB
      const session = await createInterviewSession({
        role: selectedRole,
        experience,
        difficulty,
        interview_type: interviewType,
        question: result.question,
        resume_name: resume?.name || null,
        question_count: questionCount,
        duration_minutes: durationMinutes
      });
      console.log("Selected question count:", questionCount);
      console.log("Backend session response:", session);

      if (!session?.interview_id) {
        throw new Error(
          "Interview session could not be saved."
        );
      }

      // Step 4: Navigate to interview page
      navigate("/interview", {
        state: {
          role: selectedRole,
          experience,
          difficulty,
          interviewType,
          question: result.question,
          interviewId: session.interview_id,
          resumeName: resume?.name || null,
          resumeProfile,
          totalQuestions: session.total_questions,
          durationMinutes: session.duration_minutes,
          deadline: session.deadline
        }
      });

    } catch (err) {
      setError(
        err.message ||
        "Unable to start your interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------- PAGE UI ----------------

  return (
    <AppLayout
      title="Interview setup"
      subtitle="A few details help us shape a practice session around you."
    >
      <button
        type="button"
        onClick={() => navigate("/")}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#667C7B] transition hover:text-[#167C78]"
      >
        <ArrowLeft size={16} />
        Back to overview
      </button>

      <div className="mb-7 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#A7CFCA] bg-[#E3ECEB] px-3 py-1.5 text-[11px] font-bold tracking-[.14em] text-[#167C78]">
          <Sparkles size={13} />
          PERSONALIZED PRACTICE
        </div>

        <h2 className="mt-3 font-['Manrope'] text-3xl font-extrabold tracking-tight text-[#203536] sm:text-4xl">
          Let's prepare you for the role.
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#667C7B]">
          Set your preferences and optionally add your resume
          for a more relevant practice session.
        </p>
      </div>

      <form
        onSubmit={start}
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]"
      >
        <div className="space-y-5">

          {/* PROFESSIONAL DETAILS */}

          <section className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <span className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
                <BriefcaseBusiness size={20} />
              </span>

              <div>
                <h3 className="font-['Manrope'] font-extrabold text-[#203536]">
                  Professional details
                </h3>
                <p className="text-xs text-[#667C7B]">
                  What opportunity are you preparing for?
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#203536]">
                Target job role

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={inputClass}
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold text-[#203536]">
                Experience level

                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className={inputClass}
                >
                  {[
                    "Fresher",
                    "0-2 Years",
                    "2-5 Years",
                    "5+ Years"
                  ].map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {role === "Other" && (
              <label className="mt-5 block text-sm font-semibold text-[#203536]">
                Enter your job role

                <input
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="e.g. Machine Learning Engineer"
                  className={inputClass}
                  required
                />
              </label>
            )}
          </section>

          {/* INTERVIEW PREFERENCES */}

          <section className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
                <Sparkles size={20} />
              </span>

              <div>
                <h3 className="font-['Manrope'] font-extrabold text-[#203536]">
                  Interview preferences
                </h3>
                <p className="text-xs text-[#667C7B]">
                  Customize your interview experience.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#203536]">
                Difficulty level

                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className={inputClass}
                >
                  {["Easy", "Medium", "Hard"].map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold text-[#203536]">
                Interview type

                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  className={inputClass}
                >
                  {["Technical", "HR", "Mixed"].map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* INTERVIEW LENGTH AND DURATION */}

          <section className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
                <FileText size={20} />
              </span>

              <div>
                <h3 className="font-['Manrope'] font-extrabold text-[#203536]">
                  Interview length
                </h3>
                <p className="text-xs text-[#667C7B]">
                  Choose how long you want to practice.
                </p>
              </div>
            </div>

            <p className="mb-3 text-sm font-semibold text-[#203536]">
              Number of questions
            </p>

            <div className="grid grid-cols-3 gap-3">
              {[5, 10, 15].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={optionClass(questionCount === count)}
                  aria-pressed={questionCount === count}
                >
                  <strong className="block text-center text-xl text-[#203536]">
                    {count}
                  </strong>

                  <span className="block text-center text-xs text-[#667C7B]">
                    Questions
                  </span>
                </button>
              ))}
            </div>

            <p className="mb-3 mt-6 text-sm font-semibold text-[#203536]">
              Interview duration
            </p>

            <div className="grid grid-cols-3 gap-3">
              {[60, 90, 120].map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => setDurationMinutes(minutes)}
                  className={optionClass(durationMinutes === minutes)}
                  aria-pressed={durationMinutes === minutes}
                >
                  <strong className="block text-center text-xl text-[#203536]">
                    {minutes}
                  </strong>

                  <span className="block text-center text-xs text-[#667C7B]">
                    Minutes
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* RESUME UPLOAD */}

          <section className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-xl bg-[#E3ECEB] p-2.5 text-[#167C78]">
                <FileText size={20} />
              </span>

              <div>
                <h3 className="font-['Manrope'] font-extrabold text-[#203536]">
                  Add your resume

                  <span className="ml-1 text-xs font-medium text-[#91A4A2]">
                    Optional
                  </span>
                </h3>

                <p className="text-xs text-[#667C7B]">
                  Help INTERVIQ understand your skills and experience.
                </p>
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => chooseFile(e.target.files?.[0])}
            />

            {!resume ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  chooseFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition ${
                  dragging
                    ? "border-[#167C78] bg-[#E3ECEB]"
                    : "border-[#D5E1E0] bg-[#F0F5F4] hover:border-[#167C78]"
                }`}
              >
                <span className="rounded-2xl bg-white p-3 text-[#167C78] shadow-sm">
                  <CloudUpload size={25} />
                </span>

                <strong className="mt-3 text-sm text-[#203536]">
                  Drop your resume here or browse
                </strong>

                <span className="mt-1 text-xs text-[#667C7B]">
                  PDF format · Maximum file size 5 MB
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-[#A7CFCA] bg-[#E3ECEB] p-4">
                <FileText
                  size={21}
                  className="shrink-0 text-[#167C78]"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#203536]">
                    {resume.name}
                  </p>

                  <p className="text-xs text-[#667C7B]">
                    {(resume.size / 1024 / 1024).toFixed(2)} MB · Ready to upload
                  </p>
                </div>

                <CheckCircle2
                  className="text-[#167C78]"
                  size={19}
                />

                <button
                  type="button"
                  onClick={() => {
                    setResume(null);

                    if (fileRef.current) {
                      fileRef.current.value = "";
                    }
                  }}
                  aria-label="Remove resume"
                  className="text-[#667C7B] hover:text-red-600"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-[#91A4A2]">
              <ShieldCheck size={14} className="shrink-0" />
              Your resume is used for this practice session.
            </div>
          </section>

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* START INTERVIEW BUTTON */}

          <button
            disabled={loading}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#167C78] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#167C78]/15 transition hover:bg-[#126B67] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Preparing your interview...
              </>
            ) : (
              <>
                Start interview
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>

        {/* AI COACH PANEL */}

        <aside className="rounded-2xl bg-gradient-to-br from-[#167C78] to-[#203536] p-6 text-white shadow-lg xl:sticky xl:top-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#A7CFCA]">
            <Sparkles size={25} />
          </div>

          <p className="mt-5 text-[10px] font-bold tracking-[.2em] text-[#A7CFCA]">
            YOUR AI INTERVIEW COACH
          </p>

          <h3 className="mt-2 font-['Manrope'] text-2xl font-extrabold">
            Practice with a purpose.
          </h3>

          <p className="mt-3 text-sm leading-6 text-white/80">
            Your session is shaped around the role, experience
            and preferences you choose.
          </p>

          <div className="mt-7 space-y-5">
            {[
              {
                title: "Role-focused questions",
                desc: "Practice topics relevant to your target role."
              },
              {
                title: "Resume-aware practice",
                desc: "Upload your resume for analysis when supported."
              },
              {
                title: "Build interview confidence",
                desc: "Get comfortable explaining your skills."
              }
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-[#A7CFCA]"
                />

                <div>
                  <strong className="text-sm">
                    {item.title}
                  </strong>

                  <p className="mt-1 text-xs leading-5 text-white/70">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 rounded-xl border border-white/15 bg-white/10 p-4">
            <p className="text-xs font-semibold text-[#A7CFCA]">
              YOUR SELECTED SESSION
            </p>

            <p className="mt-2 text-sm font-bold">
              {questionCount} Questions
            </p>

            <p className="mt-1 text-sm text-white/80">
              {durationMinutes} Minutes
            </p>
          </div>
        </aside>
      </form>
    </AppLayout>
  );
}
