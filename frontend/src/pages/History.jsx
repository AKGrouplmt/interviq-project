import { Clock3, History as HistoryIcon, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/AppLayout";

export default function History() {
  const navigate = useNavigate();
  return <AppLayout title="Interview history" subtitle="Review your practice sessions and track your progress.">
    <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-[0_8px_30px_rgba(27,31,59,.04)]">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-[#5143a0]"><HistoryIcon size={28}/></div>
      <h2 className="mt-5 font-['Manrope'] text-xl font-extrabold">Your story starts with one interview</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">You haven’t completed any practice sessions yet. Your completed interviews will appear here once history is connected to the backend.</p>
      <button onClick={()=>navigate("/interview/setup")} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#5143a0] px-5 py-3 text-sm font-bold text-white">Start your first interview <ArrowRight size={16}/></button>
      <div className="mt-8 inline-flex items-center gap-2 text-xs text-slate-400"><Clock3 size={14}/> Interview history will be saved here.</div>
    </div>
  </AppLayout>;
}
