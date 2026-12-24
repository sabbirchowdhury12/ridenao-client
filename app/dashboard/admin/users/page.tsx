"use client";

import Link from "next/link";
import DashboardIcon from "@/components/DashboardIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY, UserRole } from "@/lib/api";
import AdminDashboardNav from "@/components/AdminDashboardNav";
import SelectChevron from "@/components/SelectChevron";

type AdminUser = { id: string; name: string; email: string; role: UserRole; isBlocked: boolean; createdAt: string };
type UserStats = { totalUsers: number; customers: number; owners: number; admins: number; blocked: number };
type UserResult = { users: AdminUser[]; pagination: { page: number; total: number; totalPages: number }; stats: UserStats };
type RoleFilter = "ALL" | UserRole;
type StateFilter = "ALL" | "ACTIVE" | "BLOCKED";

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [stateFilter, setStateFilter] = useState<StateFilter>("ALL");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [data, setData] = useState<UserResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingRole, setPendingRole] = useState<{ id: string; role: UserRole } | null>(null);
  const [pendingBlock, setPendingBlock] = useState<AdminUser | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/admin/users")}`); return; }
    if (user.role !== "ADMIN") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "ADMIN") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<UserResult>>("/api/admin/users", { params: { search: search.trim() || undefined, role: roleFilter === "ALL" ? undefined : roleFilter, isBlocked: stateFilter === "ALL" ? undefined : String(stateFilter === "BLOCKED"), page, limit: 10 }, headers: { Authorization: `Bearer ${token}` } })
      .then(({ data: response }) => { if (active) { setData(response.data); setError(""); } })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason, "Could not load users.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isLoading, page, reload, roleFilter, search, stateFilter, user]);

  const refresh = () => { setLoading(true); setReload((value) => value + 1); };
  const confirmRole = async () => {
    if (!pendingRole) return;
    setSavingId(pendingRole.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.patch(`/api/admin/users/${pendingRole.id}/role`, { role: pendingRole.role }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("User role updated"); setPendingRole(null); refresh();
    } catch (reason) { toast.error(getApiError(reason, "Could not change user role.")); }
    finally { setSavingId(null); }
  };
  const confirmBlock = async () => {
    if (!pendingBlock) return;
    setSavingId(pendingBlock.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.patch(`/api/admin/users/${pendingBlock.id}/block`, { isBlocked: !pendingBlock.isBlocked }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(pendingBlock.isBlocked ? "User unblocked" : "User blocked"); setPendingBlock(null); refresh();
    } catch (reason) { toast.error(getApiError(reason, "Could not update user access.")); }
    finally { setSavingId(null); }
  };

  if (isLoading || !user || user.role !== "ADMIN") return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading user management…</p></main>;
  const cards = [{ label: "All users", value: data?.stats.totalUsers ?? 0 }, { label: "Customers", value: data?.stats.customers ?? 0 }, { label: "Owners", value: data?.stats.owners ?? 0 }, { label: "Blocked", value: data?.stats.blocked ?? 0 }];
  const selectClass = "min-h-10 appearance-none rounded-md border border-border bg-white px-3 pr-9 text-sm font-medium text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted";

  return (
    <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block">
        <p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Admin workspace</p>
        <nav aria-label="Admin dashboard" className="space-y-1">
          <Link href="/dashboard/admin" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Overview" />Overview</Link>
          <Link href="/dashboard/admin/users" aria-current="page" className="flex items-center gap-3 rounded-md bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary"><DashboardIcon name="Users" />Users</Link>
          <Link href="/dashboard/admin/bookings" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="All bookings" />All bookings</Link>
          <Link href="/dashboard/admin/payments" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Payments" />Payments</Link>
        </nav>
      </aside>
      <div className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <AdminDashboardNav active="/dashboard/admin/users" />
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">User management</h1>
            <p className="mt-1 text-sm text-muted">Search accounts and manage roles and access.</p>
          </div>
          <button type="button" onClick={() => { logout(); router.replace("/"); }} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none"><path d="M8 3.5H4.5v13H8m3-10 3.5 3.5L11 13.5M7 10h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Log out
          </button>
        </header>
        {loading ? <div aria-label="Loading user statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-md border border-border bg-surface" />)}</div> : error ? <p role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : <section aria-label="User statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <article key={card.label} className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm text-muted">{card.label}</p><p className="mt-2 text-2xl font-semibold text-foreground">{card.value}</p></article>)}</section>}
        <section className="overflow-hidden rounded-md border border-border bg-surface shadow-sm">
          <div className="border-b border-border p-5 sm:px-6">
            <h2 className="text-lg font-semibold text-foreground">Users</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_170px_160px]">
              <label className="grid gap-1 text-xs font-semibold text-slate-600">Search<input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); setLoading(true); }} placeholder="Name or email" className={`${selectClass} w-full`} /></label>
              <label className="grid gap-1 text-xs font-semibold text-slate-600">Role
                <span className="relative">
                  <select value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value as RoleFilter); setPage(1); setLoading(true); }} className={`${selectClass} w-full`}>
                    <option value="ALL">All roles</option>
                    <option value="CUSTOMER">Customer</option>
                    <option value="OWNER">Owner</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <SelectChevron />
                </span>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-slate-600">Access
                <span className="relative">
                  <select value={stateFilter} onChange={(event) => { setStateFilter(event.target.value as StateFilter); setPage(1); setLoading(true); }} className={`${selectClass} w-full`}>
                    <option value="ALL">Any status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                  <SelectChevron />
                </span>
              </label>
            </div>
          </div>
          {loading ? <div aria-label="Loading users" className="space-y-3 p-5">{[0, 1, 2, 3].map((item) => <div key={item} className="h-16 animate-pulse rounded-md bg-background" />)}</div> : error ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={refresh} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : !data?.users.length ? <div className="px-5 py-14 text-center"><h3 className="text-lg font-semibold text-foreground">No users found</h3><p className="mt-2 text-sm text-muted">Try a different search or filter.</p></div> : <div className="divide-y divide-border">{data.users.map((item) => <article key={item.id} className="p-5 sm:px-6"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0"><p className="truncate font-semibold text-foreground">{item.name} {item.id === user.id && <span className="text-xs font-medium text-muted">(you)</span>}</p><p className="truncate text-sm text-muted">{item.email}</p><p className="mt-1 text-xs text-muted">Joined {new Date(item.createdAt).toLocaleDateString()}</p></div><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.isBlocked ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>{item.isBlocked ? "Blocked" : "Active"}</span><label className="sr-only" htmlFor={`role-${item.id}`}>Role for {item.name}</label><span className="relative"><select id={`role-${item.id}`} disabled={item.id === user.id || savingId === item.id} value={item.role} onChange={(event) => setPendingRole({ id: item.id, role: event.target.value as UserRole })} className={`${selectClass} min-w-[130px]`}><option value="CUSTOMER">Customer</option><option value="OWNER">Owner</option><option value="ADMIN">Admin</option></select><SelectChevron /></span><button type="button" disabled={item.id === user.id || savingId === item.id} onClick={() => setPendingBlock(item)} className={`rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40 ${item.isBlocked ? "border-emerald-200 text-emerald-700" : "border-red-200 text-red-700"}`}>{item.isBlocked ? "Unblock" : "Block"}</button></div></div></article>)}</div>}
          {!loading && !error && data && data.pagination.totalPages > 1 && <nav aria-label="User pages" className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6"><span className="text-sm text-muted">Page {data.pagination.page} of {data.pagination.totalPages} · {data.pagination.total} users</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setPage((value) => value - 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={page >= data.pagination.totalPages} onClick={() => { setPage((value) => value + 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div></nav>}
        </section>
      </div>
      {pendingBlock && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="block-confirm-title" className="w-full max-w-md rounded-md bg-surface p-6 shadow-xl"><h2 id="block-confirm-title" className="text-lg font-semibold text-foreground">{pendingBlock.isBlocked ? "Unblock" : "Block"} {pendingBlock.name}?</h2><p className="mt-2 text-sm leading-6 text-muted">{pendingBlock.isBlocked ? "This account will regain access to sign in." : "This account will be prevented from signing in."}</p><div className="mt-5 flex justify-end gap-2"><button type="button" disabled={savingId === pendingBlock.id} onClick={() => setPendingBlock(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Cancel</button><button type="button" disabled={savingId === pendingBlock.id} onClick={() => void confirmBlock()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">{savingId === pendingBlock.id ? "Saving…" : "Confirm"}</button></div></section></div>}
      {pendingRole && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="role-confirm-title" className="w-full max-w-md rounded-md bg-surface p-6 shadow-xl"><h2 id="role-confirm-title" className="text-lg font-semibold text-foreground">Change user role?</h2><p className="mt-2 text-sm leading-6 text-muted">Change this account’s role to <strong>{pendingRole.role}</strong>? This changes the account’s available dashboard and permissions.</p><div className="mt-5 flex justify-end gap-2"><button type="button" disabled={savingId === pendingRole.id} onClick={() => setPendingRole(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Cancel</button><button type="button" disabled={savingId === pendingRole.id} onClick={() => void confirmRole()} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">{savingId === pendingRole.id ? "Saving…" : "Confirm role"}</button></div></section></div>}
    </main>
  );
}
