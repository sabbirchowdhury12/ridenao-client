import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export default function PaymentSuccessPage() {
  return <Suspense fallback={<main className="min-h-[70vh] animate-pulse bg-background" />}><PaymentResult kind="success" /></Suspense>;
}
