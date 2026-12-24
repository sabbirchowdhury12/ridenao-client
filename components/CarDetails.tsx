"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/components/AuthProvider";
import { api, ApiEnvelope, getApiError } from "@/lib/api";
import { Car as CarData } from "@/types/car";
import BookingForm from "@/components/BookingForm";
import ScrollReveal from "@/components/ScrollReveal";

type DetailTab = "about" | "features" | "policy";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function displayEnum(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

type SpecIconName = "car" | "calendar" | "seats" | "transmission" | "fuel" | "location";

function SpecIcon({ name }: { name: SpecIconName }) {
  const common = "size-5 shrink-0 text-primary";
  if (name === "car") return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="m3 14 1.6-5a2 2 0 0 1 1.9-1.4h11a2 2 0 0 1 1.9 1.4L21 14v4h-2v-1H5v1H3v-4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M4 13h16" stroke="currentColor" strokeWidth="1.7"/><circle cx="6.5" cy="14.5" r="1" fill="currentColor"/><circle cx="17.5" cy="14.5" r="1" fill="currentColor"/></svg>;
  if (name === "calendar") return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.7"/><path d="M8 3v4m8-4v4M4 10h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>;
  if (name === "seats") return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="M7 12V6a2 2 0 0 1 4 0v4h4a3 3 0 0 1 3 3v2H9a2 2 0 0 1-2-2v-1Zm0 3v3m11-3v3M5 18h15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (name === "transmission") return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="M6 5v14m6-14v14m6-14v14M6 9h12m-12 6h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><circle cx="6" cy="5" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="5" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.5"/><circle cx="18" cy="5" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.5"/></svg>;
  if (name === "fuel") return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="M5 20V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M4 20h13M8 7h5v5H8zM16 8h1l2 2v6a2 2 0 0 1-4 0v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.7"/><circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.7"/></svg>;
}

function SpecCard({
  icon,
  label,
  value,
}: {
  icon: SpecIconName;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-md border border-slate-100 bg-slate-50/80 p-3">
      <SpecIcon name={icon} />
      <span className="min-w-0">
        <span className="block text-[11px] font-medium text-muted">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-foreground">
          {value}
        </span>
      </span>
    </div>
  );
}

export default function CarDetails({ carId }: { carId: string }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [car, setCar] = useState<CarData | null>(null);
  const [loadedCarId, setLoadedCarId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>("about");
  const isLoading = loadedCarId !== carId;

  useEffect(() => {
    let isCurrent = true;
    api
      .get<ApiEnvelope<CarData>>(`/api/cars/${carId}`)
      .then(({ data }) => {
        if (isCurrent) {
          setCar(data.data);
          setErrorMessage("");
          setLoadedCarId(carId);
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        const message = getApiError(error, "Could not load this car.");
        setErrorMessage(message);
        setLoadedCarId(carId);
        toast.error(message);
      });

    return () => {
      isCurrent = false;
    };
  }, [carId, refreshVersion]);

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="aspect-[16/10] animate-pulse rounded-md bg-slate-200" />
          <div className="space-y-4 rounded-md border border-border bg-surface p-6">
            <div className="h-5 w-20 animate-pulse rounded bg-slate-200" />
            <div className="h-9 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-16 animate-pulse rounded bg-slate-100" />
            <div className="grid grid-cols-2 gap-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-md bg-slate-100"
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 h-56 animate-pulse rounded-md bg-slate-100" />
        <div className="mt-6 h-64 animate-pulse rounded-md bg-slate-100" />
      </main>
    );
  }

  if (!car || errorMessage) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-4 py-16">
        <section className="max-w-md rounded-md border border-border bg-surface p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-foreground">
            We couldn’t find that car
          </h1>
          <p className="mt-2 text-sm text-muted">
            {errorMessage || "This listing may no longer be available."}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoadedCarId(null);
              setErrorMessage("");
              setRefreshVersion((version) => version + 1);
            }}
            className="mt-5 rounded-md border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-background"
          >
            Try again
          </button>
          <Link
            href="/cars"
            className="ml-2 mt-5 inline-flex rounded-md bg-primary px-4 py-2.5 text-sm  text-white hover:bg-primary-hover"
          >
            Back to cars
          </Link>
        </section>
      </main>
    );
  }

  const galleryImages = Array.from(
    new Set(
      [car.imageUrl, ...(car.images ?? [])]
        .map((url) => url?.trim())
        .filter((url): url is string => Boolean(url)),
    ),
  );
  const selectedPhotoIndex = Math.min(
    selectedPhoto,
    Math.max(galleryImages.length - 1, 0),
  );
  const activeImage = galleryImages[selectedPhotoIndex];
  const bookedDates = car.bookedDates ?? [];
  const highlights = [
    ...(car.mileage
      ? [{ icon: Gauge, label: "Mileage", value: car.mileage }]
      : []),
    {
      icon: Settings2,
      label: "Transmission",
      value: displayEnum(car.transmission),
    },
    { icon: Fuel, label: "Fuel type", value: displayEnum(car.fuelType) },
    { icon: Users, label: "Seating capacity", value: `${car.seats}` },
    ...(car.bootSpace != null
      ? [
          {
            icon: BriefcaseBusiness,
            label: "Boot space",
            value: `${car.bootSpace} L`,
          },
        ]
      : []),
    { icon: MapPin, label: "Location", value: car.location },
  ];
  const tabs = [
    {
      id: "about" as const,
      label: "About This Car",
      show: Boolean(car.description?.trim()) || highlights.length > 0,
    },
    {
      id: "features" as const,
      label: "Features",
      show: Boolean(car.features?.length),
    },
    {
      id: "policy" as const,
      label: "Rental Policy",
      show: Boolean(car.rentalPolicy?.trim()),
    },
  ].filter((tab) => tab.show);
  const selectedTab = tabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : (tabs[0]?.id ?? "about");

  const showPreviousPhoto = () =>
    setSelectedPhoto(
      (index) =>
        ((index % galleryImages.length) - 1 + galleryImages.length) %
        galleryImages.length,
    );
  const showNextPhoto = () =>
    setSelectedPhoto((index) => (index + 1) % galleryImages.length);

  return (
    <main className="flex-1 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Link
          href="/cars"
          className="inline-flex items-center gap-2 text-sm  text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to cars
        </Link>

        <ScrollReveal className="mt-5">
          <section
            aria-label="Car overview"
            className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] lg:items-stretch"
          >
            <div className="min-w-0">
              <div className="group relative aspect-[16/10] overflow-hidden rounded-md bg-slate-100 shadow-sm sm:aspect-[1.65/1]">
                {activeImage ? (
                  <div
                    role="img"
                    aria-label={`${car.name} photo ${selectedPhoto + 1}`}
                    className="absolute inset-0 bg-cover bg-center transition-opacity duration-200"
                    style={{ backgroundImage: `url("${activeImage}")` }}
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-100 text-muted">
                    <Car aria-hidden="true" className="size-12" />
                    <span className="text-sm font-medium">
                      No car photos available
                    </span>
                  </div>
                )}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous car photo"
                      onClick={showPreviousPhoto}
                      className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-slate-950/60 text-white shadow-md transition hover:bg-slate-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <ChevronLeft aria-hidden="true" className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next car photo"
                      onClick={showNextPhoto}
                      className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-slate-950/60 text-white shadow-md transition hover:bg-slate-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <ChevronRight aria-hidden="true" className="size-5" />
                    </button>
                  </>
                )}
                {activeImage && (
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-slate-950/75 px-2.5 py-1.5 text-xs font-semibold text-white">
                    <Camera aria-hidden="true" className="size-3.5" />{" "}
                    {selectedPhotoIndex + 1} / {galleryImages.length}
                  </span>
                )}
              </div>
              {galleryImages.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {galleryImages.map((image, index) => (
                    <button
                      key={image}
                      type="button"
                      aria-label={`Show car photo ${index + 1}`}
                      aria-current={
                        selectedPhotoIndex === index ? "true" : undefined
                      }
                      onClick={() => setSelectedPhoto(index)}
                      className={`relative aspect-[4/3] overflow-hidden rounded-md bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${selectedPhotoIndex === index ? "ring-2 ring-primary ring-offset-2" : "opacity-80 hover:opacity-100"}`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("${image}")` }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <section className="rounded-md border border-border bg-surface p-5 shadow-sm sm:p-6">
              <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-primary">
                {displayEnum(car.type)}
              </span>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {car.name}
              </h1>
              {car.description?.trim() && (
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                  {car.description}
                </p>
              )}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <SpecCard
                  icon="car"
                  label="Vehicle type"
                  value={displayEnum(car.type)}
                />
                <SpecCard
                  icon="calendar"
                  label="Model year"
                  value={String(car.modelYear)}
                />
                <SpecCard
                  icon="seats"
                  label="Seats"
                  value={String(car.seats)}
                />
                <SpecCard
                  icon="transmission"
                  label="Transmission"
                  value={displayEnum(car.transmission)}
                />
                <SpecCard
                  icon="fuel"
                  label="Fuel"
                  value={displayEnum(car.fuelType)}
                />
                <SpecCard icon="location" label="Location" value={car.location} />
              </div>
              {car.owner?.name && (
                <p className="mt-4 text-xs text-muted">
                  Listed by{" "}
                  <span className="font-semibold text-foreground">
                    {car.owner.name}
                  </span>
                </p>
              )}
            </section>
          </section>
        </ScrollReveal>

        <ScrollReveal className="mt-6">
          <section
            className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"
            aria-label="Car information"
          >
            {tabs.length > 0 && (
              <div
                role="tablist"
                aria-label="Car details"
                className="flex gap-1 overflow-x-auto border-b border-border px-3 sm:px-5"
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    id={`car-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selectedTab === tab.id}
                    aria-controls={`car-panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 border-b-2 px-4 py-4 text-sm font-semibold transition-colors ${selectedTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {selectedTab === "about" &&
              tabs.some((tab) => tab.id === "about") && (
                <div
                  id="car-panel-about"
                  role="tabpanel"
                  aria-labelledby="car-tab-about"
                  className="grid gap-5 p-5 sm:p-7"
                >
                  {car.description?.trim() && (
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">
                        About this car
                      </h2>
                      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                        {car.description}
                      </p>
                    </div>
                  )}
                  {highlights.length > 0 && (
                    <aside className="rounded-md bg-slate-50 p-5">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <ShieldCheck
                          aria-hidden="true"
                          className="size-4 text-primary"
                        />{" "}
                        Key highlights
                      </h3>
                      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                        {highlights.map(({ icon: Icon, label, value }) => (
                          <li
                            key={label}
                            className="flex items-center gap-2.5 text-sm text-slate-600"
                          >
                            <Icon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted"
                            />
                            <span>
                              {label}:{" "}
                              <span className="font-medium text-foreground">
                                {value}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </aside>
                  )}
                </div>
              )}

            {selectedTab === "features" && Boolean(car.features?.length) && (
              <div
                id="car-panel-features"
                role="tabpanel"
                aria-labelledby="car-tab-features"
                className="p-5 sm:p-7"
              >
                <h2 className="text-lg font-semibold text-foreground">
                  Included features
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {car.features.map((feature) => (
                    <li
                      key={feature}
                      className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50/60 px-3.5 py-2 text-sm font-medium text-foreground"
                    >
                      <Check
                        aria-hidden="true"
                        className="size-4 text-primary"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedTab === "policy" && car.rentalPolicy?.trim() && (
              <div
                id="car-panel-policy"
                role="tabpanel"
                aria-labelledby="car-tab-policy"
                className="p-5 sm:p-7"
              >
                <h2 className="text-lg font-semibold text-foreground">
                  Rental policy
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {car.rentalPolicy}
                </p>
              </div>
            )}
          </section>
        </ScrollReveal>

        <ScrollReveal className="mt-6">
          <section
            id="booking"
            className="scroll-mt-6 rounded-md border border-border bg-surface p-5 shadow-sm sm:p-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Booking
                </p>
                <h2 className="mt-1 text-xl font-semibold text-foreground">
                  Reserve this car
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-primary">৳{Number(car.pricePerDay).toLocaleString("en-BD")}</p>
                <p className="text-xs text-muted">per day</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Choose your trip dates when you’re ready to request this car.
            </p>
            {isAuthLoading ? (
              <div className="mt-5 h-12 animate-pulse rounded-md bg-slate-200" />
            ) : user?.role === "CUSTOMER" ? (
              <BookingForm
                key={car.id}
                car={car}
                bookedDates={bookedDates}
                onDatesConflict={() => {
                  setLoadedCarId(null);
                  setRefreshVersion((version) => version + 1);
                }}
              />
            ) : user ? (
              <p className="mt-5 rounded-md bg-background px-4 py-3 text-center text-xs font-medium text-muted">
                Only customer accounts can book a car.
              </p>
            ) : (
              <Link
                href={`/login?returnTo=${encodeURIComponent(`/cars/${car.id}`)}`}
                className="mt-5 flex min-h-12 items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Sign in to book
              </Link>
            )}
            {user?.role === "CUSTOMER" && (
              <p className="mt-3 text-center text-xs text-muted">
                Availability is confirmed by the server during booking.
              </p>
            )}
            {bookedDates.length > 0 && (
              <div className="mt-6 border-t border-border pt-5">
                <h3 className="text-sm font-semibold text-foreground">
                  Unavailable dates
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bookedDates.slice(0, 8).map((date) => (
                    <span
                      key={date}
                      className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600"
                    >
                      {formatDate(date)}
                    </span>
                  ))}
                  {bookedDates.length > 8 && (
                    <span className="px-1 py-1.5 text-xs text-muted">
                      +{bookedDates.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
}
