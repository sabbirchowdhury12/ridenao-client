"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, getApiError } from "@/lib/api";
import { Car } from "@/types/car";
import BookingForm from "@/components/BookingForm";

function formatPrice(value: number | string) {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function CarDetails({ carId }: { carId: string }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [car, setCar] = useState<Car | null>(null);
  const [loadedCarId, setLoadedCarId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const isLoading = loadedCarId !== carId;

  useEffect(() => {
    let isCurrent = true;
    api
      .get<ApiEnvelope<Car>>(`/api/cars/${carId}`)
      .then(({ data }) => {
        if (isCurrent) {
          setCar(data.data);
          setErrorMessage("");
          setLoadedCarId(carId);
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        const message = getApiError(error, "Could not load this car.");
        setErrorMessage(message);
        setLoadedCarId(carId);
        toast.error(message);
      });

    return () => { isCurrent = false; };
  }, [carId, refreshVersion]);

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-36 animate-pulse rounded bg-slate-200" />
        <div className="mt-6 h-80 animate-pulse rounded-3xl bg-slate-200 sm:h-[440px]" />
        <div className="mt-6 h-32 animate-pulse rounded-2xl bg-slate-100" />
      </main>
    );
  }

  if (!car || errorMessage) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-16">
        <section className="max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-foreground">We couldn’t find that car</h1>
          <p className="mt-2 text-sm text-muted">{errorMessage || "This listing may no longer be available."}</p>
          <Link href="/cars" className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Back to cars</Link>
        </section>
      </main>
    );
  }

  const specs = [
    { label: "Vehicle type", value: car.type },
    { label: "Model year", value: String(car.modelYear) },
    { label: "Seats", value: String(car.seats) },
    { label: "Transmission", value: car.transmission },
    { label: "Fuel", value: car.fuelType },
    { label: "Location", value: car.location },
  ];

  return (
    <main className="flex-1 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Link href="/cars" className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-primary">
          <span aria-hidden="true">←</span> Back to cars
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1.45fr_0.75fr] lg:items-start">
          <div>
            <div role="img" aria-label={`${car.brand} ${car.name}`} className="h-72 rounded-3xl border border-border bg-slate-200 bg-cover bg-center shadow-sm sm:h-[440px]" style={{ backgroundImage: `linear-gradient(0deg, rgba(15,23,42,.12), rgba(15,23,42,.02)), url("${car.imageUrl}")` }} />
            <section className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">About this car</p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{car.brand} {car.name}</h1>
              <p className="mt-3 text-sm leading-7 text-muted">{car.description || "Contact the owner for more information about this vehicle."}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {specs.map((spec) => (
                  <div key={spec.label} className="rounded-xl bg-background p-3.5">
                    <p className="text-[11px] font-medium text-muted">{spec.label}</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{spec.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t border-border pt-5">
                <p className="text-sm font-semibold text-foreground">Vehicle owner</p>
                <p className="mt-1 text-sm text-muted">{car.owner.name}</p>
              </div>
            </section>
          </div>

          <aside id="booking" className="scroll-mt-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-primary">{car.type}</span>
            <h2 className="mt-4 text-xl font-semibold text-foreground">{car.name}</h2>
            <p className="mt-1 text-sm text-muted">{car.brand} · {car.modelYear} · {car.location}</p>
            <div className="mt-5 border-y border-border py-4">
              <span className="text-2xl font-bold text-primary">{formatPrice(car.pricePerDay)}</span>
              <span className="ml-1 text-sm text-muted">per day</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">Choose your trip dates when you’re ready to request this car.</p>
            {isAuthLoading ? (
              <div className="mt-5 h-12 animate-pulse rounded-xl bg-slate-200" />
            ) : user?.role === "CUSTOMER" ? (
              <BookingForm
                carId={car.id}
                pricePerDay={car.pricePerDay}
                bookedDates={car.bookedDates ?? []}
                onDatesConflict={() => {
                  setLoadedCarId(null);
                  setRefreshVersion((version) => version + 1);
                }}
              />
            ) : user ? (
              <p className="mt-5 rounded-xl bg-background px-4 py-3 text-center text-xs font-medium text-muted">Only customer accounts can book a car.</p>
            ) : (
              <Link href={`/login?returnTo=${encodeURIComponent(`/cars/${car.id}`)}`} className="mt-5 flex min-h-12 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">
                Sign in to book
              </Link>
            )}
            {user?.role === "CUSTOMER" && <p className="mt-3 text-center text-xs text-muted">Availability is confirmed by the server during booking.</p>}

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-sm font-semibold text-foreground">Unavailable dates</h3>
              {car.bookedDates?.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {car.bookedDates.slice(0, 8).map((date) => <span key={date} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">{formatDate(date)}</span>)}
                  {car.bookedDates.length > 8 && <span className="px-1 py-1.5 text-xs text-muted">+{car.bookedDates.length - 8} more</span>}
                </div>
              ) : (
                <p className="mt-2 text-xs text-muted">No booked dates are currently listed.</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
