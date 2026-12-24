"use client";

import Link from "next/link";
import DashboardIcon from "@/components/DashboardIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY } from "@/lib/api";
import AdminDashboardNav from "@/components/AdminDashboardNav";
import SelectChevron from "@/components/SelectChevron";

type Status = "PENDING" | "PAID" | "APPROVED" | "PICKED_UP" | "RETURNED" | "COMPLETED" | "CANCELLED" | "EXPIRED";
type AdminBooking = { id: string; startDate: string; endDate: string; pickupTime?: string | null; returnTime?: string | null; pickupLocation?: string | null; dropoffLocation?: string | null; totalPrice: number; status: Status; refundAmount: number | null; refundStatus: string | null; cancelReason: string | null; createdAt: string; car: { id: string; name: string; brand: string; registrationNumber: string; location: string }; customer: { id: string; name: string; email: string }; payments: { id: string; status: string; amount: number; currency: string }[] };
type Result = { bookings: AdminBooking[]; pagination: { page: number; total: number; totalPages: number }; stats: { total: number; pending: number; paid: number; inProgress: number; completed: number; cancelled: number } };
const statuses = ["ALL", "PENDING", "PAID", "APPROVED", "PICKED_UP", "RETURNED", "COMPLETED", "CANCELLED", "EXPIRED"] as const;
const money = (value: number) => `৳${value.toLocaleString()}`;
const date = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export default function AdminBookingsPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("ALL");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/admin/bookings")}`); return; }
    if (user.role !== "ADMIN") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "ADMIN") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<Result>>("/api/bookings/admin/all", { params: { search: search.trim() || undefined, status: status === "ALL" ? undefined : status, page, limit: 10 }, headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { if (active) { setResult(data.data); setError(""); } })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason, "Could not load bookings.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isLoading, page, reload, search, status, user]);

  if (isLoading || !user || user.role !== "ADMIN") return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading all bookings…</p></main>;
  const cards = [{ label: "All bookings", value: result?.stats.total ?? 0 }, { label: "Pending payment", value: result?.stats.pending ?? 0 }, { label: "Paid", value: result?.stats.paid ?? 0 }, { label: "In progress", value: result?.stats.inProgress ?? 0 }, { label: "Completed", value: result?.stats.completed ?? 0 }, { label: "Cancelled / expired", value: result?.stats.cancelled ?? 0 }];
  const controlClass = "min-h-10 rounded-md border border-border bg-white px-3 text-sm text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15";
  const selectClass = `${controlClass} w-full appearance-none pr-9`;
  const retry = () => { setLoading(true); setReload((value) => value + 1); };

  return <main className="flex min-h-[calc(100vh-9rei)] flex-1 bg-background"><aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block"><p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14ei] text-muted">Admin workspace</p><nav aria-label="Admin dashboard" className="space-y-1"><Link href="/dashboard/admin" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Overview" />Overview</Link><Link href="/dashboard/admin/users" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Users" />Users</Link><Link href="/dashboard/admin/bookings" aria-current="page" className="flex items-center gap-3 rounded-md bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary"><DashboardIcon name="All bookings" />All bookings</Link><Link href="/dashboard/admin/payments" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Payments" />Payments</Link></nav></aside><div className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10"><AdminDashboardNav active="/dashboard/admin/bookings" /><header className="mb-7 flex flex-wrap items-center justify-between gap-3"><div><h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">All bookings</h1><p className="mt-1 text-sm text-muted">Review bookings across customers and vehicle owners.</p></div><div className="flex items-center gap-3"><button type="button" onClick={() => { logout(); router.replace("/"); }} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none"><path d="M8 3.5H4.5v13H8m3-10 3.5 3.5L11 13.5M7 10h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Log out</button></div></header>
    {loading ? <div aria-label="Loading booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="h-24 animate-pulse rounded-md border border-border bg-surface" />)}</div> : error ? <p role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : <section aria-label="Booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map((card) => <article key={card.label} className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm text-muted">{card.label}</p><p className="mt-2 text-2xl font-semibold text-foreground">{card.value}</p></article>)}</section>}
    <section className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"><div className="border-b border-border p-5 sm:px-6"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold text-foreground">Booking records</h2><p className="mt-1 text-sm text-muted">{result?.pagination.total ?? 0} result{result?.pagination.total === 1 ? "" : "s"}</p></div></div><div className="mt-4 grid gap-3 sm:grid-cols-[1fr_210px]"><label className="grid gap-1 text-xs font-semibold text-slate-600">Search bookings<input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); setLoading(true); }} placeholder="Customer, car or registration" className={controlClass} /></label><label className="grid gap-1 text-xs font-semibold text-slate-600">Booking status<span className="relative"><select value={status} onChange={(event) => { setStatus(event.target.value as (typeof statuses)[number]); setPage(1); setLoading(true); }} className={selectClass}>{statuses.map((item) => <option key={item} value={item}>{item === "ALL" ? "All statuses" : item.replaceAll("_", " ")}</option>)}</select><SelectChevron /></span></label></div></div>
    {loading ? <div aria-label="Loading bookings" className="space-y-4 p-5 sm:p-6">{[0, 1, 2].map((item) => <div key={item} className="h-40 animate-pulse rounded-md bg-background" />)}</div> : error ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={retry} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : !result?.bookings.length ? <div className="px-5 py-14 text-center"><h3 className="text-lg font-semibold text-foreground">No bookings found</h3><p className="mt-2 text-sm text-muted">Try changing the search or status filter.</p></div> : <div className="divide-y divide-border">{result.bookings.map((booking) => <article key={booking.id} className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-muted">{booking.car.brand} · {booking.car.location} · {booking.car.registrationNumber}</p><h3 className="mt-1 text-lg font-semibold text-foreground">{booking.car.name}</h3><p className="mt-2 text-sm text-slate-600">Customer: <span className="font-semibold text-foreground">{booking.customer.name}</span> · {booking.customer.email}</p></div><div className="text-left sm:text-right"><p className="text-lg font-bold text-foreground">{money(booking.totalPrice)}</p><p className="mt-1 text-xs text-muted">Created {date(booking.createdAt)}</p></div></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600"><p><span className="font-medium text-foreground">Dates</span> {date(booking.startDate)}{booking.pickupTime ? ` · ${booking.pickupTime}` : ""} – {date(booking.endDate)}{booking.returnTime ? ` · ${booking.returnTime}` : ""}</p>{(booking.pickupLocation || booking.dropoffLocation) && <p><span className="font-medium text-foreground">Pickup / drop-off</span> {booking.pickupLocation || "—"} · {booking.dropoffLocation || "—"}</p>}<span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-primary">{booking.status.replaceAll("_", " ")}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Payment: {booking.payments[0]?.status ?? "NOT STARTED"}</span>{booking.refundStatus === "PENDING" && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">Refund due {money(booking.refundAmount ?? 0)}</span>}</div>{booking.cancelReason && <p className="mt-2 text-xs text-muted">{booking.cancelReason}</p>}</article>)}</div>}
    {!loading && !error && result && result.pagination.totalPages > 1 && <nav aria-label="Booking pages" className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6"><span className="text-sm text-muted">Page {result.pagination.page} of {result.pagination.totalPages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setPage((value) => value - 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={page >= result.pagination.totalPages} onClick={() => { setPage((value) => value + 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div></nav>}</section></div></main>;
}
