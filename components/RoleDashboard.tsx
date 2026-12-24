"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY, UserRole } from "@/lib/api";
import OwnerDashboardNav from "@/components/OwnerDashboardNav";
import AdminDashboardNav from "@/components/AdminDashboardNav";

type DashboardRole = "customer" | "owner" | "admin";
type DashboardStats = Record<string, unknown>;

const dashboardContent: Record<DashboardRole, {
  apiRole: UserRole;
  label: string;
  heading: string;
  description: string;
  menu: string[];
  statsEndpoint: string;
  action: { label: string; href: string };
}> = {
  customer: {
    apiRole: "CUSTOMER",
    label: "Customer",
    heading: "Your next trip starts here.",
    description: "Browse cars and keep your upcoming and past bookings in one place.",
    menu: ["Overview", "My bookings", "Find a car"],
    statsEndpoint: "/api/dashboard/customer",
    action: { label: "Browse available cars", href: "/cars" },
  },
  owner: {
    apiRole: "OWNER",
    label: "Owner",
    heading: "Manage your rental cars.",
    description: "Keep your listings organized and review customer booking requests.",
    menu: ["Overview", "My cars", "Booking requests"],
    statsEndpoint: "/api/dashboard/owner",
    action: { label: "Manage my cars", href: "/dashboard/owner/cars" },
  },
  admin: {
    apiRole: "ADMIN",
    label: "Admin",
    heading: "Platform overview.",
    description: "Review users, payments, and the health of the RideNao marketplace.",
    menu: ["Overview", "Users", "All bookings", "Payments"],
    statsEndpoint: "/api/admin/stats",
    action: { label: "Manage users", href: "/dashboard/admin/users" },
  },
};

function DashboardIcon({ name }: { name: string }) {
  const common = "size-5";
  if (name === "My bookings" || name === "Booking requests" || name === "All bookings") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 3v4m8-4v4M4 10h16m-11 4h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  }
  if (name === "My cars" || name === "Find a car") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="m3 14 1.5-5a2 2 0 0 1 1.9-1.4h11.2A2 2 0 0 1 19.5 9L21 14v4h-2v-1H5v1H3v-4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M4 13h16" stroke="currentColor" strokeWidth="1.6" /><circle cx="6.5" cy="14.5" r="1" fill="currentColor" /><circle cx="17.5" cy="14.5" r="1" fill="currentColor" /></svg>;
  }
  if (name === "Users") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4a4.8 4.8 0 0 1 4.8 4.8V19H3.5Zm11-13a3 3 0 0 1 0 5.8m2 2.2a4.7 4.7 0 0 1 3.8 4.6v.4h-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

function getStatCards(role: DashboardRole, data: DashboardStats) {
  if (role === "customer") {
    return [
      { label: "Total bookings", value: data.totalBookings },
      { label: "Pending", value: data.pendingBookings },
      { label: "Completed", value: data.completedBookings },
      { label: "Total paid", value: `৳${Number(data.totalPaid ?? 0).toLocaleString()}` },
    ];
  }
  if (role === "owner") {
    const cars = (data.cars ?? {}) as Record<string, unknown>;
    const bookings = (data.bookings ?? {}) as Record<string, unknown>;
    return [
      { label: "Total cars", value: cars.total },
      { label: "Pending requests", value: bookings.paid },
      { label: "Total earnings", value: `৳${Number(data.totalEarnings ?? 0).toLocaleString()}` },
      { label: "Active listings", value: cars.active },
    ];
  }
  const users = (data.users ?? {}) as Record<string, unknown>;
  const cars = (data.cars ?? {}) as Record<string, unknown>;
  const bookings = (data.bookings ?? {}) as Record<string, unknown>;
  const revenue = (data.revenue ?? {}) as Record<string, unknown>;
  return [
    { label: "Total users", value: users.total },
    { label: "Total cars", value: cars.total },
    { label: "Total bookings", value: bookings.total },
    { label: "Revenue", value: `৳${Number(revenue.totalRevenue ?? 0).toLocaleString()}` },
  ];
}

export default function RoleDashboard({ role }: { role: DashboardRole }) {
  const content = dashboardContent[role];
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsError, setStatsError] = useState("");
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?returnTo=${encodeURIComponent(`/dashboard/${role}`)}`);
      return;
    }
    if (user.role !== content.apiRole) {
      router.replace(dashboardPath(user.role));
      return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let isCurrent = true;
    api
      .get<ApiEnvelope<DashboardStats>>(content.statsEndpoint, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => {
        if (isCurrent) setStats(data.data);
      })
      .catch((error: unknown) => {
        if (isCurrent) setStatsError(getApiError(error, "Could not load dashboard stats."));
      })
      .finally(() => {
        if (isCurrent) setIsStatsLoading(false);
      });

    return () => { isCurrent = false; };
  }, [content.apiRole, content.statsEndpoint, isLoading, role, router, user]);

  if (isLoading || !user || user.role !== content.apiRole) {
    return <main className="flex flex-1 items-center justify-center bg-background px-4"><p className="text-sm text-muted">Loading your dashboard…</p></main>;
  }

  const cards = stats ? getStatCards(role, stats) : [];
  return (
    <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block">
        <p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{content.label} workspace</p>
        <nav aria-label={`${content.label} dashboard`} className="space-y-1">
          {content.menu.map((item, index) => {
            const href = role === "customer" && item === "My bookings"
              ? "/dashboard/customer/bookings"
              : role === "customer" && item === "Find a car"
                ? "/cars"
                : role === "owner" && item === "Booking requests"
                  ? "/dashboard/owner/bookings"
                : role === "owner" && item === "My cars"
                  ? "/dashboard/owner/cars"
                : role === "admin" && item === "Users"
                  ? "/dashboard/admin/users"
                : role === "admin" && item === "All bookings"
                  ? "/dashboard/admin/bookings"
                : role === "admin" && item === "Payments"
                  ? "/dashboard/admin/payments"
                : role === "admin" && item === "Overview"
                  ? "/dashboard/admin"
                : role === "customer"
                  ? "/dashboard/customer"
                  : undefined;
            const className = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${index === 0 ? "bg-red-50 text-primary" : "text-slate-600"}`;
            return href ? <Link key={item} href={href} className={className}><DashboardIcon name={item} />{item}</Link> : <div key={item} className={className}><DashboardIcon name={item} />{item}</div>;
          })}
        </nav>
      </aside>

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {role === "customer" && <nav aria-label="Customer dashboard" className="mb-5 flex gap-2 overflow-x-auto md:hidden"><Link href="/dashboard/customer" aria-current="page" className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-primary">Overview</Link><Link href="/dashboard/customer/bookings" className="shrink-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-slate-600">My bookings</Link><Link href="/cars" className="shrink-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-slate-600">Find a car</Link></nav>}
        {role === "owner" && <OwnerDashboardNav active="/dashboard/owner" />}
        {role === "admin" && <AdminDashboardNav active="/dashboard/admin" />}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted">RideNao / {content.label}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Overview</h1>
            <p className="mt-1 text-sm text-muted">Welcome, {user.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-primary/15 bg-red-50 px-3 py-1.5 text-xs font-semibold text-primary">{content.label} account</span>
            <button
              type="button"
              onClick={() => { logout(); router.replace("/"); }}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-background"
            >
              Log out
            </button>
          </div>
        </div>

        {isStatsLoading ? (
          <div aria-label="Loading dashboard statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />)}
          </div>
        ) : statsError ? (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{statsError}</p>
        ) : (
          <section aria-label={`${content.label} statistics`} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <article key={card.label} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                <p className="text-sm font-medium text-muted">{card.label}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{String(card.value ?? 0)}</p>
              </article>
            ))}
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">{content.heading}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">{content.description}</p>
          <Link href={content.action.href} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {content.action.label}
          </Link>
        </section>
      </div>
    </main>
  );
}

