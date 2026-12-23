"use client";

import { useState } from "react";
import DatePicker from "@/components/DatePicker";

const vehicleTypes = [
  { value: "", label: "Any vehicle" },
  { value: "SEDAN", label: "Sedan" },
  { value: "SUV", label: "SUV" },
  { value: "MICROBUS", label: "Microbus" },
];

function Feature({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex cursor-default items-center gap-2 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs font-light text-slate-200 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-white/25 hover:bg-slate-900/80 hover:text-white sm:text-sm">
      <span aria-hidden="true" className="shrink-0">
        {icon}
      </span>
      {children}
    </span>
  );
}

export default function Hero() {
  const [vehicleType, setVehicleType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <section className="relative flex min-h-[760px] flex-col justify-between overflow-x-clip bg-slate-950 px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:min-h-[820px] lg:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-70"
        style={{ backgroundImage: "url('/hero-bg.jpeg')" }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/75" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(220,38,38,0.22),transparent_55%)]" />

      <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
        <div className="hero-enter hero-enter-1 inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-4 py-1.5 text-xs font-light tracking-wide text-amber-200 sm:text-sm">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="currentColor">
            <path d="m10 1.8 2.2 5 5.4.5-4.1 3.5 1.2 5.2-4.7-2.8-4.7 2.8 1.2-5.2-4.1-3.5 5.4-.5L10 1.8Z" />
          </svg>
          Find your next ride with RideNao
        </div>

        <h1 className="hero-enter hero-enter-2 mx-auto mt-6 max-w-4xl text-4xl font-normal leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[68px]">
          Wherever you&apos;re headed, start with the <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-primary bg-clip-text text-transparent">right ride.</span>
        </h1>
        <p className="hero-enter hero-enter-3 mx-auto mt-5 max-w-2xl text-sm font-light leading-7 text-slate-300 sm:text-base lg:text-lg lg:leading-8">
          Compare cars that fit your plans, pick your dates, and hit the road with confidence.
        </p>

        <div className="hero-enter hero-enter-4 mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <Feature
            icon={
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 text-amber-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                <circle cx="7" cy="17" r="2" />
                <path d="M9 17h6" />
                <circle cx="17" cy="17" r="2" />
              </svg>
            }
          >
            A car for every plan
          </Feature>
          <Feature
            icon={
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            }
          >
            Upfront daily rates
          </Feature>
          <Feature
            icon={
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
              </svg>
            }
          >
            Book in minutes
          </Feature>
        </div>
      </div>

      <div className="hero-enter hero-enter-5 relative z-10 mx-auto mt-10 w-full max-w-5xl rounded-md border border-white/60 bg-white/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:mt-14 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div className="text-left">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">Find your ride</h2>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">Set your trip details to explore available cars.</p>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-primary">Start exploring</span>
        </div>

        <form action="/cars" method="get" className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.35fr_1fr_1fr_auto]">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Pickup location
            <input
              type="search"
              name="location"
              placeholder="City or area"
              autoComplete="address-level2"
              className="h-12 w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 text-sm font-normal text-foreground outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Vehicle type
            <span className="relative block">
              <select name="type" value={vehicleType} onChange={(event) => setVehicleType(event.target.value)} className="h-12 w-full appearance-none rounded-md border border-slate-200 bg-gradient-to-br from-white to-slate-50 px-3.5 pr-10 text-sm font-medium text-foreground shadow-sm outline-none transition hover:border-slate-300 hover:shadow focus:border-primary focus:ring-2 focus:ring-primary/20">
                {vehicleTypes.map((type) => <option key={type.value || "any"} value={type.value}>{type.label}</option>)}
              </select>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-primary" fill="none"><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </label>
          <DatePicker label="Pickup date" value={startDate} minDate={today} onChange={(value) => { setStartDate(value); if (endDate && endDate < value) setEndDate(""); }} />
          <DatePicker label="Return date" value={endDate} minDate={today} disabledBefore={startDate || undefined} onChange={setEndDate} />
          <input type="hidden" name="startDate" value={startDate} />
          <input type="hidden" name="endDate" value={endDate} />
          <button
            type="submit"
            className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:col-span-2 lg:col-span-1"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
              <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Search cars
          </button>
        </form>

        <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>Pick your dates and we’ll help you find a match.</span>
        </div>
      </div>
    </section>
  );
}
