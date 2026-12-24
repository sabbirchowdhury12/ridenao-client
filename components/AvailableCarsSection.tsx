"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { api, ApiEnvelope, getApiError } from "@/lib/api";
import { CarListResult } from "@/types/car";
import CarCard from "@/components/CarCard";
import ScrollReveal from "@/components/ScrollReveal";

export default function AvailableCarsSection() {
  const [cars, setCars] = useState<CarListResult["cars"]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;
    api
      .get<ApiEnvelope<CarListResult>>("/api/cars", {
        params: { page: 1, limit: 3, sortBy: "createdAt", sortOrder: "desc" },
      })
      .then(({ data }) => {
        if (isCurrent) setCars(data.data.cars);
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        const message = getApiError(error, "Could not load available cars.");
        setErrorMessage(message);
        toast.error(message);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => { isCurrent = false; };
  }, []);

  return (
    <section className="bg-background px-4 py-14 sm:px-6 sm:py-18 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Available cars</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">Explore the latest cars currently listed for rent on RideNao.</p>
          </div>
          <Link href="/cars" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Browse all cars <span aria-hidden="true">→</span>
          </Link>
        </ScrollReveal>

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="overflow-hidden rounded-md border border-border bg-surface">
                <div className="h-52 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5"><div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" /><div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" /><div className="h-8 w-full animate-pulse rounded bg-slate-100" /></div>
              </div>
            ))}
          </div>
        ) : errorMessage ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-800">{errorMessage}</div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-12 text-center">
            <h3 className="text-lg font-semibold text-foreground">No cars are listed yet</h3>
            <p className="mt-2 text-sm text-muted">Check back soon to see available rides.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cars.map((car, index) => (
                <ScrollReveal key={car.id} delay={index * 90}>
                  <CarCard car={car} />
                </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
