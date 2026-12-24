import Link from "next/link";

const links = [
  { label: "Overview", href: "/dashboard/owner" },
  { label: "My cars", href: "/dashboard/owner/cars" },
  { label: "Booking requests", href: "/dashboard/owner/bookings" },
];

export default function OwnerDashboardNav({ active }: { active: (typeof links)[number]["href"] }) {
  return (
    <nav aria-label="Owner dashboard" className="mb-5 flex gap-2 overflow-x-auto md:hidden">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={active === link.href ? "page" : undefined}
          className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${active === link.href ? "bg-red-50 font-semibold text-primary" : "border border-border bg-surface text-slate-600"}`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
