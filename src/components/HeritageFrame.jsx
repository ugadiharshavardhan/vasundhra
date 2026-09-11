import "./HeritageFrame.css";

/* The drawing behind a heritage card: the jaali, the inner frame, its
   cusped corners and the two crests. Put it first inside an element with
   the `heritage-card` class; it sits under that element's content. */

function Corner({ at }) {
  return (
    <svg
      viewBox="0 0 22 22"
      className={`heritage-card__corner heritage-card__corner--${at}`}
      focusable="false"
    >
      {/* the cusp: a quarter circle turned in from the corner, meeting the
          two runs of the frame where they stop */}
      <path d="M22 0.5A21.5 21.5 0 0 1 0.5 22" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M6.5 3 10 6.5 6.5 10 3 6.5Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="6.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function Crest({ at }) {
  return (
    <svg
      viewBox="0 0 36 12"
      className={`heritage-card__crest heritage-card__crest--${at}`}
      focusable="false"
    >
      <path d="M0 6h8.5M27.5 6H36" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="11" cy="6" r="0.9" fill="currentColor" />
      <circle cx="25" cy="6" r="0.9" fill="currentColor" />
      <path d="M18 1.5 22.5 6 18 10.5 13.5 6Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M18 4.2 19.8 6 18 7.8 16.2 6Z" fill="currentColor" />
    </svg>
  );
}

export function HeritageFrame() {
  return (
    <div aria-hidden="true" className="heritage-card__art">
      <div className="heritage-card__jaali" />
      <span className="heritage-card__rule heritage-card__rule--top-l" />
      <span className="heritage-card__rule heritage-card__rule--top-r" />
      <span className="heritage-card__rule heritage-card__rule--foot-l" />
      <span className="heritage-card__rule heritage-card__rule--foot-r" />
      <span className="heritage-card__rule heritage-card__rule--side-l" />
      <span className="heritage-card__rule heritage-card__rule--side-r" />
      <Corner at="tl" />
      <Corner at="tr" />
      <Corner at="bl" />
      <Corner at="br" />
      <Crest at="top" />
      <Crest at="foot" />
    </div>
  );
}
