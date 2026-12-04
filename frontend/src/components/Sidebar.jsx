import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, BrainCircuit, History, Settings, LogOut, Sparkles } from "lucide-react";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/interview/setup", label: "Start interview", icon: BrainCircuit },
  { to: "/history", label: "Interview history", icon: History },
];

export default function Sidebar() {
  const navigate = useNavigate();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[258px] flex-col bg-[#171b32] px-5 py-6 text-white lg:flex">
      <button onClick={() => navigate("/")} className="mb-12 flex items-center gap-3 text-left">
        <img src="/interviq-logo.png" alt="INTERVIQ" className="h-11 w-11 rounded-xl object-contain" />
        <span className="font-['Manrope'] text-xl font-extrabold tracking-[.12em]">INTERVIQ</span>
      </button>
      <p className="mb-3 px-3 text-[10px] font-bold tracking-[.22em] text-slate-500">WORKSPACE</p>
      <nav className="space-y-2">
        {links.map(({to,label,icon:Icon,end}) => (
          <NavLink key={to} to={to} end={end} className={({isActive}) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-[#5143a0] text-white shadow-lg shadow-violet-950/30" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.05] p-4">
        <div className="mb-2 flex items-center gap-2 text-violet-300"><Sparkles size={16}/><span className="text-xs font-bold">INTERVIQ PRO TIP</span></div>
        <p className="text-xs leading-5 text-slate-400">Practice a little every day. Consistency builds interview confidence.</p>
      </div>
      <div className="mt-5 border-t border-white/10 pt-4">
        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><Settings size={18}/> Settings</button>
        <button onClick={() => navigate("/login")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><LogOut size={18}/> Sign out</button>
      </div>
    </aside>
  );
}
