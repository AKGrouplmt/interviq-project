
import { Bell, Search, Menu } from "lucide-react";

export default function Navbar({
  title = "Overview",
  subtitle = "Your personal interview preparation space",
}) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#D5E1E0] bg-[#F0F5F4] px-4 py-4 sm:px-7">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          className="rounded-xl p-2 text-[#667C7B] transition hover:bg-[#E3ECEB] lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#167C78]">
            Good to see you
          </p>

          <h1 className="mt-1 truncate font-['Manrope'] text-xl font-extrabold text-[#203536] sm:text-2xl">
            {title}
          </h1>

          <p className="mt-1 hidden text-sm text-[#667C7B] sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-[#D5E1E0] bg-white px-3 py-2.5 md:flex">
          <Search size={17} className="text-[#91A4A2]" />
          <input
            type="text"
            placeholder="Search..."
            className="w-32 border-none bg-transparent text-sm text-[#203536] outline-none placeholder:text-[#91A4A2] lg:w-44"
          />
        </div>

        {/* Notifications */}
        <button
          className="relative rounded-xl border border-[#D5E1E0] bg-white p-2.5 text-[#667C7B] transition hover:bg-[#E3ECEB] hover:text-[#167C78]"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        {/* Profile avatar */}
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#167C78] font-bold text-white shadow-sm">
          U
        </div>
      </div>
    </header>
  );
}
