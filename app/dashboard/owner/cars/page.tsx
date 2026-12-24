"use client";

import Link from "next/link";
import DashboardIcon from "@/components/DashboardIcon";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, dashboardPath, getApiError, TOKEN_KEY } from "@/lib/api";
import { Car, CarType, FuelType, Transmission } from "@/types/car";
import OwnerDashboardNav from "@/components/OwnerDashboardNav";
import FilterSelect from "@/components/FilterSelect";

type CarForm = {
  name: string; brand: string; type: CarType; modelYear: string; registrationNumber: string;
  seats: string; transmission: Transmission; fuelType: FuelType; location: string;
  pricePerDay: string; imageUrl: string; imagesText: string; featuresText: string;
  mileage: string; bootSpace: string; rentalPolicy: string; description: string;
};
const emptyForm: CarForm = { name: "", brand: "", type: "SEDAN", modelYear: "2024", registrationNumber: "", seats: "5", transmission: "AUTOMATIC", fuelType: "PETROL", location: "", pricePerDay: "", imageUrl: "", imagesText: "", featuresText: "", mileage: "", bootSpace: "", rentalPolicy: "", description: "" };
const price = (value: number | string) => `৳${Number(value).toLocaleString("en-BD")}`;

function toForm(car?: Car): CarForm {
  return car ? {
    name: car.name, brand: car.brand, type: car.type, modelYear: String(car.modelYear), registrationNumber: car.registrationNumber,
    seats: String(car.seats), transmission: car.transmission, fuelType: car.fuelType, location: car.location,
    pricePerDay: String(car.pricePerDay), imageUrl: car.imageUrl, imagesText: (car.images ?? []).join("\n"),
    featuresText: (car.features ?? []).join("\n"), mileage: car.mileage ?? "", bootSpace: car.bootSpace == null ? "" : String(car.bootSpace),
    rentalPolicy: car.rentalPolicy ?? "", description: car.description ?? "",
  } : emptyForm;
}

export default function MyCarsPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [inventoryFilter, setInventoryFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [form, setForm] = useState<CarForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingDeactivate, setPendingDeactivate] = useState<Car | null>(null);
  const [deactivating, setDeactivating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.replace(`/login?returnTo=${encodeURIComponent("/dashboard/owner/cars")}`); return; }
    if (user.role !== "OWNER") router.replace(dashboardPath(user.role));
  }, [isLoading, router, user]);

  useEffect(() => {
    if (isLoading || user?.role !== "OWNER") return;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    let active = true;
    api.get<ApiEnvelope<Car[]>>("/api/cars/mine", { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { if (active) { setCars(data.data); setError(""); } })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason, "Could not load your cars.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isLoading, reloadKey, user]);

  const filteredCars = useMemo(() => cars.filter((car) => {
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [car.name, car.brand, car.registrationNumber, car.location].some((value) => value.toLowerCase().includes(term));
    return matchesQuery && (inventoryFilter === "ALL" || (inventoryFilter === "ACTIVE" ? car.isActive : !car.isActive));
  }), [cars, inventoryFilter, query]);

  const openCreate = () => { setEditingCar(null); setForm(emptyForm); setFormOpen(true); };
  const openEdit = (car: Car) => { setEditingCar(car); setForm(toForm(car)); setFormOpen(true); };
  const refresh = () => { setLoading(true); setReloadKey((value) => value + 1); };

  const submitCar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const token = window.localStorage.getItem(TOKEN_KEY);
    const body = {
      name: form.name,
      brand: form.brand,
      type: form.type,
      modelYear: Number(form.modelYear),
      registrationNumber: form.registrationNumber,
      seats: Number(form.seats),
      transmission: form.transmission,
      fuelType: form.fuelType,
      location: form.location,
      pricePerDay: Number(form.pricePerDay),
      imageUrl: form.imageUrl,
      images: form.imagesText.split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
      features: form.featuresText.split(/\r?\n/).map((feature) => feature.trim()).filter(Boolean),
      mileage: form.mileage.trim() || null,
      bootSpace: form.bootSpace.trim() ? Number(form.bootSpace) : null,
      rentalPolicy: form.rentalPolicy.trim() || null,
      description: form.description.trim() || null,
    };
    try {
      if (editingCar) await api.patch(`/api/cars/${editingCar.id}`, body, { headers: { Authorization: `Bearer ${token}` } });
      else await api.post("/api/cars", body, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(editingCar ? "Car listing updated" : "Car listed successfully");
      setFormOpen(false);
      refresh();
    } catch (reason) {
      toast.error(getApiError(reason, "Could not save this car listing."));
    } finally {
      setSaving(false);
    }
  };

  const deactivateCar = async () => {
    if (!pendingDeactivate) return;
    setDeactivating(true);
    try {
      const token = window.localStorage.getItem(TOKEN_KEY);
      await api.delete(`/api/cars/${pendingDeactivate.id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Car removed from public listings");
      setPendingDeactivate(null);
      refresh();
    } catch (reason) {
      toast.error(getApiError(reason, "Could not remove this car listing."));
    } finally {
      setDeactivating(false);
    }
  };

  if (isLoading || !user || user.role !== "OWNER") return <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-background"><p className="text-sm text-muted">Loading your car inventory…</p></main>;

  const activeCount = cars.filter((car) => car.isActive).length;
  const inactiveCount = cars.length - activeCount;
  const inputClass = "h-11 w-full rounded-md border border-border bg-white px-3 text-sm text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/15";
  const labelClass = "grid gap-1.5 text-xs font-semibold text-slate-700";

  return <main className="flex min-h-[calc(100vh-9rem)] flex-1 bg-background">
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface p-5 md:block"><p className="px-3 pb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Owner workspace</p><nav aria-label="Owner dashboard" className="space-y-1"><Link href="/dashboard/owner" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Overview" />Overview</Link><Link href="/dashboard/owner/cars" aria-current="page" className="flex items-center gap-3 rounded-md bg-red-50 px-3 py-2.5 text-sm font-semibold text-primary"><DashboardIcon name="My cars" />My cars</Link><Link href="/dashboard/owner/bookings" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-background"><DashboardIcon name="Booking requests" />Booking requests</Link></nav></aside>
    <div className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
      <OwnerDashboardNav active="/dashboard/owner/cars" />
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3"><div><h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">My cars</h1><p className="mt-1 text-sm text-muted">Manage your listings and keep your vehicle details up to date.</p></div><div className="flex items-center gap-3"><button type="button" onClick={() => { logout(); router.replace("/"); }} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none"><path d="M8 3.5H4.5v13H8m3-10 3.5 3.5L11 13.5M7 10h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>Log out</button></div></header>
      <section aria-label="Inventory summary" className="mb-6 grid gap-4 sm:grid-cols-3"><article className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm font-medium text-muted">Total vehicles</p><p className="mt-2 text-2xl font-semibold text-foreground">{cars.length}</p></article><article className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm font-medium text-muted">Active listings</p><p className="mt-2 text-2xl font-semibold text-foreground">{activeCount}</p></article><article className="rounded-md border border-border bg-surface p-5 shadow-sm"><p className="text-sm font-medium text-muted">Removed listings</p><p className="mt-2 text-2xl font-semibold text-foreground">{inactiveCount}</p></article></section>
      <section className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5 sm:px-6"><div><h2 className="text-lg font-semibold text-foreground">Your inventory</h2><p className="mt-1 text-sm text-muted">{filteredCars.length} of {cars.length} listings</p></div><button type="button" onClick={openCreate} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"><span aria-hidden="true">+</span> Add a car</button></div>
        <div className="grid gap-3 border-b border-border p-5 sm:grid-cols-[1fr_190px] sm:px-6"><label className="grid gap-1 text-xs font-semibold text-slate-600">Search inventory<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Car, brand, registration, location" className={inputClass} /></label><label className="grid gap-1 text-xs font-semibold text-slate-600">Listing status<FilterSelect label="Listing status" value={inventoryFilter} onChange={(value) => setInventoryFilter(value as typeof inventoryFilter)} options={[{ value: "ALL", label: "All listings" }, { value: "ACTIVE", label: "Active" }, { value: "INACTIVE", label: "Removed" }]} /></label></div>
        {loading ? <div aria-label="Loading car inventory" className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">{[0, 1, 2].map((item) => <div key={item} className="h-96 animate-pulse rounded-md bg-background" />)}</div> : error ? <div className="p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={refresh} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div> : filteredCars.length === 0 ? <div className="px-5 py-14 text-center sm:px-8"><div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-50 text-2xl text-primary">⌕</div><h3 className="mt-4 text-lg font-semibold text-foreground">{cars.length === 0 ? "Your inventory is empty" : "No listings match"}</h3><p className="mt-2 text-sm text-muted">{cars.length === 0 ? "Add your first car to start receiving booking requests." : "Try another search or listing status."}</p>{cars.length === 0 && <button type="button" onClick={openCreate} className="mt-5 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white">Add your first car</button>}</div> : <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">{filteredCars.map((car) => <article key={car.id} className="overflow-hidden rounded-md border border-border bg-white"><div className="relative h-48 bg-slate-100">{car.imageUrl ? <img src={car.imageUrl} alt={`${car.brand} ${car.name}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted">No photo</div>}<span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${car.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{car.isActive ? "Active listing" : "Removed"}</span><span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700">{car.type}</span></div><div className="p-4"><p className="text-xs font-semibold uppercase tracking-wider text-primary">{car.brand} · {car.location}</p><h3 className="mt-1 truncate text-lg font-semibold text-foreground">{car.name}</h3><p className="mt-2 text-sm text-muted">{car.modelYear} · {car.seats} seats · {car.transmission.toLowerCase()} · {car.fuelType.toLowerCase()}</p><div className="mt-4 flex items-end justify-between border-t border-border pt-3"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Daily rate</p><p className="mt-0.5 font-bold text-foreground">{price(car.pricePerDay)} <span className="text-xs font-normal text-muted">/ day</span></p></div><span className="max-w-28 truncate text-right text-xs text-muted">{car.registrationNumber}</span></div><div className="mt-4 flex gap-2"><button type="button" onClick={() => openEdit(car)} className="flex-1 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-background">Edit details</button>{car.isActive && <button type="button" onClick={() => setPendingDeactivate(car)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>}</div>{!car.isActive && <p className="mt-3 text-xs text-muted">This car is hidden from public search. Existing booking history is preserved.</p>}</div></article>)}</div>}
      </section>
      {pendingDeactivate && <div className="mt-5 rounded-md border border-amber-200 bg-amber-50 p-4 sm:flex sm:items-center sm:justify-between sm:gap-4"><div><h3 className="text-sm font-semibold text-amber-900">Remove {pendingDeactivate.name} from public listings?</h3><p className="mt-1 text-sm text-amber-800">This hides the car from search. Existing bookings and history stay intact.</p></div><div className="mt-3 flex shrink-0 gap-2 sm:mt-0"><button type="button" disabled={deactivating} onClick={() => setPendingDeactivate(null)} className="rounded-lg border border-amber-300 px-3 py-2 text-sm font-semibold text-amber-900">Keep listing</button><button type="button" disabled={deactivating} onClick={() => void deactivateCar()} className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{deactivating ? "Removing…" : "Confirm remove"}</button></div></div>}
    </div>
    {formOpen && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="car-form-title" className="my-auto w-full max-w-3xl rounded-md bg-surface shadow-xl"><header className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6"><div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Owner inventory</p><h2 id="car-form-title" className="mt-1 text-xl font-semibold text-foreground">{editingCar ? "Edit car listing" : "Add a car listing"}</h2></div><button type="button" disabled={saving} onClick={() => setFormOpen(false)} aria-label="Close car form" className="rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground">Close</button></header><form onSubmit={(event) => void submitCar(event)} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"><label className={labelClass}>Car name<input required minLength={2} maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="e.g. Corolla Cross" /></label><label className={labelClass}>Brand<input required maxLength={50} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={inputClass} placeholder="Toyota" /></label><label className={labelClass}>Ve-icle type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CarType })} className={inputClass}><option value="SEDAN">Sedan</option><option value="SUV">SUV</option><option value="MICROBUS">Microbus</option></select></label><label className={labelClass}>Model year<input required type="number" min="1980" max={new Date().getFullYear() + 1} value={form.modelYear} onChange={(e) => setForm({ ...form, modelYear: e.target.value })} className={inputClass} /></label><label className={labelClass}>Registration number<input required minLength={3} maxLength={30} value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value.toUpperCase() })} className={inputClass} placeholder="DHAKA-GA-12-3456" /></label><label className={labelClass}>Seats<input required type="number" min="1" max="60" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} className={inputClass} /></label><label className={labelClass}>Transmission<select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value as Transmission })} className={inputClass}><option value="AUTOMATIC">Automatic</option><option value="MANUAL">Manual</option></select></label><label className={labelClass}>Fuel type<select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value as FuelType })} className={inputClass}><option value="PETROL">Petrol</option><option value="OCTANE">Octane</option><option value="CNG">CNG</option><option value="HYBRID">Hybrid</option><option value="DIESEL">Diesel</option></select></label><label className={labelClass}>Location<input required minLength={2} maxLength={100} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="Dhaka" /></label><label className={labelClass}>Daily price (BDT)<input required type="number" min="1" max="1000000" value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })} className={inputClass} /></label><label className={`${labelClass} sm:col-span-2`}>Car image URL<input required type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={inputClass} placeholder="https://…" /></label><label className={`${labelClass} sm:col-span-2`}>Description<textarea maxLength={1000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Optional details about your car" /></label><label className={`${labelClass} sm:col-span-2`}>Gallery image URLs (one per line)<textarea rows={3} value={form.imagesText} onChange={(e) => setForm({ ...form, imagesText: e.target.value })} className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="https://..." /><span className="font-normal text-muted">The cover image above is shown first. Add up to 20 additional image URLs.</span></label><label className={`${labelClass} sm:col-span-2`}>Features (one per line)<textarea rows={3} value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Air conditioning&#10;Bluetooth audio" /></label><label className={labelClass}>Mileage<input maxLength={50} value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} className={inputClass} placeholder="e.g. 18–22 km/L" /></label><label className={labelClass}>Boot space (litres)<input type="number" min="0" max="100000" value={form.bootSpace} onChange={(e) => setForm({ ...form, bootSpace: e.target.value })} className={inputClass} placeholder="e.g. 268" /></label><label className={`${labelClass} sm:col-span-2`}>Rental policy<textarea maxLength={3000} rows={4} value={form.rentalPolicy} onChange={(e) => setForm({ ...form, rentalPolicy: e.target.value })} className="rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" placeholder="Licence, fuel, return, and usage terms" /></label><div className="flex justify-end gap-2 border-t border-border pt-4 sm:col-span-2"><button type="button" disabled={saving} onClick={() => setFormOpen(false)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : editingCar ? "Save changes" : "Create listing"}</button></div></form></section></div>}
  </main>;
}

