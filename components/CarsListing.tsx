"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { api, ApiEnvelope, getApiError } from "@/lib/api";
import { CarListResult, CarsQuery } from "@/types/car";
import CarCard from "@/components/CarCard";
import ScrollReveal from "@/components/ScrollReveal";

const PAGE_SIZE = 9;

function readNumber(value: string | null) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function updatePageQuery(current: URLSearchParams, page: number) {
  const next = new URLSearchParams(current.toString());
  next.set("page", String(page));
  return `/cars?${next.toString()}`;
}

function FilterSelect({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
      {label}
      <span className="relative">
        <select
          name={name}
          defaultValue={defaultValue}
          className="h-10 w-full appearance-none rounded-lg border border-border bg-white px-3 pr-9 text-sm font-normal text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15"
        >
          {children}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </label>
  );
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
      transmission: (params.get("transmission") ||
        undefined) as CarsQuery["transmission"],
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
        const message = getApiError(
          error,
          "Could not load cars. Please try again.",
        );
        setErrorMessage(message);
        setLoadedQuery(queryString);
        toast.error(message);
      });

    return () => {
      isCurrent = false;
    };
  }, [queryString]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const minPrice = readNumber(String(formData.get("minPrice") ?? ""));
    const maxPrice = readNumber(String(formData.get("maxPrice") ?? ""));
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      toast.error("Minimum price must be less than or equal to maximum price.");
      return;
    }
    const next = new URLSearchParams(searchParams.toString());
    for (const key of [
      "search",
      "location",
      "type",
      "transmission",
      "fuelType",
      "minPrice",
      "maxPrice",
      "sortBy",
      "sortOrder",
    ]) {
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
      <section
        className="bg-cover bg-center px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(2, 6, 23, 0.88), rgba(2, 6, 23, 0.48)), url("/car-page.jpeg")',
        }}
      >
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-amber-300 sm:text-base">
            Find a ride for your next trip
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Browse available cars
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-slate-100 sm:text-lg">
            Search trusted listings and narrow the results to fit your plans and
            budget.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8  lg:grid-cols-[260px_1fr] lg:px-8 lg:py-10">
        <ScrollReveal className="h-fit">
          <aside className="h-fit rounded-md border border-border bg-surface p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Filters</h2>
              <button
                type="button"
                onClick={() => router.push("/cars")}
                className="text-xs font-semibold text-primary hover:text-primary-hover"
              >
                Clear all
              </button>
            </div>
            <form
              key={queryString}
              onSubmit={applyFilters}
              className="space-y-4"
            >
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
                Search
                <input
                  name="search"
                  defaultValue={currentParams.get("search") ?? ""}
                  placeholder="Car, brand, location"
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
                Location
                <input
                  name="location"
                  defaultValue={currentParams.get("location") ?? ""}
                  placeholder="e.g. Dhaka"
                  className="h-10 rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
              </label>
              <FilterSelect
                label="Vehicle type"
                name="type"
                defaultValue={currentParams.get("type") ?? ""}
              >
                <option value="">All types</option>
                <option value="SEDAN">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="MICROBUS">Microbus</option>
              </FilterSelect>
              <FilterSelect
                label="Transmission"
                name="transmission"
                defaultValue={currentParams.get("transmission") ?? ""}
              >
                <option value="">Any</option>
                <option value="AUTOMATIC">Automatic</option>
                <option value="MANUAL">Manual</option>
              </FilterSelect>
              <FilterSelect
                label="Fuel type"
                name="fuelType"
                defaultValue={currentParams.get("fuelType") ?? ""}
              >
                <option value="">Any fuel</option>
                <option value="PETROL">Petrol</option>
                <option value="OCTANE">Octane</option>
                <option value="CNG">CNG</option>
                <option value="HYBRID">Hybrid</option>
                <option value="DIESEL">Diesel</option>
              </FilterSelect>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
                  Min price
                  <input
                    name="minPrice"
                    type="number"
                    min="0"
                    defaultValue={currentParams.get("minPrice") ?? ""}
                    placeholder="৳0"
                    className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-foreground">
                  Max price
                  <input
                    name="maxPrice"
                    type="number"
                    min="0"
                    defaultValue={currentParams.get("maxPrice") ?? ""}
                    placeholder="No max"
                    className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
              </div>
              <FilterSelect
                label="Sort by"
                name="sortBy"
                defaultValue={currentParams.get("sortBy") ?? "createdAt"}
              >
                <option value="createdAt">Newest</option>
                <option value="pricePerDay">Daily price</option>
                <option value="modelYear">Model year</option>
                <option value="name">Name</option>
              </FilterSelect>
              <FilterSelect
                label="Order"
                name="sortOrder"
                defaultValue={currentParams.get("sortOrder") ?? "desc"}
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </FilterSelect>
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-hover"
              >
                Apply filters
              </button>
            </form>
          </aside>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <section aria-label="Car search results">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted" aria-live="polite">
                {isLoading
                  ? "Loading cars…"
                  : `${pagination?.total ?? 0} ${pagination?.total === 1 ? "car" : "cars"} found`}
              </p>
              {pagination && pagination.totalPages > 0 && (
                <p className="text-xs font-medium text-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
              )}
            </div>

            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="overflow-hidden rounded-md border border-border bg-surface"
                  >
                    <div className="h-48 animate-pulse bg-slate-200" />
                    <div className="space-y-3 p-4">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : errorMessage ? (
              <div
                className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
                role="alert"
              >
                {errorMessage}
              </div>
            ) : cars.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-14 text-center">
                <h2 className="text-lg font-semibold text-foreground">
                  No cars match those filters
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Try changing your search or clearing a filter.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/cars")}
                  className="mt-5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {cars.map((car, index) => (
                  <ScrollReveal key={car.id} delay={index * 75}>
                    <CarCard car={car} />
                  </ScrollReveal>
                ))}
              </div>
            )}

            {!isLoading &&
              !errorMessage &&
              pagination &&
              pagination.totalPages > 1 && (
                <nav
                  aria-label="Car list pages"
                  className="mt-8 flex items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      router.push(
                        updatePageQuery(currentParams, currentPage - 1),
                      )
                    }
                    className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span aria-live="polite" className="text-sm text-muted">
                    {currentPage} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= pagination.totalPages}
                    onClick={() =>
                      router.push(
                        updatePageQuery(currentParams, currentPage + 1),
                      )
                    }
                    className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
}
