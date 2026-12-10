
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Trophy,
  Clock3,
  Target,
  Code2,
  MessagesSquare,
  FileText,
  Sparkles,
  Play,
  ChevronRight,
  ChartNoAxesCombined,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <AppLayout
      title="Your dashboard"
      subtitle="A clearer path to your next career opportunity."
    >
      <div className="space-y-8">

        {/* Welcome heading */}
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#167C78]">
            Welcome to INTERVIQ
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-[#203536] sm:text-3xl">
            Ready to improve your interview skills?
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#667C7B]">
            Practice with AI, understand your strengths, and become more
            confident with every interview.
          </p>
        </section>

        {/* Dashboard statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Interviews completed"
            value="0"
            caption="Your practice journey starts here"
            icon={BrainCircuit}
          />

          <StatCard
            title="Average score"
            value="—"
            caption="Scores appear after evaluation"
            icon={Trophy}
            tone="amber"
          />

          <StatCard
            title="Practice time"
            value="0 min"
            caption="Time spent learning"
            icon={Clock3}
            tone="blue"
          />

          <StatCard
            title="Skills to improve"
            value="—"
            caption="Personalized insights coming soon"
            icon={Target}
            tone="green"
          />
        </section>

        {/* Main hero section */}
        <section className="relative isolate overflow-hidden rounded-[28px] bg-[#203536] p-6 text-white shadow-xl shadow-[#203536]/10 sm:p-10">

          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full border-[45px] border-[#A7CFCA]/10" />

          <div className="pointer-events-none absolute -bottom-32 right-20 -z-10 h-72 w-72 rounded-full bg-[#167C78]/40 blur-3xl" />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7CFCA]/30 bg-[#167C78]/30 px-3 py-2 text-[10px] font-bold tracking-[0.16em] text-[#D5EFEB]">
              <Sparkles size={14} />
              YOUR AI INTERVIEW COACH
            </span>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-5xl">
              Show up prepared.
              <br />
              <span className="text-[#A7CFCA]">
                Stand out confidently.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#E3ECEB] sm:text-base">
              Practice role-specific questions, sharpen your answers, and
              build the confidence to make your next interview count.
            </p>

            <button
              onClick={() => navigate("/interview/setup")}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#167C78] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#E3ECEB]"
            >
              <Play size={17} />
              Start a practice session
              <ArrowRight size={17} />
            </button>
          </div>

          {/* Practice highlight */}
          <div className="relative mt-8 flex max-w-sm items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur sm:absolute sm:bottom-9 sm:right-9 sm:mt-0">
            <div className="rounded-xl bg-[#A7CFCA]/20 p-3 text-[#A7CFCA]">
              <BrainCircuit size={27} />
            </div>

            <div>
              <p className="text-sm font-bold text-white">
                Personalized practice
              </p>

              <p className="mt-1 text-xs text-[#D5E1E0]">
                Practice around your career goals
              </p>
            </div>
          </div>
        </section>

        {/* Practice options and resume */}
        <section className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">

          {/* Practice options */}
          <div className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-6">

            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#203536]">
                  Choose your practice
                </h3>

                <p className="mt-1 text-sm text-[#667C7B]">
                  Pick an interview format and get started.
                </p>
              </div>

              <span className="rounded-xl bg-[#E3ECEB] p-3 text-[#167C78]">
                <ChartNoAxesCombined size={20} />
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              {/* Technical interview */}
              <button
                onClick={() =>
                  navigate("/interview/setup", {
                    state: { interviewType: "Technical" },
                  })
                }
                className="group flex items-center gap-4 rounded-xl border border-[#D5E1E0] p-4 text-left transition hover:border-[#167C78] hover:bg-[#F0F5F4]"
              >
                <span className="shrink-0 rounded-xl bg-[#E3ECEB] p-3 text-[#167C78] transition group-hover:bg-[#167C78] group-hover:text-white">
                  <Code2 size={23} />
                </span>

                <span className="min-w-0 flex-1">
                  <strong className="block text-sm text-[#203536]">
                    Technical interview
                  </strong>

                  <small className="mt-1 block text-xs leading-5 text-[#667C7B]">
                    Coding, concepts and problem solving
                  </small>
                </span>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-[#91A4A2] transition group-hover:translate-x-1 group-hover:text-[#167C78]"
                />
              </button>

              {/* HR interview */}
              <button
                onClick={() =>
                  navigate("/interview/setup", {
                    state: { interviewType: "HR" },
                  })
                }
                className="group flex items-center gap-4 rounded-xl border border-[#D5E1E0] p-4 text-left transition hover:border-[#167C78] hover:bg-[#F0F5F4]"
              >
                <span className="shrink-0 rounded-xl bg-[#E3ECEB] p-3 text-[#167C78] transition group-hover:bg-[#167C78] group-hover:text-white">
                  <MessagesSquare size={23} />
                </span>

                <span className="min-w-0 flex-1">
                  <strong className="block text-sm text-[#203536]">
                    HR interview
                  </strong>

                  <small className="mt-1 block text-xs leading-5 text-[#667C7B]">
                    Behavioral and communication skills
                  </small>
                </span>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-[#91A4A2] transition group-hover:translate-x-1 group-hover:text-[#167C78]"
                />
              </button>
            </div>

            <div className="mt-5 border-t border-[#D5E1E0] pt-5">
              <button
                onClick={() => navigate("/history")}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#167C78] transition hover:text-[#203536]"
              >
                View your interview history
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Resume section */}
          <div className="flex flex-col rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm sm:p-6">

            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-[#E3ECEB] p-3 text-[#167C78]">
                <FileText size={22} />
              </span>

              <div>
                <h3 className="font-extrabold text-[#203536]">
                  Make it personal
                </h3>

                <p className="mt-1 text-xs text-[#667C7B]">
                  Practice using your resume
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-[#667C7B]">
              Add your resume during interview setup to help INTERVIQ
              tailor practice questions to your experience, projects,
              and technical skills.
            </p>

            <div className="mt-5 rounded-xl bg-[#F0F5F4] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#203536]">
                <Sparkles size={16} className="text-[#167C78]" />
                Resume-based practice
              </div>

              <p className="mt-2 text-xs leading-5 text-[#667C7B]">
                Get interview questions related to your professional profile.
              </p>
            </div>

            <button
              onClick={() => navigate("/interview/setup")}
              className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-[#167C78] transition hover:text-[#203536]"
            >
              Add your resume
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* Bottom information */}
        <section className="rounded-2xl border border-[#D5E1E0] bg-[#E3ECEB]/60 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-white p-3 text-[#167C78]">
              <Target size={21} />
            </span>

            <div>
              <h3 className="font-bold text-[#203536]">
                Small improvements lead to big results
              </h3>

              <p className="mt-1 text-sm leading-6 text-[#667C7B]">
                Practice regularly, review your AI feedback, and work on
                improving one skill at a time.
              </p>
            </div>
          </div>
        </section>

      </div>
    </AppLayout>
  );
}
