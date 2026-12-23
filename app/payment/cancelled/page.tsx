import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export default function PaymentCancelledPage() {
  return <Suspense fallback={<main className="min-h-[70vh] animate-pulse bg-background" />}><PaymentResult kind="cancelled" /></Suspense>;
}
