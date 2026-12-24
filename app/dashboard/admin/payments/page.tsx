"use client";

import Link from "next/link";
import DashboardIcon from "@/components/DashboardIcon";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import AdminDashboardNav from "@/components/AdminDashboardNav";
import SelectChevron from "@/components/SelectChevron";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY } from "@/lib/api";

type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
type AdminPayment = {
  id: string;
  amount: number;
  provider: string;
  transactionId: string;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  customer: { id: string; name: string; email: string };
  booking: { id: string; status: string; startDate: string; endDate: string; car: { name: string; brand: string } };
};
type PaymentResult = {
  payments: AdminPayment[];
  pagination: { page: number; total: number; totalPages: number };
  totals: { totalRevenue: number; successfulPayments: number; byStatus: Record<string, { count: number; amount: number }> };
};
const statuses = ["ALL", "PENDING", "SUCCESS", "FAILED", "REFUNDED"] as const;
const money = (amount: number) => `৳${Number(amount).toLocaleString("en-BD")}`;
const date = (value: string | null) => value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Not paid";

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [status, setStatus] = useState<(typeof statuses)[number]>("ALL");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/admin/payments")}`); return; }
    if (user.role !== "ADMIN") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "ADMIN") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<PaymentResult>>("/api/admin/payments", {
      params: { status: status === "ALL" ? undefined : status, page, limit: 10 },
      headers: { Authorization: `Bearer ${token}` },
    }).then(({ data }) => { if (active) { setResult(data.data); setError(""); } })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason, "Could not load payments.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isLoading, page, reload, status, user]);

  const retry = () => { setLoading(true); setError(""); setReload((value) => value + 1); };
  if (isLoading || !user || user.role !== "ADMIN") return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading payments...</p></main>;

  return <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block"><p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Admin workspace</p><nav aria-label="Admin dashboard" className="space-y-1"><Link href="/dashboard/admin" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-600 hover:bg-background"><DashboardIcon name="Overview" />Overview</Link><Link href="/dashboard/admin/users" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-600 hover:bg-background"><DashboardIcon name="Users" />Users</Link><Link href="/dashboard/admin/bookings" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-slate-600 hover:bg-background"><DashboardIcon name="All bookings" />All bookings</Link><Link href="/dashboard/admin/payments" aria-current="page" className="flex items-center gap-3 rounded-md bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary"><DashboardIcon name="Payments" />Payments</Link></nav></aside>
    <div className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <AdminDashboardNav active="/dashboard/admin/payments" />
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3"><div><h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Payments</h1><p className="mt-1 text-sm text-muted">Review payment records across all bookings.</p></div><div className="flex items-center gap-3"><button type="button" onClick={() => { logout(); router.replace("/"); }} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none"><path d="M8 3.5H4.5v13H8m3-10 3.5 3.5L11 13.5M7 10h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Log out</button></div></header>
      {loading ? <div aria-label="Loading payment statistics" className="mb-6 grid gap-4 sm:grid-cols-2"><div className="h-24 animate-pulse rounded-md border border-border bg-surface" /><div className="h-24 animate-pulse rounded-md border border-border bg-surface" /></div> : error ? <p role="alert" className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p> : <section aria-label="Payment statistics" className="mb-6 grid gap-4 sm:grid-cols-2"><article className="rounded-md border border-border bg-surface p-5"><p className="text-sm text-muted">Successful payments</p><p className="mt-2 text-2xl font-semibold text-foreground">{result?.totals.successfulPayments ?? 0}</p></article><article className="rounded-md border border-border bg-surface p-5"><p className="text-sm text-muted">Collected revenue</p><p className="mt-2 text-2xl font-semibold text-foreground">{money(result?.totals.totalRevenue ?? 0)}</p></article></section>}
      <section className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:px-6"><div><h2 className="text-lg font-semibold text-foreground">Payment records</h2><p className="mt-1 text-sm text-muted">{result?.pagination.total ?? 0} record{result?.pagination.total === 1 ? "" : "s"}</p></div><label className="flex items-center gap-2 text-sm text-muted">Status<span className="relative"><select value={status} onChange={(event) => { setStatus(event.target.value as (typeof statuses)[number]); setPage(1); setLoading(true); setError(""); }} className="min-h-10 appearance-none rounded-md border border-border bg-white px-3 pr-9 text-sm font-medium text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15">{statuses.map((item) => <option key={item} value={item}>{item === "ALL" ? "All statuses" : item}</option>)}</select><SelectChevron /></span></label></div>
        {loading ? <div aria-label="Loading payments" className="space-y-3 p-5">{[0, 1, 2].map((item) => <div key={item} className="h-28 animate-pulse rounded-md bg-background" />)}</div> : error ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={retry} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : !result?.payments.length ? <div className="px-5 py-14 text-center"><h3 className="text-lg font-semibold text-foreground">No payments found</h3><p className="mt-2 text-sm text-muted">There are no payment records for this filter.</p></div> : <div className="divide-y divide-border">{result.payments.map((payment) => <article key={payment.id} className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-foreground">{payment.booking.car.brand} {payment.booking.car.name}</h3><p className="mt-1 text-sm text-muted">Customer: {payment.customer.name} · {payment.customer.email}</p><p className="mt-1 text-xs text-muted">Booking {payment.booking.id} · {payment.provider}</p></div><div className="text-right"><p className="text-lg font-bold text-foreground">{money(payment.amount)}</p><span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${payment.status === "SUCCESS" ? "bg-emerald-50 text-emerald-700" : payment.status === "FAILED" || payment.status === "REFUNDED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{payment.status}</span></div></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted"><span>Payment date: {date(payment.paidAt ?? payment.createdAt)}</span><span>Transaction: {payment.transactionId}</span></div></article>)}</div>}
        {!loading && !error && result && result.pagination.totalPages > 1 && <nav aria-label="Payment pages" className="flex items-center justify-between border-t border-border px-5 py-4 sm:px-6"><span className="text-sm text-muted">Page {result.pagination.page} of {result.pagination.totalPages}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setPage((value) => value - 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Previous</button><button type="button" disabled={page >= result.pagination.totalPages} onClick={() => { setPage((value) => value + 1); setLoading(true); }} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Next</button></div></nav>}
      </section>
    </div>
  </main>;
}
