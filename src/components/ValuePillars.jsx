export function ValuePillars() {
  const PILLARS = [
    {
      title: "Heirloom Craftsmanship",
      desc: "Built to last generations",
      icon: (
        <svg className="h-6 w-6 text-earth" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <polygon points="6,3 18,3 22,9 12,21 2,9" />
          <polyline points="2,9 12,9 22,9" />
          <line x1="12" y1="21" x2="8" y2="9" />
          <line x1="12" y1="21" x2="16" y2="9" />
          <line x1="6" y1="3" x2="8" y2="9" />
          <line x1="18" y1="3" x2="16" y2="9" />
        </svg>
      ),
    },
    {
      title: "Authentic Materials",
      desc: "Uncut, natural stones",
      icon: (
        <svg className="h-6 w-6 text-earth" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <path d="M12 2C12 2 7 7.5 7 12a5 5 0 0010 0c0-4.5-5-10-5-10z" />
          <path d="M12 8c-2 2-3 4-3 5.5a3 3 0 006 0c0-1.5-1-3.5-3-5.5z" />
          <path d="M2 13c3 0 5-2 6-4" />
          <path d="M22 13c-3 0-5-2-6-4" />
        </svg>
      ),
    },
    {
      title: "Timeless Designs",
      desc: "Inspired by Indic heritage",
      icon: (
        <svg className="h-6 w-6 text-earth" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <path d="M3 21h18M4 18h16M5 14h14M12 3L4 9v2h16V9L12 3z" />
          <line x1="7" y1="11" x2="7" y2="18" />
          <line x1="10" y1="11" x2="10" y2="18" />
          <line x1="14" y1="11" x2="14" y2="18" />
          <line x1="17" y1="11" x2="17" y2="18" />
        </svg>
      ),
    },
    {
      title: "Personalised Experience",
      desc: "Crafted around your story",
      icon: (
        <svg className="h-6 w-6 text-earth" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
          <path d="M20.24 12.24a6 6 0 00-8.49-8.49L3 12.5V21h8.5z" />
          <line x1="16" y1="8" x2="2" y2="22" />
          <line x1="17.5" y1="15" x2="9" y2="15" />
        </svg>
      ),
    },
  ];

  return (
    <section aria-label="Our Craftsmanship Pillars" className="border-y border-hairline/80 bg-paper/60 py-8 sm:py-10">
      <div className="mx-auto max-w-[84rem] px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8 lg:divide-x lg:divide-hairline/70">
          {PILLARS.map((p) => (
            <div key={p.title} className="flex flex-col items-center text-center px-2 sm:px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-earth/10 mb-3 text-earth transition-transform hover:scale-110 duration-300">
                {p.icon}
              </div>
              <h3 className="font-serif text-xs sm:text-sm font-medium text-ink">
                {p.title}
              </h3>
              <p className="mt-1 text-[0.72rem] sm:text-xs text-soft">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
