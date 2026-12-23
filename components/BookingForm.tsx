"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { api, ApiEnvelope, getApiError, TOKEN_KEY } from "@/lib/api";

type BookingResult = {
  id: string;
  carId: string;
  startDate: string;
  endDate: string;
  totalPrice: number | string;
  status: string;
};

type BookingFormProps = {
  carId: string;
  pricePerDay: number | string;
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

export default function BookingForm({ carId, pricePerDay, bookedDates, onDatesConflict }: BookingFormProps) {
  const router = useRouter();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [booking, setBooking] = useState<BookingResult | null>(null);
  const bookedDateSet = new Set(bookedDates);
  const dayCount = startDate && endDate ? dayDifference(startDate, endDate) + 1 : 0;
  const estimatedTotal = dayCount > 0 ? Number(pricePerDay) * dayCount : 0;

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
    if ([...bookedDateSet].some((date) => date >= startDate && date <= endDate)) {
      toast.error("Your selected range includes an unavailable date.");
      return;
    }

    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      router.push(`/login?returnTo=${encodeURIComponent(`/cars/${carId}`)}`);
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await api.post<ApiEnvelope<BookingResult>>(
        "/api/bookings",
        { carId, startDate, endDate },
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
      <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5" aria-live="polite">
        <p className="text-sm font-semibold text-emerald-900">Booking request created</p>
        <p className="mt-1 text-xs text-emerald-800">Status: {booking.status} · {formatDate(booking.startDate)} – {formatDate(booking.endDate)}</p>
        <p className="mt-1 text-xs text-emerald-800">Booking ID: {booking.id}</p>
      </section>
    );
  }

  return (
    <form onSubmit={submitBooking} className="mt-5 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <DatePicker label="Pickup date" value={startDate} onChange={handleStartDateChange} bookedDates={bookedDateSet} startDate={startDate} />
        <DatePicker label="Return date" value={endDate} onChange={setEndDate} bookedDates={bookedDateSet} startDate={startDate} isEndDate />
      </div>

      <div className="rounded-xl bg-background p-3.5">
        <div className="flex justify-between text-xs text-muted"><span>Rental duration</span><span className="font-semibold text-foreground">{dayCount > 0 ? `${dayCount} day${dayCount === 1 ? "" : "s"}` : "Select dates"}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="font-medium text-foreground">Estimated total</span><span className="font-bold text-primary">৳{estimatedTotal.toLocaleString("en-BD")}</span></div>
        <p className="mt-1 text-[11px] text-muted">The backend calculates and confirms the final price.</p>
      </div>

      <button type="submit" disabled={isSubmitting || !startDate || !endDate} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "Creating booking…" : "Request booking"}
      </button>
      <p className="text-center text-[11px] leading-5 text-muted">Your selected dates are held for 15 minutes while payment is pending.</p>
    </form>
  );
}
