
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  FileText,
  ChartNoAxesCombined,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  MessageSquare,
  Target,
} from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-powered interviews",
    description:
      "Practice with AI-generated interview questions tailored to your selected role and experience.",
  },
  {
    icon: MessageSquare,
    title: "Smart answer evaluation",
    description:
      "Receive feedback on your answers and discover areas where you can improve.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Performance insights",
    description:
      "Review your interview performance and track your preparation journey.",
  },
  {
    icon: FileText,
    title: "Resume-based practice",
    description:
      "Use your resume to make your interview preparation more relevant to your experience.",
  },
  {
    icon: Target,
    title: "Technical and HR practice",
    description:
      "Prepare for technical questions, behavioral questions and communication challenges.",
  },
  {
    icon: ShieldCheck,
    title: "Private practice environment",
    description:
      "Build confidence through a personal interview preparation experience.",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your interview",
    description:
      "Select your target role, experience level and interview type.",
  },
  {
    number: "02",
    title: "Practice with AI",
    description:
      "Answer interview questions and challenge yourself in a realistic practice session.",
  },
  {
    number: "03",
    title: "Review your feedback",
    description:
      "Understand your performance and identify what to improve next.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F0F5F4] text-[#203536]">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#D5E1E0] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/interviq-logo.png"
              alt="INTERVIQ"
              className="padding-5h-40 w-40 rounded-xl object-contain"
            />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#667C7B] md:flex">
            <a href="#features" className="transition hover:text-[#167C78]">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-[#167C78]">
              How it works
            </a>
            <a href="#about" className="transition hover:text-[#167C78]">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-[#203536] transition hover:bg-[#E3ECEB] sm:block"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#167C78] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-[#167C78]/15 transition hover:-translate-y-0.5 hover:bg-[#126B67]"
            >
              Get started
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="relative px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28">
          <div className="pointer-events-none absolute -right-40 -top-28 h-96 w-96 rounded-full bg-[#A7CFCA]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-32 h-80 w-80 rounded-full bg-[#E3ECEB] blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A7CFCA] bg-white px-4 py-2 text-xs font-bold tracking-wide text-[#167C78]">
                <Sparkles size={15} />
                YOUR PERSONAL AI INTERVIEW COACH
              </span>

              <h2 className="mt-7 max-w-2xl font-['Manrope'] text-4xl font-extrabold leading-[1.13] tracking-tight sm:text-6xl">
                Prepare smarter.
                <br />
                <span className="text-[#167C78]">
                  Interview better.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-base leading-8 text-[#667C7B] sm:text-lg">
                Take control of your interview preparation with AI-powered
                practice, personalized questions and meaningful feedback.
                Build your confidence one answer at a time.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#167C78] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#167C78]/20 transition hover:-translate-y-1 hover:bg-[#126B67]"
                >
                  Start practising
                  <ArrowRight size={18} />
                </Link>

                <a
                  href="#how-it-works"
                  className="rounded-xl border border-[#D5E1E0] bg-white px-6 py-4 text-sm font-bold text-[#203536] transition hover:border-[#167C78] hover:bg-[#E3ECEB]"
                >
                  Explore how it works
                </a>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#667C7B]">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#167C78]" />
                  AI-powered practice
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#167C78]" />
                  Instant feedback
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-5 rounded-[40px] bg-[#A7CFCA]/30 blur-2xl" />

              <div className="relative rounded-[30px] border border-[#D5E1E0] bg-white p-6 shadow-2xl shadow-[#203536]/10 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#167C78]">
                      INTERVIQ AI
                    </p>
                    <h3 className="mt-2 font-['Manrope'] text-xl font-extrabold">
                      Interview practice
                    </h3>
                  </div>

                  <span className="rounded-2xl bg-[#E3ECEB] p-3 text-[#167C78]">
                    <BrainCircuit size={25} />
                  </span>
                </div>

                <div className="mt-8 rounded-2xl bg-[#F0F5F4] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#667C7B]">
                      SAMPLE INTERVIEW QUESTION
                    </span>
                    <span className="rounded-full bg-[#A7CFCA]/50 px-3 py-1 text-[10px] font-bold text-[#167C78]">
                      TECHNICAL
                    </span>
                  </div>

                  <p className="mt-4 font-['Manrope'] text-lg font-bold leading-relaxed">
                    Can you explain the difference between Python lists and
                    tuples?
                  </p>

                  <div className="mt-6 rounded-xl border border-[#D5E1E0] bg-white p-4">
                    <p className="text-xs font-semibold text-[#91A4A2]">
                      YOUR ANSWER
                    </p>
                    <div className="mt-3 space-y-2">
                      <div className="h-2 w-full rounded-full bg-[#E3ECEB]" />
                      <div className="h-2 w-5/6 rounded-full bg-[#E3ECEB]" />
                      <div className="h-2 w-2/3 rounded-full bg-[#E3ECEB]" />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-[#667C7B]">
                      Practice at your own pace
                    </span>
                    <span className="rounded-lg bg-[#167C78] px-4 py-2 text-xs font-bold text-white">
                      AI Practice
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#E3ECEB] p-4">
                  <span className="rounded-lg bg-white p-2 text-[#167C78]">
                    <Sparkles size={19} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#203536]">
                      Learn and improve
                    </p>
                    <p className="mt-1 text-xs text-[#667C7B]">
                      Every practice session moves you forward.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 bg-white px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-[#167C78]">
                WHY INTERVIQ
              </span>
              <h2 className="mt-4 font-['Manrope'] text-3xl font-extrabold sm:text-4xl">
                Everything you need to prepare
              </h2>
              <p className="mt-4 leading-7 text-[#667C7B]">
                A smarter way to practise, evaluate your answers and become
                more confident before your next interview.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-[#D5E1E0] bg-[#F0F5F4] p-6 transition duration-200 hover:-translate-y-1 hover:border-[#A7CFCA] hover:shadow-lg"
                  >
                    <span className="inline-flex rounded-xl bg-[#E3ECEB] p-3 text-[#167C78]">
                      <Icon size={23} />
                    </span>

                    <h3 className="mt-5 font-['Manrope'] text-lg font-extrabold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#667C7B]">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-[#167C78]">
                SIMPLE PROCESS
              </span>
              <h2 className="mt-4 font-['Manrope'] text-3xl font-extrabold sm:text-4xl">
                How INTERVIQ works
              </h2>
              <p className="mt-4 text-[#667C7B]">
                Get started with three simple steps.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-[#D5E1E0] bg-white p-7 shadow-sm"
                >
                  <span className="font-['Manrope'] text-4xl font-extrabold text-[#A7CFCA]">
                    {step.number}
                  </span>
                  <h3 className="mt-5 font-['Manrope'] text-xl font-extrabold">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#667C7B]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About / CTA */}
        <section id="about" className="scroll-mt-24 px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-gradient-to-br from-[#167C78] to-[#203536] px-7 py-14 text-center text-white sm:px-14 sm:py-20">
            <Sparkles className="mx-auto text-[#A7CFCA]" size={32} />

            <h2 className="mx-auto mt-5 max-w-2xl font-['Manrope'] text-3xl font-extrabold sm:text-5xl">
              Your next opportunity starts with preparation.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Start practising with INTERVIQ and take another step toward
              becoming interview-ready.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-bold text-[#167C78] transition hover:-translate-y-1 hover:bg-[#E3ECEB]"
            >
              Create your account
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D5E1E0] bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/interviq-logo.png"
              alt="INTERVIQ"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <span className="font-['Manrope'] font-extrabold">
              INTERVIQ
            </span>
          </Link>

          <p className="text-center text-xs text-[#667C7B]">
            © {new Date().getFullYear()} INTERVIQ. AI-powered interview practice.
          </p>

          <div className="flex gap-5 text-sm font-semibold text-[#667C7B]">
            <Link to="/login" className="hover:text-[#167C78]">
              Login
            </Link>
            <Link to="/register" className="hover:text-[#167C78]">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
