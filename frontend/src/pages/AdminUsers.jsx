
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/api/admin/users");
      setUsers(data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function toggleStatus(user) {
    const nextStatus = !user.is_active;

    setUpdatingId(user.id);
    setError("");
    setMessage("");

    try {
      const { data } = await api.patch(
        `/api/admin/users/${user.id}/status`,
        { is_active: nextStatus }
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? data.user : item
        )
      );

      setMessage(data.message);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update user status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchText) ||
        (user.email || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && user.is_active) ||
        (filter === "inactive" && !user.is_active);

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  const activeCount = users.filter(
    (user) => user.is_active
  ).length;

  const inactiveCount = users.length - activeCount;

  return (
    <div className="min-h-screen bg-[#F0F5F4] text-[#203536]">
      <AdminSidebar />

      <main className="min-h-screen p-5 sm:p-8 lg:ml-[258px]">
        <div className="mx-auto max-w-7xl">

          {/* Page Header */}
          <header className="mb-8 border-b border-[#D5E1E0] pb-6">
            <p className="text-xs font-bold tracking-[.2em] text-[#167C78]">
              ADMINISTRATION
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#203536]">
              User Management
            </h1>

            <p className="mt-2 text-sm text-[#667C7B]">
              View, monitor and manage registered INTERVIQ users.
            </p>
          </header>

          {/* Statistics */}
          <section className="mb-7 grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Users"
              value={users.length}
              icon={Users}
            />

            <StatCard
              title="Active Users"
              value={activeCount}
              icon={UserCheck}
            />

            <StatCard
              title="Inactive Users"
              value={inactiveCount}
              icon={UserX}
            />
          </section>

          {/* User Management Table */}
          <section className="rounded-2xl border border-[#D5E1E0] bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#203536]">
                  Registered Users
                </h2>

                <p className="mt-1 text-sm text-[#667C7B]">
                  Search and manage user accounts.
                </p>
              </div>

              <span className="rounded-full bg-[#E3ECEB] px-3 py-1.5 text-xs font-semibold text-[#167C78]">
                {users.length} Total Accounts
              </span>
            </div>

            {/* Search and Filters */}
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829492]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full rounded-xl border border-[#D5E1E0] bg-[#F8FAF9] py-3 pl-10 pr-4 text-sm text-[#203536] outline-none transition focus:border-[#167C78] focus:ring-2 focus:ring-[#167C78]/10"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-xl border border-[#D5E1E0] bg-white px-3 py-3 text-sm text-[#405756] outline-none focus:border-[#167C78]"
                >
                  <option value="all">All users</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <button
                  onClick={loadUsers}
                  disabled={loading}
                  className="rounded-xl border border-[#D5E1E0] bg-white px-4 text-[#315453] transition hover:bg-[#E3ECEB] disabled:opacity-50"
                  title="Refresh users"
                >
                  <RefreshCw
                    size={18}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>
            </div>

            {/* Messages */}
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-4 rounded-xl border border-[#CDE3DE] bg-[#E8F3F0] p-3 text-sm text-[#167C78]">
                {message}
              </div>
            )}

            {/* Loading and Empty States */}
            {loading ? (
              <p className="py-12 text-center text-sm text-[#667C7B]">
                Loading users...
              </p>
            ) : filteredUsers.length === 0 ? (
              <div className="py-12 text-center">
                <Users
                  size={32}
                  className="mx-auto mb-3 text-[#A7CFCA]"
                />

                <p className="font-semibold text-[#405756]">
                  No users found
                </p>

                <p className="mt-1 text-sm text-[#829492]">
                  Try changing your search or filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">

                  <thead>
                    <tr className="border-b border-[#D5E1E0] bg-[#F8FAF9] text-xs uppercase tracking-wider text-[#667C7B]">
                      <th className="px-4 py-4">User</th>
                      <th className="px-4 py-4">Role</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-[#EDF1F0] transition hover:bg-[#F8FAF9] last:border-0"
                      >
                        <td className="px-4 py-4">
                          <div className="font-semibold text-[#203536]">
                            {user.name}
                          </div>

                          <div className="mt-1 text-xs text-[#829492]">
                            {user.email}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E3ECEB] px-3 py-1.5 text-xs font-semibold text-[#167C78]">
                            {user.role === "admin" && (
                              <ShieldCheck size={13} />
                            )}
                            {user.role}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              user.is_active
                                ? "bg-[#E3F2EC] text-[#167C78]"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {user.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-right">
                          {user.role === "user" ? (
                            <button
                              onClick={() => toggleStatus(user)}
                              disabled={updatingId === user.id}
                              className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                user.is_active
                                  ? "bg-red-50 text-red-700 hover:bg-red-100"
                                  : "bg-[#E3F2EC] text-[#167C78] hover:bg-[#D4EAE2]"
                              }`}
                            >
                              {updatingId === user.id
                                ? "Updating..."
                                : user.is_active
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          ) : (
                            <span className="text-xs text-[#829492]">
                              Protected
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="mt-5 border-t border-[#D5E1E0] pt-4 text-xs text-[#829492]">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-[#D5E1E0] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#667C7B]">
          {title}
        </p>

        <span className="rounded-xl bg-[#E3ECEB] p-3">
          <Icon size={21} className="text-[#167C78]" />
        </span>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#203536]">
        {value}
      </p>
    </article>
  );
}
