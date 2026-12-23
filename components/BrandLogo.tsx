export default function BrandLogo({ textClassName = "text-foreground" }: { textClassName?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="-11 0 59 48" aria-hidden="true" fill="none" className="h-9 w-11 shrink-0 transition-transform group-hover:scale-105">
        <g transform="translate(-3.8 -4.1)" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <g strokeWidth="2"><path d="M-9 45.5h66" opacity="0.18"/><path className="logo-road-dash" d="M-9 45.5h66" opacity="0.5"/></g>
          <g className="logo-drive">
            <path d="M8 33.5c0-3.2 1.7-5.9 4.4-7.1l6.9-3 5.2-6.2c1.3-1.5 3.1-2.4 5-2.4h5.2c2 0 3.9.8 5.1 2.3l3.9 4.7 1.2.7c1.6 1 2.5 2.7 2.5 4.5V33.5c0 1.4-1.1 2.5-2.5 2.5H10.5C9.1 36 8 34.9 8 33.5Z"/>
            <path d="M22.6 24.4 25.2 19.2h11.9l3.1 5.2M30.6 19.2 29.4 24.4"/>
            <g className="logo-wheel"><circle cx="17.5" cy="36" r="5.4"/><g strokeWidth="1.7"><path d="M17.5 31.4v9.2M13.5 33.7l8 4.2m-8 .4 8-4.2"/></g><circle cx="17.5" cy="36" r="1.3" strokeWidth="1.7"/></g>
            <g className="logo-wheel"><circle cx="37.5" cy="36" r="5.4"/><g strokeWidth="1.7"><path d="M37.5 31.4v9.2m-4-6.9 8 4.2m-8-.4 8-4.2"/></g><circle cx="37.5" cy="36" r="1.3" strokeWidth="1.7"/></g>
          </g>
        </g>
      </svg>
      <span className={`text-[26px] leading-none font-normal tracking-[-0.02em] uppercase ${textClassName}`}>RIDE<span className="text-primary">NAO</span></span>
    </span>
  );
}
