"use client";

import Link from "next/link";
import DashboardIcon from "@/components/DashboardIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY } from "@/lib/api";
import OwnerDashboardNav from "@/components/OwnerDashboardNav";
import FilterSelect from "@/components/FilterSelect";

type Status = "PENDING" | "PAID" | "APPROVED" | "PICKED_UP" | "RETURNED" | "COMPLETED" | "CANCELLED" | "EXPIRED";
type OwnerBooking = {
  id: string; startDate: string; endDate: string; pickupTime?: string | null; returnTime?: string | null; pickupLocation?: string | null; dropoffLocation?: string | null; totalPrice: number; status: Status;
  refundAmount: number | null; refundStatus: string | null; cancelReason: string | null;
  car: { id: string; name: string; brand: string; imageUrl: string | null; location: string };
  customer: { id: string; name: string; email: string };
  payments: { id: string; status: string; amount: number; currency: string }[];
};
type ListResult = { bookings: OwnerBooking[]; pagination: { page: number; total: number; totalPages: number } };
type Stats = { totalBookings: number; pendingBookings: number; paidBookings: number; approvedBookings: number; activeTrips: number; returnedBookings: number; completedBookings: number; cancelledBookings: number };
const statuses = ["ALL", "PENDING", "PAID", "APPROVED", "PICKED_UP", "RETURNED", "COMPLETED", "CANCELLED", "EXPIRED"] as const;
const dateLabel = (value: string) => new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
const money = (value: number) => `৳${value.toLocaleString()}`;

export default function OwnerBookingsPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [filter, setFilter] = useState<(typeof statuses)[number]>("ALL");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [list, setList] = useState<ListResult | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/owner/bookings")}`); return; }
    if (user.role !== "OWNER") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "OWNER") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<ListResult>>("/api/bookings/owner/list", { params: { ...(filter !== "ALL" ? { status: filter } : {}), page, limit: 8 }, headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { if (active) setList(data.data); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason, "Could not load owner bookings.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filter, isLoading, page, reload, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "OWNER") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<Stats>>("/api/bookings/owner/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { if (active) setStats(data.data); })
      .catch((reason: unknown) => { if (active) setStatsError(getApiError(reason, "Could not load booking stats.")); })
      .finally(() => { if (active) setStatsLoading(false); });
    return () => { active = false; };
  }, [isLoading, reload, user]);

  const refresh = () => { setLoading(true); setError(""); setReload((value) => value + 1); };
  const runAction = async (booking: OwnerBooking, action: "approve" | "reject" | "next") => {
    setActionId(booking.id);
    const token = window.localStorage.getItem(TOKEN_KEY);
    try {
      if (action === "reject") await api.post(`/api/bookings/${booking.id}/reject`, {}, { headers: { Authorization: `Bearer ${token}` } });
      else {
        const next: Partial<Record<Status, Status>> = { PAID: "APPROVED", APPROVED: "PICKED_UP", PICKED_UP: "RETURNED", RETURNED: "COMPLETED" };
        const status = next[booking.status];
        if (!status) return;
        await api.patch(`/api/bookings/${booking.id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      }
      toast.success(action === "reject" ? "Booking rejected; refund is due" : "Booking status updated");
      refresh();
    } catch (reason) {
      toast.error(getApiError(reason, "Could not update this booking."));
    } finally {
      setActionId(null);
    }
  };

  if (isLoading || !user || user.role !== "OWNER") return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading owner bookings…</p></main>;

  const statCards = [
    { label: "All bookings", value: stats?.totalBookings ?? 0 }, { label: "Pending payment", value: stats?.pendingBookings ?? 0 },
    { label: "Awaiting review", value: stats?.paidBookings ?? 0 }, { label: "Approved", value: stats?.approvedBookings ?? 0 },
    { label: "Active trips", value: stats?.activeTrips ?? 0 }, { label: "Returned", value: stats?.returnedBookings ?? 0 },
    { label: "Completed", value: stats?.completedBookings ?? 0 },
  ];

  return <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block"><p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Owner workspace</p><nav aria-label="Owner dashboard" className="space-y-1"><Link href="/dashboard/owner" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Overview" />Overview</Link><Link href="/dashboard/owner/cars" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="My cars" />My cars</Link><Link href="/dashboard/owner/bookings" aria-current="page" className="flex items-center gap-3 rounded-md bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary"><DashboardIcon name="Booking requests" />Booking requests</Link></nav></aside>
    <div className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <OwnerDashboardNav active="/dashboard/owner/bookings" />
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3"><div><h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Booking requests</h1><p className="mt-1 text-sm text-muted">Review paid requests and track each trip through return.</p></div><div className="flex items-center gap-3"><button type="button" onClick={() => { logout(); router.replace("/"); }} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none"><path d="M8 3.5H4.5v13H8m3-10 3.5 3.5L11 13.5M7 10h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Log out</button></div></header>
      {statsLoading ? <div aria-label="Loading owner booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3, 4, 5, 6, 7].map((item) => <div key={item} className="h-24 animate-pulse rounded-md border border-border bg-surface" />)}</div> : statsError ? <p role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{statsError}</p> : <section aria-label="Owner booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{statCards.map((card) => <article key={card.label} className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm font-medium text-muted">{card.label}</p><p className="mt-2 text-2xl font-semibold text-foreground">{card.value}</p></article>)}</section>}
      <section className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:px-6"><div><h2 className="text-lg font-semibold text-foreground">Bookings across your cars</h2><p className="mt-1 text-sm text-muted">{list?.pagination.total ?? 0} booking{list?.pagination.total === 1 ? "" : "s"}</p></div><label className="flex items-center gap-2 text-sm text-muted">Status<FilterSelect label="Booking status" value={filter} onChange={(value) => { setFilter(value as (typeof statuses)[number]); setPage(1); setLoading(true); setError(""); }} options={statuses.map((status) => ({ value: status, label: status === "ALL" ? "All statuses" : status.replaceAll("_", " ") }))} className="min-w-40" /></label></div>
      {loading ? <div aria-label="Loading bookings" className="space-y-4 p-5 sm:p-6">{[0, 1, 2].map((item) => <div key={item} className="h-44 animate-pulse rounded-md bg-background" />)}</div> : error ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={refresh} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : !list?.bookings.length ? <div className="px-5 py-14 text-center"><h3 className="text-lg font-semibold text-foreground">No bookings found</h3><p className="mt-2 text-sm text-muted">New bookings for your cars will appear here.</p></div> : <div className="divide-y divide-border">{list.bookings.map((booking) => <article key={booking.id} className="p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row"><div className="h-36 w-full shrink-0 overflow-hidden rounded-md bg-background sm:h-28 sm:w-40">{booking.car.imageUrl ? <img src={booking.car.imageUrl} alt={`${booking.car.brand} ${booking.car.name}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">No car photo</div>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-semibold uppercase tracking-wider text-muted">{booking.car.brand} · {booking.car.location}</p><h3 className="mt-1 text-lg font-semibold text-foreground">{booking.car.name}</h3></div><p className="text-lg font-bold text-foreground">{money(booking.totalPrice)}</p></div><p className="mt-2 text-sm text-slate-600">{dateLabel(booking.startDate)}{booking.pickupTime ? ` · ${booking.pickupTime}` : ""} – {dateLabel(booking.endDate)}{booking.returnTime ? ` · ${booking.returnTime}` : ""}</p>{(booking.pickupLocation || booking.dropoffLocation) && <p className="mt-1 text-xs text-muted">Pickup: {booking.pickupLocation || "—"} · Drop-off: {booking.dropoffLocation || "—"}</p>}<p className="mt-2 text-sm text-slate-600">Customer: <span className="font-semibold text-foreground">{booking.customer.name}</span> · {booking.customer.email}</p><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-primary">{booking.status.replaceAll("_", " ")}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Payment: {booking.payments[0]?.status ?? "NOT STARTED"}</span>{booking.refundStatus === "PENDING" && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">Refund due: {money(booking.refundAmount ?? 0)}</span>}{booking.status === "CANCELLED" && booking.cancelReason && <span className="text-xs text-muted">{booking.cancelReason}</span>}</div></div></div>
      {(booking.status === "PAID" || booking.status === "APPROVED" || booking.status === "PICKED_UP" || booking.status === "RETURNED") && <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">{booking.status === "PAID" && <><button type="button" disabled={actionId === booking.id} onClick={() => void runAction(booking, "approve")} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{actionId === booking.id ? "Updating…" : "Approve booking"}</button><button type="button" disabled={actionId === booking.id} onClick={() => void runAction(booking, "reject")} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50">Reject and mark refund due</button></>}{booking.status !== "PAID" && <button type="button" disabled={actionId === booking.id} onClick={() => void runAction(booking, "next")} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{actionId === booking.id ? "Updating…" : `Mark ${({ APPROVED: "picked up", PICKED_UP: "returned", RETURNED: "completed" } as const)[booking.status as "APPROVED" | "PICKED_UP" | "RETURNED"]}`}</button>}</div>}</article>)}</div>}
      {!loading && !error && list && list.pagination.totalPages > 1 && <nav aria-label="Booking pages" className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6"><p className="text-sm text-muted">Page {list.pagination.page} of {list.pagination.totalPages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setPage((value) => value - 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={page >= list.pagination.totalPages} onClick={() => { setPage((value) => value + 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div></nav>}</section>
    </div>
  </main>;
}
