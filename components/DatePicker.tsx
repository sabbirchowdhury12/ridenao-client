"use client";

import { useState } from "react";

const DAY_MS = 24 * 60 * 60 * 1000;
function dateKey(date: Date) { return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`; }
function parseDate(value: string) { return new Date(`${value}T00:00:00.000Z`); }
function formatDate(value: string) { return parseDate(value).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }

export default function DatePicker({ label, value, onChange, minDate, disabledBefore }: { label: string; value: string; onChange: (value: string) => void; minDate: string; disabledBefore?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedDate = value ? parseDate(value) : parseDate(minDate);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(Date.UTC(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1)));
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const monthStart = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingDays = monthStart.getUTCDay();
  const monthLabel = visibleMonth.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const minMonth = new Date(`${minDate}T00:00:00.000Z`);
  const todayMonth = new Date(Date.UTC(minMonth.getUTCFullYear(), minMonth.getUTCMonth(), 1));
  const disabled = (day: number) => {
    const key = dateKey(new Date(Date.UTC(year, month, day)));
    return key < minDate || Boolean(disabledBefore && key < disabledBefore);
  };
  return <div className="relative"><span className="mb-1.5 block text-xs font-semibold text-foreground">{label}</span><button type="button" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)} className="flex h-12 w-full items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 text-left text-sm font-normal outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20"><span className={value ? "text-foreground" : "text-slate-400"}>{value ? formatDate(value) : "Choose a date"}</span><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 text-muted" fill="none"><rect x="3" y="4.5" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M6.5 2.5v4m7-4v4M3.5 8.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button>{isOpen && <div role="dialog" aria-label={`${label} calendar`} className="absolute left-0 top-full z-30 mt-2 w-[min(19rem,calc(100vw-3rem))] rounded-2xl border border-border bg-white p-4 shadow-xl shadow-slate-900/15"><div className="mb-3 flex items-center justify-between"><button type="button" aria-label="Previous month" disabled={monthStart <= todayMonth} onClick={() => setVisibleMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1)))} className="grid size-8 place-items-center rounded-lg text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-30">‹</button><p className="text-sm font-semibold text-foreground">{monthLabel}</p><button type="button" aria-label="Next month" onClick={() => setVisibleMonth((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 1)))} className="grid size-8 place-items-center rounded-lg text-foreground hover:bg-background">›</button></div><div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => <span key={day} className="py-1">{day}</span>)}</div><div className="grid grid-cols-7 gap-1">{Array.from({ length: leadingDays }, (_, index) => <span key={`empty-${index}`} />)}{Array.from({ length: daysInMonth }, (_, index) => { const day = index + 1; const key = dateKey(new Date(Date.UTC(year, month, day))); const isDisabled = disabled(day); const selected = value === key; return <button key={key} type="button" disabled={isDisabled} aria-pressed={selected} onClick={() => { onChange(key); setIsOpen(false); }} className={`aspect-square rounded-lg text-xs font-medium transition ${selected ? "bg-primary text-white" : isDisabled ? "cursor-not-allowed text-slate-300" : "text-foreground hover:bg-red-50 hover:text-primary"}`}>{day}</button>; })}</div><p className="mt-3 border-t border-border pt-3 text-[11px] text-muted">Dates before today are unavailable.</p></div>}</div>;
}

export { DAY_MS, dateKey, parseDate };
