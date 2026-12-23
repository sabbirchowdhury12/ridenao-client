"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { api, ApiEnvelope, getApiError } from "@/lib/api";
import { CarListResult, CarsQuery } from "@/types/car";

const PAGE_SIZE = 9;

function readNumber(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function formatPrice(value: number | string) {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}

function updatePageQuery(current: URLSearchParams, page: number) {
  const next = new URLSearchParams(current.toString());
  next.set("page", String(page));
  return `/cars?${next.toString()}`;
}

export default function CarsListing() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const [result, setResult] = useState<CarListResult | null>(null);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const isLoading = loadedQuery !== queryString;

  useEffect(() => {
    const params = new URLSearchParams(queryString);
    const query: CarsQuery = {
      search: params.get("search") || undefined,
      type: (params.get("type") || undefined) as CarsQuery["type"],
      transmission: (params.get("transmission") || undefined) as CarsQuery["transmission"],
      fuelType: (params.get("fuelType") || undefined) as CarsQuery["fuelType"],
      location: params.get("location") || undefined,
      minPrice: readNumber(params.get("minPrice")),
      maxPrice: readNumber(params.get("maxPrice")),
      sortBy: (params.get("sortBy") || "createdAt") as CarsQuery["sortBy"],
      sortOrder: (params.get("sortOrder") || "desc") as CarsQuery["sortOrder"],
      page: Math.max(readNumber(params.get("page")) ?? 1, 1),
      limit: PAGE_SIZE,
    };

    let isCurrent = true;
    api
      .get<ApiEnvelope<CarListResult>>("/api/cars", { params: query })
      .then(({ data }) => {
        if (isCurrent) {
          setResult(data.data);
          setErrorMessage("");
          setLoadedQuery(queryString);
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        const message = getApiError(error, "Could not load cars. Please try again.");
        setErrorMessage(message);
        setLoadedQuery(queryString);
        toast.error(message);
      });

    return () => { isCurrent = false; };
  }, [queryString]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const minPrice = readNumber(String(formData.get("minPrice") ?? ""));
    const maxPrice = readNumber(String(formData.get("maxPrice") ?? ""));
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      toast.error("Minimum price must be less than or equal to maximum price.");
      return;
    }
    const next = new URLSearchParams(searchParams.toString());
    for (const key of ["search", "location", "type", "transmission", "fuelType", "minPrice", "maxPrice", "sortBy", "sortOrder"]) {
      const value = String(formData.get(key) ?? "").trim();
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.set("page", "1");
    router.push(`/cars?${next.toString()}`);
  }

  const currentParams = new URLSearchParams(queryString);
  const currentPage = Math.max(readNumber(currentParams.get("page")) ?? 1, 1);
  const cars = result?.cars ?? [];
  const pagination = result?.pagination;

  return (
    <main className="min-h-screen flex-1 bg-background">
      <section className="bg-slate-950 px-4 py-12 text-white sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold text-amber-300">Find a ride for your next trip</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Browse available cars</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">Search trusted listings and narrow the results to fit your plans and budget.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8 lg:py-10">
        <aside className="h-fit rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Filters</h2>
            <button type="button" onClick={() => router.push("/cars")} className="text-xs font-semibold text-primary hover:text-primary-hover">Clear all</button>
          </div>
          <form key={queryString} onSubmit={applyFilters} className="space-y-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Search
              <input name="search" defaultValue={currentParams.get("search") ?? ""} placeholder="Car, brand, location" className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Location
              <input name="location" defaultValue={currentParams.get("location") ?? ""} placeholder="e.g. Dhaka" className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Vehicle type
              <select name="type" defaultValue={currentParams.get("type") ?? ""} className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="">All types</option><option value="SEDAN">Sedan</option><option value="SUV">SUV</option><option value="MICROBUS">Microbus</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Transmission
              <select name="transmission" defaultValue={currentParams.get("transmission") ?? ""} className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="">Any</option><option value="AUTOMATIC">Automatic</option><option value="MANUAL">Manual</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Fuel type
              <select name="fuelType" defaultValue={currentParams.get("fuelType") ?? ""} className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="">Any fuel</option><option value="PETROL">Petrol</option><option value="OCTANE">Octane</option><option value="CNG">CNG</option><option value="HYBRID">Hybrid</option><option value="DIESEL">Diesel</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">Min price<input name="minPrice" type="number" min="0" defaultValue={currentParams.get("minPrice") ?? ""} placeholder="৳0" className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">Max price<input name="maxPrice" type="number" min="0" defaultValue={currentParams.get("maxPrice") ?? ""} placeholder="No max" className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
            </div>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Sort by
              <select name="sortBy" defaultValue={currentParams.get("sortBy") ?? "createdAt"} className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="createdAt">Newest</option><option value="pricePerDay">Daily price</option><option value="modelYear">Model year</option><option value="name">Name</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
              Order
              <select name="sortOrder" defaultValue={currentParams.get("sortOrder") ?? "desc"} className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                <option value="desc">Descending</option><option value="asc">Ascending</option>
              </select>
            </label>
            <button type="submit" className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover">Apply filters</button>
          </form>
        </aside>

        <section aria-label="Car search results">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              {isLoading ? "Loading cars…" : `${pagination?.total ?? 0} ${pagination?.total === 1 ? "car" : "cars"} found`}
            </p>
            {pagination && pagination.totalPages > 0 && <p className="text-xs font-medium text-muted">Page {pagination.page} of {pagination.totalPages}</p>}
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="h-48 animate-pulse bg-slate-200" /><div className="space-y-3 p-4"><div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" /><div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" /></div></div>)}
            </div>
          ) : errorMessage ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800" role="alert">{errorMessage}</div>
          ) : cars.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-14 text-center">
              <h2 className="text-lg font-semibold text-foreground">No cars match those filters</h2>
              <p className="mt-2 text-sm text-muted">Try changing your search or clearing a filter.</p>
              <button type="button" onClick={() => router.push("/cars")} className="mt-5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">Clear filters</button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {cars.map((car) => (
                <article key={car.id} className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
                  <Link href={`/cars/${car.id}`} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    <div role="img" aria-label={`${car.brand} ${car.name}`} className="relative h-48 bg-slate-200 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(0deg, rgba(15,23,42,.14), rgba(15,23,42,.02)), url("${car.imageUrl}")` }}>
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-foreground shadow-sm">{car.type}</span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-medium text-muted">{car.brand} · {car.modelYear}</p>
                      <h2 className="mt-1 truncate text-lg font-semibold text-foreground group-hover:text-primary">{car.name}</h2>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-primary" fill="none"><path d="M16 8.3c0 4-6 9-6 9s-6-5-6-9a6 6 0 1 1 12 0Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" /></svg>{car.location}</p>
                      <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                        <div><span className="text-xl font-bold text-primary">{formatPrice(car.pricePerDay)}</span><span className="ml-1 text-xs text-muted">/ day</span></div>
                        <span className="text-xs font-semibold text-foreground">View details <span aria-hidden="true">→</span></span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}

          {!isLoading && !errorMessage && pagination && pagination.totalPages > 1 && (
            <nav aria-label="Car list pages" className="mt-8 flex items-center justify-center gap-3">
              <button type="button" disabled={currentPage <= 1} onClick={() => router.push(updatePageQuery(currentParams, currentPage - 1))} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <span aria-live="polite" className="text-sm text-muted">{currentPage} / {pagination.totalPages}</span>
              <button type="button" disabled={currentPage >= pagination.totalPages} onClick={() => router.push(updatePageQuery(currentParams, currentPage + 1))} className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
