import { useNavigate } from "react-router-dom";
import { ArrowRight, BrainCircuit, Trophy, Clock3, Target, Code2, MessagesSquare, FileText, Sparkles, Play, ChevronRight } from "lucide-react";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  const navigate = useNavigate();
  return <AppLayout title="Your dashboard" subtitle="A clearer path to your next career opportunity">
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Interviews completed" value="0" caption="Your practice journey starts here" icon={BrainCircuit}/>
      <StatCard title="Average score" value="—" caption="Scores appear after evaluation" icon={Trophy} tone="amber"/>
      <StatCard title="Practice time" value="0 min" caption="Time spent learning" icon={Clock3} tone="blue"/>
      <StatCard title="Skills to improve" value="—" caption="Personalized insights coming soon" icon={Target} tone="green"/>
    </section>
    <section className="relative mt-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#24264b] via-[#393274] to-[#5a4db0] p-7 text-white shadow-xl shadow-violet-200/60 sm:p-10">
      <div className="pointer-events-none absolute -right-12 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[.06]"/><div className="pointer-events-none absolute -bottom-32 right-36 h-64 w-64 rounded-full bg-violet-300/10 blur-2xl"/>
      <div className="relative max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-[.16em] text-violet-100"><Sparkles size={13}/> YOUR AI INTERVIEW COACH</span>
        <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold leading-tight sm:text-5xl">Show up prepared.<br/><span className="text-violet-200">Stand out confidently.</span></h2>
        <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">Practice role-specific questions, sharpen your answers, and build the confidence to make your next interview count.</p>
        <button onClick={() => navigate("/interview/setup")} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#40347f] shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50">Start a practice session <ArrowRight size={17}/></button>
      </div>
      <div className="relative mt-8 flex max-w-md items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur sm:absolute sm:bottom-9 sm:right-9 sm:mt-0 sm:w-64">
        <div className="rounded-xl bg-white/15 p-3"><BrainCircuit size={28}/></div><div><p className="text-sm font-bold">Personalized practice</p><p className="mt-1 text-xs text-indigo-100">Built around your career goals</p></div>
      </div>
    </section>
    <section className="mt-8 grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(27,31,59,.04)]">
        <div className="flex items-center justify-between"><div><h3 className="font-['Manrope'] text-lg font-extrabold">Choose your practice</h3><p className="mt-1 text-sm text-slate-500">Pick a format and get started.</p></div><span className="rounded-lg bg-violet-50 p-2 text-[#5143a0]"><Play size={17}/></span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button onClick={() => navigate("/interview/setup",{state:{interviewType:"Technical"}})} className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-violet-300 hover:bg-violet-50/50"><span className="rounded-xl bg-sky-100 p-3 text-sky-700"><Code2 size={22}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">Technical interview</strong><small className="mt-1 block text-xs text-slate-500">Coding, concepts and problem solving</small></span><ChevronRight size={17} className="text-slate-400 group-hover:text-violet-700"/></button>
          <button onClick={() => navigate("/interview/setup",{state:{interviewType:"HR"}})} className="group flex items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-violet-300 hover:bg-violet-50/50"><span className="rounded-xl bg-amber-100 p-3 text-amber-700"><MessagesSquare size={22}/></span><span className="min-w-0 flex-1"><strong className="block text-sm">HR interview</strong><small className="mt-1 block text-xs text-slate-500">Behavioral and communication skills</small></span><ChevronRight size={17} className="text-slate-400 group-hover:text-violet-700"/></button>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(27,31,59,.04)]">
        <div className="flex items-center gap-3"><span className="rounded-xl bg-emerald-100 p-3 text-emerald-700"><FileText size={21}/></span><div><h3 className="font-['Manrope'] font-extrabold">Make it personal</h3><p className="text-xs text-slate-500">Start with your resume</p></div></div>
        <p className="mt-4 text-sm leading-6 text-slate-500">Add your resume during interview setup to help tailor practice to your experience and skills.</p>
        <button onClick={() => navigate("/interview/setup")} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#5143a0] hover:text-[#30266d]">Add your resume <ArrowRight size={16}/></button>
      </div>
    </section>
  </AppLayout>;
}
