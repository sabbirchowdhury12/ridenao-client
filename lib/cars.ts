import { cacheLife, cacheTag } from "next/cache";
import { ApiEnvelope } from "@/lib/api";
import { Car, CarListResult } from "@/types/car";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/$/, "");
const FEATURED_CARS_LIMIT = 3;

/**
 * Cached equivalent of ISR for the homepage "Available cars" section.
 * Cached at the function level via Cache Components, with a short TTL as a
 * safety net and on-demand invalidation through the "cars" tag.
 */
export async function getFeaturedCars(): Promise<Car[] | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cars");

  const params = new URLSearchParams({
    page: "1",
    limit: String(FEATURED_CARS_LIMIT),
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  try {
    // "use cache" owns the caching here; avoid a second fetch cache with a different lifetime.
    const response = await fetch(`${API_URL}/api/cars?${params.toString()}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as ApiEnvelope<CarListResult>;
    return payload.data.cars;
  } catch {
    // A temporarily unreachable API should not break prerendering of the homepage.
    return null;
  }
}
