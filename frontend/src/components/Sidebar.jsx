
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BrainCircuit,
  History,
  Settings,
  LogOut,
  Sparkles,
  UserRound,
} from "lucide-react";

const links = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Start interview",
    path: "/interview/setup",
    icon: BrainCircuit,
  },
  {
    name: "Interview history",
    path: "/history",
    icon: History,
  },
  {
    name: "My Profile",
    path: "/profile",
    icon: UserRound,
  },
  {
    name: "Edit Profile",
    path: "/profile/setup",
    icon: UserRound,
  },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-[258px] flex-col overflow-y-auto border-r border-[#D5E1E0] bg-white px-5 py-6 lg:flex">
      {/* Logo */}
      <button
        onClick={() => navigate("/")}
        className="mb-10 flex items-center gap-3 text-left"
      >
        <img
          src="/interviq-logo.png"
          alt="INTERVIQ"
          className="h-30 w-30 ml-6 my-0 rounded-xl object-contain"
        />
      </button>

      {/* Navigation */}
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91A4A2]">
        Workspace
      </p>

      <nav className="flex flex-col gap-2">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#167C78] text-white shadow-md shadow-[#167C78]/15"
                    : "text-[#667C7B] hover:bg-[#E3ECEB] hover:text-[#203536]"
                }`
              }
            >
              <Icon size={19} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto">
        {/* Settings */}
        <button
          className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#667C7B] transition hover:bg-[#E3ECEB] hover:text-[#203536]"
        >
          <Settings size={19} />
          Settings
        </button>

        {/* Log out */}
        <button
          onClick={() => navigate("/login")}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#667C7B] transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={19} />
          Log out
        </button>

        {/* Footer */}
        <div className="mt-5 rounded-2xl bg-[#E3ECEB] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#167C78]">
            <Sparkles size={17} />
            <span className="text-xs font-bold">INTERVIQ AI</span>
          </div>
          <p className="text-xs leading-relaxed text-[#667C7B]">
            Practice smarter. Build confidence. Get interview-ready.
          </p>
        </div>
      </div>
    </aside>
  );
}
