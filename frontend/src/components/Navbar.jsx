import { Bell, Search, Menu } from "lucide-react";

export default function Navbar({ title = "Overview", subtitle = "Your personal interview preparation space" }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-[#5143a0] lg:hidden"><Menu size={20}/></div>
        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8278bb]">Good to see you</p><h1 className="font-['Manrope'] text-2xl font-extrabold tracking-tight text-[#20233a]">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-400 sm:flex"><Search size={16}/><input aria-label="Search" placeholder="Search anything..." className="w-36 bg-transparent text-sm outline-none placeholder:text-slate-400"/></div>
        <button aria-label="Notifications" className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:bg-slate-50"><Bell size={18}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-500"/></button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7768d8] to-[#40347f] text-sm font-bold text-white shadow-md shadow-violet-200">U</div>
      </div>
    </header>
  );
}
