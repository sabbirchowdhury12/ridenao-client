"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { CalendarDays, Camera, CarFront, Check, Clock3, Fuel, MapPin, Settings2, Users } from "lucide-react";
import { api, ApiEnvelope, getApiError, TOKEN_KEY } from "@/lib/api";
import { Car } from "@/types/car";

type BookingResult = {
  id: string;
  carId: string;
  startDate: string;
  endDate: string;
  pickupTime: string | null;
  returnTime: string | null;
  pickupLocation: string | null;
  dropoffLocation: string | null;
  totalPrice: number | string;
  status: string;
};

type BookingFormProps = {
  car: Car;
  bookedDates: string[];
  onDatesConflict: () => void;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function dateKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function parseDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function dayDifference(start: string, end: string) {
  return Math.floor((parseDate(end).getTime() - parseDate(start).getTime()) / DAY_MS);
}

function formatDate(value: string) {
  return parseDate(value).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function DatePicker({
  label,
  value,
  onChange,
  bookedDates,
  startDate,
  isEndDate = false,
}: {
  label: string;
  value: string;
  onChange: (date: string) => void;
  bookedDates: Set<string>;
  startDate: string;
  isEndDate?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const todayKey = dateKey(new Date());
  const initialDate = value ? parseDate(value) : new Date();
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(Date.UTC(initialDate.getUTCFullYear(), initialDate.getUTCMonth(), 1)));
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const monthStart = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingDays = monthStart.getUTCDay();
  const monthLabel = visibleMonth.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const currentMonth = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));

  function isDisabled(day: number) {
    const key = dateKey(new Date(Date.UTC(year, month, day)));
    if (key < todayKey || bookedDates.has(key)) return true;
    if (isEndDate && !startDate) return true;
    if (!isEndDate || !startDate) return false;
    if (key < startDate || dayDifference(startDate, key) > 29) return true;
    return [...bookedDates].some((booked) => booked >= startDate && booked <= key);
  }

  function shiftMonth(offset: number) {
    setVisibleMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + offset, 1)));
  }

  return (
    <div className="relative">
      <span className="mb-1.5 block text-xs font-semibold text-foreground">{label}</span>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-11 w-full items-center justify-between rounded-xl border border-border bg-white px-3 text-left text-sm outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15"
      >
        <span className={value ? "text-foreground" : "text-slate-400"}>{value ? formatDate(value) : "Choose a date"}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-muted" fill="none"><rect x="3" y="4.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M6.5 2.5v4m7-4v4M3.5 8.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      </button>

      {isOpen && (
        <div role="dialog" aria-label={`${label} calendar`} className="absolute left-0 top-full z-30 mt-2 w-[min(19rem,calc(100vw-3rem))] rounded-2xl border border-border bg-white p-4 shadow-xl shadow-slate-900/15">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={monthStart <= currentMonth} onClick={() => shiftMonth(-1)} className="grid size-8 place-items-center rounded-lg text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-30">‹</button>
            <p className="text-sm font-semibold text-foreground">{monthLabel}</p>
            <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="grid size-8 place-items-center rounded-lg text-foreground hover:bg-background">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day} className="py-1">{day}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingDays }, (_, index) => <span key={`empty-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const key = dateKey(new Date(Date.UTC(year, month, day)));
              const disabled = isDisabled(day);
              const selected = value === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  aria-label={`${formatDate(key)}${bookedDates.has(key) ? ", unavailable" : ""}`}
                  onClick={() => { onChange(key); setIsOpen(false); }}
                  className={`aspect-square rounded-lg text-xs font-medium transition ${selected ? "bg-primary text-white" : disabled ? "cursor-not-allowed text-slate-300 line-through" : "text-foreground hover:bg-red-50 hover:text-primary"}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-[11px] text-muted">
            <span className="size-2 rounded-full bg-slate-300" /> Past and unavailable dates can’t be selected.
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingForm({ car, bookedDates, onDatesConflict }: BookingFormProps) {
  const router = useRouter();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [pickupLocation, setPickupLocation] = useState(car.location);
  const [dropoffLocation, setDropoffLocation] = useState(car.location);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [booking, setBooking] = useState<BookingResult | null>(null);
  const bookedDateSet = new Set(bookedDates);
  const dayCount = startDate && endDate ? dayDifference(startDate, endDate) + 1 : 0;
  const estimatedTotal = dayCount > 0 ? Number(car.pricePerDay) * dayCount : 0;
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(pickupLocation || car.location)}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickupLocation)}&destination=${encodeURIComponent(dropoffLocation)}`;
  const fieldClass = "h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";
  const specs = [
    { icon: CarFront, label: car.type },
    { icon: Settings2, label: car.transmission.toLowerCase() },
    { icon: Fuel, label: car.fuelType.toLowerCase() },
    { icon: Users, label: `${car.seats} seats` },
  ];

  function handleStartDateChange(value: string) {
    setStartDate(value);
    if (endDate && (endDate < value || dayDifference(value, endDate) > 29 || [...bookedDateSet].some((date) => date >= value && date <= endDate))) {
      setEndDate("");
    }
  }

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!startDate || !endDate) {
      toast.error("Choose both pickup and return dates.");
      return;
    }
    if (endDate < startDate || dayCount > 30) {
      toast.error("Choose a valid trip of 30 days or fewer.");
      return;
    }
    if (startDate === endDate && returnTime <= pickupTime) {
      toast.error("Return time must be after pickup time for a same-day booking.");
      return;
    }
    if (pickupLocation.trim().length < 3 || dropoffLocation.trim().length < 3) {
      toast.error("Enter both pickup and drop-off locations.");
      return;
    }
    if ([...bookedDateSet].some((date) => date >= startDate && date <= endDate)) {
      toast.error("Your selected range includes an unavailable date.");
      return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      router.push(`/login?returnTo=${encodeURIComponent(`/cars/${car.id}`)}`);
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await api.post<ApiEnvelope<BookingResult>>(
        "/api/bookings",
        { carId: car.id, startDate, endDate, pickupTime, returnTime, pickupLocation: pickupLocation.trim(), dropoffLocation: dropoffLocation.trim() },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setBooking(data.data);
      toast.success("Booking request created.");
    } catch (error) {
      const status = typeof error === "object" && error !== null && "response" in error
        ? (error as { response?: { status?: number } }).response?.status
        : undefined;
      if (status === 409) {
        toast.error(getApiError(error, "Those dates are no longer available. Choose different dates."));
        setStartDate("");
        setEndDate("");
        onDatesConflict();
      } else {
        toast.error(getApiError(error, "Could not create the booking. Please try again."));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (booking) {
    return (
      <section className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5" aria-live="polite">
        <p className="text-sm font-semibold text-emerald-900">Booking request created</p>
        <p className="mt-1 text-xs text-emerald-800">{formatDate(booking.startDate)} at {booking.pickupTime ?? pickupTime} – {formatDate(booking.endDate)} at {booking.returnTime ?? returnTime}</p>
        <p className="mt-1 text-xs text-emerald-800">Pickup: {booking.pickupLocation ?? pickupLocation} · Drop-off: {booking.dropoffLocation ?? dropoffLocation}</p>
        <p className="mt-1 text-xs text-emerald-800">Status: {booking.status} · Total: ৳{Number(booking.totalPrice).toLocaleString("en-BD")}</p>
        <p className="mt-1 text-xs text-emerald-800">Booking ID: {booking.id}</p>
      </section>
    );
  }

  return (
    <form onSubmit={submitBooking} className="mt-5">
      <div className="mb-5 flex flex-col gap-4 rounded-xl border border-border bg-white p-3 sm:flex-row sm:items-center">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-24 sm:w-36">
          {car.imageUrl ? <div role="img" aria-label={`${car.name} photo`} className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${car.imageUrl}")` }} /> : <div className="flex h-full items-center justify-center text-xs text-muted"><CarFront aria-hidden="true" className="size-7" /></div>}
          {car.imageUrl && <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-slate-950/70 px-2 py-1 text-[10px] font-medium text-white"><Camera aria-hidden="true" className="size-3" /> Car photo</span>}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-foreground">{car.name}</h3>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-muted">
            {specs.map(({ icon: Icon, label }) => <span key={label} className="inline-flex items-center gap-1"><Icon aria-hidden="true" className="size-3.5" />{label}</span>)}
          </div>
          <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted"><MapPin aria-hidden="true" className="size-3.5" />{car.location}</p>
        </div>
        <div className="shrink-0 border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <p className="text-xl font-bold text-primary">৳{Number(car.pricePerDay).toLocaleString("en-BD")}</p>
          <p className="text-xs text-muted">per day</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
        <div className="space-y-5">
          <section aria-labelledby="booking-dates-title">
            <h3 id="booking-dates-title" className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground"><CalendarDays aria-hidden="true" className="size-4 text-primary" />Date &amp; time selection</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <DatePicker label="Pickup date" value={startDate} onChange={handleStartDateChange} bookedDates={bookedDateSet} startDate={startDate} />
              <DatePicker label="Return date" value={endDate} onChange={setEndDate} bookedDates={bookedDateSet} startDate={startDate} isEndDate />
              <label className="grid gap-1.5 text-xs font-semibold text-foreground">Pickup time<input type="time" required value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} className={fieldClass} /></label>
              <label className="grid gap-1.5 text-xs font-semibold text-foreground">Return time<input type="time" required value={returnTime} onChange={(event) => setReturnTime(event.target.value)} className={fieldClass} /></label>
            </div>
            <p className="mt-2 text-[11px] text-muted">Bookings reserve the selected dates. Times are your pickup and return preferences.</p>
          </section>

          <section aria-labelledby="booking-location-title">
            <h3 id="booking-location-title" className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground"><MapPin aria-hidden="true" className="size-4 text-primary" />Pickup &amp; drop-off location</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-xs font-semibold text-foreground">Pickup address<input required minLength={3} maxLength={200} value={pickupLocation} onChange={(event) => setPickupLocation(event.target.value)} className={fieldClass} placeholder={`Pickup point in ${car.location}`} /><span className="font-normal text-muted">Car listed in {car.location}</span></label>
              <label className="grid gap-1.5 text-xs font-semibold text-foreground">Drop-off address<input required minLength={3} maxLength={200} value={dropoffLocation} onChange={(event) => setDropoffLocation(event.target.value)} className={fieldClass} placeholder="Enter return location" /></label>
            </div>
            <div className="mt-3 overflow-hidden rounded-lg border border-border bg-slate-100">
              <div className="h-40 sm:h-44"><iframe title={`Google Map showing pickup near ${pickupLocation || car.location}`} src={mapUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" /></div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-white px-3 py-2 text-xs"><span className="text-muted">Map preview for pickup location</span><a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:text-primary-hover">View pickup and drop-off directions</a></div>
            </div>
          </section>

          {bookedDates.length > 0 && (
            <section aria-label="Unavailable dates" className="rounded-lg border border-amber-100 bg-amber-50/70 p-3">
              <h3 className="text-xs font-semibold text-amber-900">Unavailable dates</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {bookedDates.slice(0, 6).map((date) => <span key={date} className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-amber-900">{formatDate(date)}</span>)}
                {bookedDates.length > 6 && <span className="px-1 py-1 text-[11px] text-amber-900">+{bookedDates.length - 6} more</span>}
              </div>
            </section>
          )}
        </div>

        <aside aria-labelledby="booking-summary-title" className="h-fit rounded-xl border border-border bg-slate-50 p-4">
          <h3 id="booking-summary-title" className="flex items-center gap-2 text-sm font-semibold text-foreground"><CalendarDays aria-hidden="true" className="size-4 text-primary" />Booking summary</h3>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-3"><dt className="text-muted">Pickup</dt><dd className="text-right font-medium text-foreground">{startDate ? `${formatDate(startDate)} · ${pickupTime}` : "Choose date and time"}</dd></div>
            <div className="flex items-start justify-between gap-3"><dt className="text-muted">Return</dt><dd className="text-right font-medium text-foreground">{endDate ? `${formatDate(endDate)} · ${returnTime}` : "Choose date and time"}</dd></div>
            <div className="flex items-start justify-between gap-3"><dt className="text-muted">Pickup location</dt><dd className="max-w-[65%] text-right font-medium text-foreground">{pickupLocation || "Enter pickup address"}</dd></div>
            <div className="flex items-start justify-between gap-3"><dt className="text-muted">Drop-off location</dt><dd className="max-w-[65%] text-right font-medium text-foreground">{dropoffLocation || "Enter drop-off address"}</dd></div>
            <div className="flex items-start justify-between gap-3 border-t border-border pt-3"><dt className="text-muted">Rental duration</dt><dd className="font-semibold text-foreground">{dayCount > 0 ? `${dayCount} day${dayCount === 1 ? "" : "s"}` : "—"}</dd></div>
            <div className="flex items-start justify-between gap-3"><dt className="text-muted">Daily rate</dt><dd className="font-medium text-foreground">৳{Number(car.pricePerDay).toLocaleString("en-BD")}</dd></div>
            <div className="flex items-start justify-between gap-3 border-t border-border pt-3 text-sm"><dt className="font-semibold text-foreground">Estimated total</dt><dd className="font-bold text-primary">৳{estimatedTotal.toLocaleString("en-BD")}</dd></div>
          </dl>
          <p className="mt-3 text-[11px] leading-5 text-muted">The server confirms the final price when you submit.</p>
        </aside>
      </div>

      <button type="submit" disabled={isSubmitting || !startDate || !endDate} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "Creating booking…" : <><Check aria-hidden="true" className="size-4" />Confirm Booking</>}
      </button>
      <p className="mt-2 text-center text-[11px] leading-5 text-muted"><Clock3 aria-hidden="true" className="mr-1 inline size-3.5 align-[-2px]" />When the request is created, the server holds these dates for 15 minutes while payment is pending.</p>
    </form>
  );
}
