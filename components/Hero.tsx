const vehicleTypes = ["Any vehicle", "Sedan", "SUV", "Microbus"];

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/60 px-3.5 py-2 text-xs font-medium text-slate-200 backdrop-blur-md sm:text-sm">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
      {children}
    </span>
  );
}

export default function Hero() {
  return (
    <section className="relative flex min-h-[760px] flex-col justify-between overflow-hidden bg-slate-950 px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:min-h-[820px] lg:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=2000&q=85')",
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-slate-950/75" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(220,38,38,0.22),transparent_55%)]" />

      <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
        <div className="hero-enter hero-enter-1 inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-4 py-1.5 text-xs font-medium tracking-wide text-amber-200 sm:text-sm">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="currentColor">
            <path d="m10 1.8 2.2 5 5.4.5-4.1 3.5 1.2 5.2-4.7-2.8-4.7 2.8 1.2-5.2-4.1-3.5 5.4-.5L10 1.8Z" />
          </svg>
          Find your next ride with RideNao
        </div>

        <h1 className="hero-enter hero-enter-2 mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
          Your next journey starts with the <span className="bg-gradient-to-r from-amber-300 via-amber-200 to-primary bg-clip-text text-transparent">right ride.</span>
        </h1>
        <p className="hero-enter hero-enter-3 mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base lg:text-lg lg:leading-8">
          Browse a range of cars, choose the dates that work for you, and make more of every trip.
        </p>

        <div className="hero-enter hero-enter-4 mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <Feature>Cars for every plan</Feature>
          <Feature>Clear daily pricing</Feature>
          <Feature>Simple online booking</Feature>
        </div>
      </div>

      <div className="hero-enter hero-enter-5 relative z-10 mx-auto mt-10 w-full max-w-5xl rounded-2xl border border-white/60 bg-white/95 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:mt-14 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div className="text-left">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">Find your ride</h2>
            <p className="mt-0.5 text-xs text-muted sm:text-sm">Set your trip details to explore available cars.</p>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-primary">Start exploring</span>
        </div>

        <form action="/cars" method="get" className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_1fr_auto]">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Pickup location
            <input
              type="search"
              name="location"
              placeholder="City or area"
              autoComplete="address-level2"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-normal text-foreground outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Vehicle type
            <select
              name="type"
              defaultValue=""
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-normal text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {vehicleTypes.map((type) => (
                <option key={type} value={type === "Any vehicle" ? "" : type.toUpperCase()}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Pickup date
            <input type="date" name="startDate" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-normal text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            Return date
            <input type="date" name="endDate" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-normal text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <button
            type="submit"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:col-span-2 lg:col-span-1"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
              <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m13.2 13.2 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Search cars
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>Pick your dates and we’ll help you find a match.</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-emerald-600" fill="none">
              <path d="m10 2 6 2.2v4.7c0 4-2.5 6.8-6 9.1-3.5-2.3-6-5.1-6-9.1V4.2L10 2Z" stroke="currentColor" strokeWidth="1.5" />
              <path d="m7.2 9.8 1.8 1.8 3.8-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Booking details at a glance
          </span>
        </div>
      </div>
    </section>
  );
}
