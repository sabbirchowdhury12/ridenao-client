"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY } from "@/lib/api";

type BookingStatus = "PENDING" | "PAID" | "APPROVED" | "PICKED_UP" | "RETURNED" | "COMPLETED" | "CANCELLED" | "EXPIRED";
type Booking = {
  id: string;
  startDate: string;
  endDate: string;
  pickupTime?: string | null;
  returnTime?: string | null;
  pickupLocation?: string | null;
  dropoffLocation?: string | null;
  totalPrice: number;
  status: BookingStatus;
  car: { id: string; name: string; brand: string; imageUrl: string | null; location: string };
  payments: { id: string; status: string; amount: number; currency: string }[];
};
type BookingList = { bookings: Booking[]; pagination: { page: number; total: number; totalPages: number } };
type BookingStats = { totalBookings: number; pendingBookings: number; paidBookings: number; completedBookings: number; cancelledBookings: number; upcomingBookings: number; totalSpent: number; totalPaid?: number };
type EditDates = { startDate: string; endDate: string };

const filters = ["ALL", "PENDING", "PAID", "APPROVED", "PICKED_UP", "RETURNED", "COMPLETED", "CANCELLED", "EXPIRED"] as const;
const dateOnly = (value: string) => value.slice(0, 10);
const today = () => new Date().toISOString().slice(0, 10);
const dateLabel = (value: string) => new Date(`${dateOnly(value)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
const money = (value: number) => `৳${value.toLocaleString()}`;

export default function CustomerBookingsPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [filter, setFilter] = useState<(typeof filters)[number]>("ALL");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<BookingList | null>(null);
  const [stats, setStats] = useState<BookingStats | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editDates, setEditDates] = useState<EditDates>({ startDate: "", endDate: "" });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/customer/bookings")}`);
      return;
    }
    if (user.role !== "CUSTOMER") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "CUSTOMER") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let current = true;
    api.get<ApiEnvelope<BookingList>>("/api/bookings/mine/list", {
      params: { ...(filter !== "ALL" ? { status: filter } : {}), page, limit: 8 },
      headers: { Authorization: `Bearer ${token}` },
    }).then(({ data }) => { if (current) setResult(data.data); })
      .catch((error: unknown) => { if (current) setListError(getApiError(error, "Could not load your bookings.")); })
      .finally(() => { if (current) setListLoading(false); });
    return () => { current = false; };
  }, [filter, isLoading, page, reload, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "CUSTOMER") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let current = true;
    api.get<ApiEnvelope<BookingStats>>("/api/bookings/mine/stats", {
      headers: { Authorization: `Bearer ${token}` },
    }).then(({ data }) => { if (current) setStats(data.data); })
      .catch((error: unknown) => { if (current) setStatsError(getApiError(error, "Could not load booking stats.")); })
      .finally(() => { if (current) setStatsLoading(false); });
    return () => { current = false; };
  }, [isLoading, reload, user]);

  const refreshBookings = useCallback(() => {
    setListLoading(true);
    setListError("");
    setReload((value) => value + 1);
  }, []);

  const saveDates = async (booking: Booking) => {
    setSavingId(booking.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.patch(`/api/bookings/${booking.id}/dates`, editDates, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Booking dates updated");
      setEditing(null);
      refreshBookings();
    } catch (error) {
      toast.error(getApiError(error, "Could not update booking dates."));
    } finally {
      setSavingId(null);
    }
  };

  const deleteBooking = async (booking: Booking) => {
    setDeletingId(booking.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.delete(`/api/bookings/${booking.id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Booking deleted");
      setConfirmDeleteId(null);
      refreshBookings();
    } catch (error) {
      toast.error(getApiError(error, "Could not delete booking."));
    } finally {
      setDeletingId(null);
    }
  };

  const payNow = async (booking: Booking) => {
    setPayingId(booking.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      const { data } = await api.post<ApiEnvelope<{ gatewayUrl: string }>>("/api/payments/initiate", { bookingId: booking.id }, { headers: { Authorization: `Bearer ${token}` } });
      window.location.assign(data.data.gatewayUrl);
    } catch (error) {
      toast.error(getApiError(error, "Could not start payment."));
      setPayingId(null);
    }
  };

  const cancelBooking = async (booking: Booking) => {
    setCancellingId(booking.id);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.patch(`/api/bookings/${booking.id}/cancel`, { reason: "Cancelled by customer" }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Booking cancelled and dates released");
      setConfirmCancelId(null);
      refreshBookings();
    } catch (error) {
      toast.error(getApiError(error, "Could not cancel booking."));
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading || !user || user.role !== "CUSTOMER") {
    return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading your bookings…</p></main>;
  }

  const statCards = [
    { label: "Total bookings", value: stats?.totalBookings ?? 0 },
    { label: "Pending", value: stats?.pendingBookings ?? 0 },
    { label: "Completed", value: stats?.completedBookings ?? 0 },
    { label: "Total paid", value: money(stats?.totalPaid ?? stats?.totalSpent ?? 0) },
  ];

  return (
    <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block">
        <p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Customer workspace</p>
        <nav aria-label="Customer dashboard" className="space-y-1">
          <Link href="/dashboard/customer" className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background">Overview</Link>
          <Link href="/dashboard/customer/bookings" aria-current="page" className="flex rounded-xl bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary">My bookings</Link>
          <Link href="/cars" className="flex rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background">Find a car</Link>
        </nav>
      </aside>
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <nav aria-label="Customer dashboard" className="mb-5 flex gap-2 overflow-x-auto md:hidden">
          <Link href="/dashboard/customer" className="shrink-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-slate-600">Overview</Link>
          <Link href="/dashboard/customer/bookings" aria-current="page" className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-primary">My bookings</Link>
          <Link href="/cars" className="shrink-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-slate-600">Find a car</Link>
        </nav>
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-sm font-medium text-muted">RideNao / Customer</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">My bookings</h1><p className="mt-1 text-sm text-muted">Review your trips, payment status, and pending requests.</p></div>
          <div className="flex items-center gap-3"><span className="rounded-full border border-primary/15 bg-red-50 px-3 py-1.5 text-xs font-semibold text-primary">Customer account</span><button type="button" onClick={() => { logout(); router.replace("/"); }} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground hover:bg-background">Log out</button></div>
        </header>

        {statsLoading ? <div aria-label="Loading booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />)}</div> : statsError ? <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{statsError}</p> : <section aria-label="Booking statistics" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{statCards.map((card) => <article key={card.label} className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><p className="text-sm font-medium text-muted">{card.label}</p><p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{card.value}</p></article>)}</section>}

        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:px-6">
            <div><h2 className="text-lg font-semibold text-foreground">Your trips</h2><p className="mt-1 text-sm text-muted">{result?.pagination.total ?? 0} booking{result?.pagination.total === 1 ? "" : "s"}</p></div>
            <label className="flex items-center gap-2 text-sm text-muted">Status<select value={filter} onChange={(event) => { setFilter(event.target.value as (typeof filters)[number]); setPage(1); setListLoading(true); setListError(""); }} className="min-h-10 rounded-lg border border-border bg-white px-3 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary">{filters.map((value) => <option key={value} value={value}>{value === "ALL" ? "All statuses" : value.replaceAll("_", " ")}</option>)}</select></label>
          </div>
          {listLoading ? <div aria-label="Loading bookings" className="space-y-4 p-5 sm:p-6">{[0, 1, 2].map((item) => <div key={item} className="h-44 animate-pulse rounded-xl bg-background" />)}</div> : listError ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{listError}</p><button type="button" onClick={refreshBookings} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : !result?.bookings.length ? <div className="px-5 py-14 text-center sm:px-8"><div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-primary"><span aria-hidden="true" className="text-2xl">⌁</span></div><h3 className="mt-4 text-lg font-semibold text-foreground">{filter === "ALL" ? "No bookings yet" : `No ${filter.toLowerCase().replaceAll("_", " ")} bookings`}</h3><p className="mt-2 text-sm text-muted">Choose a car and book your next trip when you’re ready.</p><Link href="/cars" className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white">Browse cars</Link></div> : <div className="divide-y divide-border">{result.bookings.map((booking) => {
            const paymentStatus = booking.payments[0]?.status ?? "NOT STARTED";
            const statusClass = booking.status === "PENDING" ? "bg-amber-50 text-amber-800" : booking.status === "CANCELLED" || booking.status === "EXPIRED" ? "bg-slate-100 text-slate-600" : booking.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-primary";
            const paymentClass = paymentStatus === "SUCCESS" ? "bg-emerald-50 text-emerald-700" : paymentStatus === "FAILED" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600";
            return <article key={booking.id} className="p-5 sm:p-6">
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-background sm:h-32 sm:w-48">{booking.car.imageUrl ? <img src={booking.car.imageUrl} alt={`${booking.car.brand} ${booking.car.name}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">Car photo unavailable</div>}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-muted">{booking.car.brand} · {booking.car.location}</p><h3 className="mt-1 text-lg font-semibold text-foreground">{booking.car.name}</h3></div><p className="text-lg font-bold text-foreground">{money(booking.totalPrice)} <span className="text-xs font-medium text-muted">total</span></p></div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600"><p><span className="font-medium text-foreground">Pickup</span> {dateLabel(booking.startDate)}{booking.pickupTime ? ` · ${booking.pickupTime}` : ""}</p><p><span className="font-medium text-foreground">Return</span> {dateLabel(booking.endDate)}{booking.returnTime ? ` · ${booking.returnTime}` : ""}</p></div>
                  {(booking.pickupLocation || booking.dropoffLocation) && <p className="mt-2 text-xs text-muted">Pickup: {booking.pickupLocation || "—"} · Drop-off: {booking.dropoffLocation || "—"}</p>}
                  <div className="mt-3 flex flex-wrap gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>{booking.status.replaceAll("_", " ")}</span><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${paymentClass}`}>Payment: {paymentStatus.replaceAll("_", " ")}</span></div>
                </div>
              </div>
              {booking.status === "PENDING" && <div className="mt-4 border-t border-border pt-4">
                <div className="mb-3"><button type="button" disabled={payingId === booking.id} onClick={() => void payNow(booking)} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{payingId === booking.id ? "Opening secure checkout…" : "Pay now"}</button></div>
                {editing === booking.id ? <div className="flex flex-wrap items-end gap-3"><label className="grid gap-1 text-xs font-semibold text-slate-600">Pickup date<input type="date" min={today()} value={editDates.startDate} onChange={(event) => setEditDates((current) => ({ ...current, startDate: event.target.value }))} className="min-h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground" /></label><label className="grid gap-1 text-xs font-semibold text-slate-600">Return date<input type="date" min={editDates.startDate || today()} value={editDates.endDate} onChange={(event) => setEditDates((current) => ({ ...current, endDate: event.target.value }))} className="min-h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground" /></label><button type="button" disabled={savingId === booking.id || !editDates.startDate || !editDates.endDate} onClick={() => void saveDates(booking)} className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white disabled:opacity-50">{savingId === booking.id ? "Saving…" : "Save dates"}</button><button type="button" disabled={savingId === booking.id} onClick={() => setEditing(null)} className="min-h-10 rounded-lg border border-border px-4 text-sm font-semibold text-foreground">Cancel</button><p className="basis-full text-xs text-muted">Availability and the revised total are checked by the server.</p></div> : <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => { setEditing(booking.id); setConfirmDeleteId(null); setEditDates({ startDate: dateOnly(booking.startDate), endDate: dateOnly(booking.endDate) }); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-background">Change dates</button>{confirmDeleteId === booking.id ? <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2"><span className="px-2 text-sm font-medium text-red-800">Delete this pending booking?</span><button type="button" disabled={deletingId === booking.id} onClick={() => void deleteBooking(booking)} className="rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{deletingId === booking.id ? "Deleting…" : "Yes, delete"}</button><button type="button" disabled={deletingId === booking.id} onClick={() => setConfirmDeleteId(null)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-800">Keep booking</button></div> : <button type="button" onClick={() => { setEditing(null); setConfirmDeleteId(booking.id); }} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>}</div>}
              </div>}
              {["PENDING", "PAID", "APPROVED"].includes(booking.status) && <div className="mt-3">
                {confirmCancelId === booking.id ? <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2"><span className="px-2 text-sm font-medium text-red-800">Cancel this booking and release its dates?</span><button type="button" disabled={cancellingId === booking.id} onClick={() => void cancelBooking(booking)} className="rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{cancellingId === booking.id ? "Cancelling..." : "Confirm cancellation"}</button><button type="button" disabled={cancellingId === booking.id} onClick={() => setConfirmCancelId(null)} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-800">Keep booking</button></div> : <button type="button" onClick={() => { setEditing(null); setConfirmDeleteId(null); setConfirmCancelId(booking.id); }} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Cancel booking</button>}
              </div>}
            </article>;
          })}</div>}
          {!listLoading && !listError && result && result.pagination.totalPages > 1 && <nav aria-label="Booking pages" className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6"><p className="text-sm text-muted">Page {result.pagination.page} of {result.pagination.totalPages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setPage((value) => value - 1); setListLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground disabled:opacity-40">Previous</button><button type="button" disabled={page >= result.pagination.totalPages} onClick={() => { setPage((value) => value + 1); setListLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground disabled:opacity-40">Next</button></div></nav>}
        </section>
      </div>
    </main>
  );
}

