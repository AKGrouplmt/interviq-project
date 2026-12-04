export default function StatCard({ title, value, caption, icon: Icon, tone = "violet" }) {
  const tones = { violet: "bg-violet-100 text-violet-700", blue: "bg-sky-100 text-sky-700", amber: "bg-amber-100 text-amber-700", green: "bg-emerald-100 text-emerald-700" };
  return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(27,31,59,.04)]">
    <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{title}</p><span className={`rounded-xl p-2.5 ${tones[tone]}`}><Icon size={19}/></span></div>
    <p className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-tight text-[#20233a]">{value}</p><p className="mt-1 text-xs text-slate-400">{caption}</p>
  </div>;
}
