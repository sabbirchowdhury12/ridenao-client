import { Suspense } from "react";
import CarsListing from "@/components/CarsListing";

export default function CarsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen flex-1 animate-pulse bg-background" />}>
      <CarsListing />
    </Suspense>
  );
}
