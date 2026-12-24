import Link from "next/link";
import { getFeaturedCars } from "@/lib/cars";
import CarCard from "@/components/CarCard";
import ScrollReveal from "@/components/ScrollReveal";

export default async function AvailableCarsSection() {
  const cars = await getFeaturedCars();

  return (
    <section className="bg-background px-4 py-14 sm:py-18 lg:py-20 mx-auto max-w-7xl">
      <div className=" ">
        <ScrollReveal className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Available cars
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted sm:text-base">
              Explore the latest cars currently listed for rent on RideNao.
            </p>
          </div>
          <Link
            href="/cars"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary/30 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Browse all cars <span aria-hidden="true">→</span>
          </Link>
        </ScrollReveal>

        {cars === null ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 text-sm text-red-800"
          >
            Could not load available cars.
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface px-6 py-12 text-center">
            <h3 className="text-lg font-semibold text-foreground">
              No cars are listed yet
            </h3>
            <p className="mt-2 text-sm text-muted">
              Check back soon to see available rides.
            </p>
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
