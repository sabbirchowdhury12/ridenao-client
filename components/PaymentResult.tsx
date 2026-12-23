"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

type ResultKind = "success" | "failed" | "cancelled";

const copy: Record<ResultKind, { title: string; description: string; icon: string }> = {
  success: { title: "Payment confirmed", description: "Your payment was verified. You can review the updated booking status in My bookings.", icon: "✓" },
  failed: { title: "Payment not completed", description: "The payment could not be confirmed. If you were charged, contact support with the transaction reference.", icon: "!" },
  cancelled: { title: "Payment cancelled", description: "You left checkout before completing payment. Your booking remains pending while its hold is active.", icon: "×" },
};

export default function PaymentResult({ kind }: { kind: ResultKind }) {
  const params = useSearchParams();
  const content = copy[kind];
  const bookingId = params.get("bookingId");
  const transactionId = params.get("transactionId") ?? params.get("tran_id");
  const reason = params.get("reason");
  const refundDue = reason === "booking_expired_refund_due";
  return <main className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-12"><section className="w-full max-w-lg rounded-2xl border border-border bg-surface p-7 text-center shadow-sm sm:p-9"><div className={`mx-auto flex size-14 items-center justify-center rounded-full text-2xl font-bold ${kind === "success" ? "bg-emerald-50 text-emerald-700" : kind === "cancelled" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`} aria-hidden="true">{content.icon}</div><h1 className="mt-5 text-2xl font-semibold text-foreground">{content.title}</h1><p className="mt-2 text-sm leading-6 text-muted">{refundDue ? "The booking hold expired before the payment was verified. The payment is recorded as refund due; please contact support." : content.description}</p>{transactionId && <p className="mt-4 break-all rounded-lg bg-background px-3 py-2 text-xs text-muted">Transaction: {transactionId}</p>}{bookingId && <p className="mt-2 text-xs text-muted">Booking reference: {bookingId}</p>}<div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/dashboard/customer/bookings" className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white">My bookings</Link>{kind !== "success" && bookingId && <Link href={`/cars/${bookingId}`} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground">View booking</Link>}</div></section></main>;
}
