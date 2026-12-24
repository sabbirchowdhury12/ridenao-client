import ScrollReveal from "@/components/ScrollReveal";

const features = [
  {
    icon: "৳",
    tone: "text-amber-600",
    hover: "group-hover:bg-amber-500",
    eyebrow: "Clear from the start",
    title: "Transparent daily pricing",
    description:
      "See the daily rate before you book. Your booking total is calculated from the selected dates and the car’s listed rate.",
    points: [
      "Daily rates shown on every listing",
      "Estimated total before booking",
      "Booking total confirmed by the server",
    ],
    stat: "Clear",
    statLabel: "pricing at booking",
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "✓",
    tone: "text-emerald-600",
    hover: "group-hover:bg-emerald-500",
    eyebrow: "Book with confidence",
    title: "Secure online checkout",
    description:
      "Pay through SSLCommerz sandbox checkout. A booking is marked paid only after the gateway validates its transaction details.",
    points: [
      "Checkout hosted by SSLCommerz",
      "Payment amount comes from your booking",
      "Payment status shown in My bookings",
    ],
    stat: "Secure",
    statLabel: "verified payment flow",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "⌖",
    tone: "text-red-600",
    hover: "group-hover:bg-red-600",
    eyebrow: "Options for your plans",
    title: "Choose a car that fits",
    description:
      "Browse sedan, SUV, and microbus listings, compare the details, and narrow your search by location and trip dates.",
    points: [
      "Three vehicle categories",
      "Search by pickup location",
      "Check dates before requesting a booking",
    ],
    stat: "3 types",
    statLabel: "of vehicles to explore",
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80",
  },
  {
    icon: "▣",
    tone: "text-sky-600",
    hover: "group-hover:bg-sky-500",
    eyebrow: "Your trip, in one place",
    title: "Manage your booking online",
    description:
      "Keep an eye on booking and payment status from your customer dashboard, with trip dates and car details close at hand.",
    points: [
      "View upcoming and past bookings",
      "See payment status",
      "Update dates on pending bookings",
    ],
    stat: "One place",
    statLabel: "for your trip details",
    image:
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=80",
  },
];

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-0.5 size-3.5 shrink-0 text-emerald-500"
      fill="none"
    >
      <path
        d="m3 8 3.2 3.2L13 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      className="border-y border-slate-200/80 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 ">
        <ScrollReveal>
          <header className="mb-10 max-w-3xl">
            <h2 className="mt-2.5 text-3xl font-medium tracking-tight text-slate-900 sm:text-4xl">
              Why choose RideNao?
            </h2>
            <p className="mt-3 text-sm font-normal text-slate-500 sm:text-base">
              A simple way to compare cars, request your trip, and keep your
              booking details together.
            </p>
          </header>
        </ScrollReveal>
        <div className="space-y-5 sm:space-y-6">
          {features.map((item, index) => {
            const flipped = index % 2 === 1;
            return (
              <ScrollReveal key={item.title} delay={index * 90}>
                <article className="group grid grid-cols-1 overflow-hidden rounded-md border border-slate-200 bg-white transition-colors duration-300 hover:border-red-200 md:grid-cols-2">
                  <div
                    className={`relative min-h-[230px] overflow-hidden bg-slate-100 sm:min-h-[300px] ${flipped ? "md:order-1" : "md:order-2"}`}
                  >
                    <div
                      role="img"
                      aria-label={item.title}
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                      style={{ backgroundImage: `url("${item.image}")` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
                      <div className="inline-flex flex-col rounded-md border border-white/20 bg-slate-950/60 px-3 py-2 backdrop-blur-md">
                        <span className="text-lg font-normal leading-none text-white sm:text-xl">
                          {item.stat}
                        </span>
                        <span className="mt-1 text-[11px] font-normal text-slate-300">
                          {item.statLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex flex-col justify-center p-6 sm:p-8 ${flipped ? "md:order-2" : "md:order-1"}`}
                  >
                    <span
                      className={`mb-4 grid size-11 place-items-center self-start rounded-full bg-slate-50 text-lg ring-1 ring-slate-200 transition-colors duration-300 ${item.tone} group-hover:text-white group-hover:ring-transparent ${item.hover}`}
                    >
                      {item.icon}
                    </span>
                    <span className="text-xs font-normal uppercase tracking-[0.14em] text-slate-400">
                      {item.eyebrow}
                    </span>
                    <h3 className="mt-1.5 text-2xl font-normal tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-primary sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm font-normal leading-relaxed text-slate-600 sm:text-base">
                      {item.description}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm font-normal text-slate-600"
                        >
                          <CheckIcon />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
