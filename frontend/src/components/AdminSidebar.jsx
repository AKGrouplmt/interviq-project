
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  LogOut,
  ShieldCheck,
  ClipboardList
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const links = [
  {
    to: "/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard
  },
  {
    to: "/admin/users",
    label: "User Management",
    icon: Users
  },
  {
    to: "/admin/interviews",
    label: "Interview Management",
    icon: ClipboardList
  }
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const linkStyles = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-[#167C78] text-white shadow-sm"
        : "text-[#B7C9C7] hover:bg-white/10 hover:text-white"
    }`;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[258px] flex-col border-r border-[#D5E1E0] bg-[#203536] px-5 py-6 text-white lg:flex">

        {/* Logo */}
        <div className="mb-12 flex items-center gap-3">
          <img
            src="/interviq-logo.png"
            alt="INTERVIQ"
            className="h-24 w-40 rounded-xl bg-white object-contain p-1"
          />
        </div>

        {/* Admin Label */}
        <div className="mb-4 flex items-center gap-2 px-3 text-xs font-bold tracking-widest text-[#A7CFCA]">
          <ShieldCheck size={16} />
          ADMIN PANEL
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={linkStyles}
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="mt-auto border-t border-white/15 pt-5">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#B7C9C7] transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 lg:hidden">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#167C78] text-white"
                  : "border border-[#D5E1E0] bg-white text-[#203536] hover:bg-[#E3ECEB]"
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-[#D5E1E0] bg-white px-3 py-2 text-sm font-semibold text-[#203536] transition hover:bg-[#E3ECEB]"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </>
  );
}
