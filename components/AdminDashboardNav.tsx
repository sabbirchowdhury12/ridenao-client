import Link from "next/link";

const links = [
  { label: "Overview", href: "/dashboard/admin" },
  { label: "Users", href: "/dashboard/admin/users" },
  { label: "Bookings", href: "/dashboard/admin/bookings" },
  { label: "Payments", href: "/dashboard/admin/payments" },
];

export default function AdminDashboardNav({ active }: { active: (typeof links)[number]["href"] }) {
  return <nav aria-label="Admin dashboard" className="mb-5 flex gap-2 overflow-x-auto md:hidden">{links.map((link) => <Link key={link.href} href={link.href} aria-current={active === link.href ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-sm ${active === link.href ? "bg-red-50 font-semibold text-primary" : "border border-border bg-surface font-medium text-slate-600"}`}>{link.label}</Link>)}</nav>;
}
