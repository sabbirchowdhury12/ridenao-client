import Link from "next/link";
import { Car } from "@/types/car";

function formatPrice(value: number | string) {
  return `৳${Number(value).toLocaleString("en-BD")}`;
}

function SeatsIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-slate-400" fill="none"><circle cx="7" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.4" /><path d="M2.8 15.5v-1.2A3.8 3.8 0 0 1 6.6 10.5h.8a3.8 3.8 0 0 1 3.8 3.8v1.2H2.8Zm9.2-9.8a2.5 2.5 0 0 1 0 4.8m1.2 1.2a3.5 3.5 0 0 1 3 3.4v.4h-2.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function TransmissionIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-slate-400" fill="none"><path d="M5 4v12m5-12v12m5-12v12M5 7h10M5 12h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /><circle cx="5" cy="4" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.2" /><circle cx="10" cy="4" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.2" /><circle cx="15" cy="4" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.2" /></svg>;
}

function FuelIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-slate-400" fill="none"><path d="M4 17V4.5A1.5 1.5 0 0 1 5.5 3h6A1.5 1.5 0 0 1 13 4.5V17M3 17h11M6 6h5v4H6zM13 7h1.5l2 2.5V14a1.5 1.5 0 0 1-3 0v-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function CarCard({ car }: { car: Car }) {
  const detailsHref = `/cars/${car.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white transition-colors duration-300 hover:border-red-300">
      <div className="p-4 pb-0 sm:p-5 sm:pb-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" /> Available
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">{car.type}</span>
        </div>

        <div className="mt-3 min-h-12">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">{car.brand} · {car.location}</p>
          <Link href={detailsHref} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <h3 className="mt-0.5 truncate text-lg font-semibold text-foreground transition-colors duration-200 group-hover:text-primary sm:text-xl">{car.name}</h3>
          </Link>
        </div>

        <Link href={detailsHref} aria-label={`View ${car.brand} ${car.name} details`} className="relative my-3 block h-60 w-full overflow-hidden rounded-md bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-72">
          <div role="img" aria-label={`${car.brand} ${car.name}`} className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={{ backgroundImage: `url("${car.imageUrl}")` }} />
          <span className="absolute right-2.5 top-2.5 rounded-sm bg-white/95 px-2 py-0.5 text-[11px] font-medium text-slate-700">{car.modelYear}</span>
        </Link>

        <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center text-[11px] font-medium text-slate-600 sm:text-xs">
          <div className="flex items-center justify-center gap-1"><SeatsIcon /><span>{car.seats} seats</span></div>
          <div className="flex items-center justify-center gap-1 border-x border-slate-100 px-1"><TransmissionIcon /><span className="truncate">{car.transmission.toLowerCase()}</span></div>
          <div className="flex items-center justify-center gap-1"><FuelIcon /><span className="truncate">{car.fuelType.toLowerCase()}</span></div>
        </div>

        <div className="my-3 grid grid-cols-1 gap-2 rounded-md bg-slate-50 p-2.5 text-center">
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Daily rate</span>
          <span className="text-base font-semibold text-primary sm:text-lg">{formatPrice(car.pricePerDay)} <span className="text-xs font-normal text-slate-500">/ day</span></span>
        </div>

        <p className="flex items-center justify-center gap-1.5 pb-3 text-xs font-medium text-slate-500">
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 text-emerald-500" fill="none"><path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Listed by {car.owner.name}
        </p>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 p-4 pt-0">
        <Link href={detailsHref} className="flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">View details</Link>
        <Link href={`${detailsHref}#booking`} className="flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5" fill="none"><rect x="3" y="4.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M6.5 2.5v4m7-4v4M3.5 8.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          Book now
        </Link>
      </div>
    </article>
  );
}
