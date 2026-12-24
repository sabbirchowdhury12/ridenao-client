export default function DashboardIcon({ name }: { name: string }) {
  const common = "size-5 shrink-0";
  if (name === "My bookings" || name === "Booking requests" || name === "All bookings" || name === "Bookings") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="4" y="5" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 3v4m8-4v4M4 10h16m-11 4h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  }
  if (name === "My cars" || name === "Find a car") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><path d="m3 14 1.5-5a2 2 0 0 1 1.9-1.4h11.2A2 2 0 0 1 19.5 9L21 14v4h-2v-1H5v1H3v-4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M4 13h16" stroke="currentColor" strokeWidth="1.6" /><circle cx="6.5" cy="14.5" r="1" fill="currentColor" /><circle cx="17.5" cy="14.5" r="1" fill="currentColor" /></svg>;
  }
  if (name === "Users") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4a4.8 4.8 0 0 1 4.8 4.8V19H3.5Zm11-13a3 3 0 0 1 0 5.8m2 2.2a4.7 4.7 0 0 1 3.8 4.6v.4h-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  }
  if (name === "Payments") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M3 10h18M7 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={common} fill="none"><rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.6" /></svg>;
}
