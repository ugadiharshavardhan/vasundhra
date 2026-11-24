"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BOOK_BOX, BOOK_FRAME, SketchbookFrame } from "./SketchbookFrame";
import { SkeletonBook } from "./Skeleton";
import { CategoryTabs } from "./CategoryTabs";
import { PlateZoom } from "./PlateZoom";
import { RequestDetailsModal } from "./RequestDetailsModal";

/* The book, the categories above it, and the way in to any one piece.
   ══════════════════════════════════════════════════════════════════════

   The book is a standalone document in an iframe, so everything between it
   and the page is a message, and messages go both ways:

     book → page   action:'open'    the button on the leaf; draw the dialog
     book → page   action:'plate'   a leaf turned; settle a pending 'goto'
     page → book   action:'filter'  a category was chosen; re-bind the book
     page → book   action:'goto'    a search result arrived; turn to it

   Only messages from this origin naming a plate we know are acted on, in
   either direction, because a frame can be sent a message by anyone.

   There is no list of plates under the book any more: the user had the
   index taken off both pages, so the book is the whole shelf.

   The book is on every screen, phones included. It used to stand down below
   md, which meant the one thing the page is built around was missing from
   the width most people arrive at.

   What does not survive a phone is *reading* the record off the right leaf —
   at 390px that leaf is 170px wide — so on a narrow screen the two surfaces
   split the work: the book is what you turn, and the dialog is what you
   read. A search result (?plate=) turns the book to that plate and opens the
   dialog on top of it, so closing the dialog leaves the book on the piece
   the visitor came for. */
const NARROW = "(max-width: 767px)";

export function PlateBrowser({
  plates,
  group,
  categories,
  tabsLabel,
  initialCategory,
}) {
  /* The shelf the link asked for, resolved before any state exists.

     The home page's arcade is seven links into this browser, and without
     this each of them arrived on "all" — the same page seven times. It is
     a prop rather than something read off window.location in an effect:
     the page can read the parameter during its own render, so the first
     paint is already the right shelf, and there is no mount-time setState
     cascading a second render past the one React just did.

     Only a category this group actually stocks is honoured, so
     /jewellery?category=bride opens on "all" rather than filtering the
     book down to nothing. */
  const arriving =
    categories.find(
      (item) => item.id.toLowerCase() === String(initialCategory).toLowerCase()
    )?.id ?? "all";

  const [activeCategory, setActiveCategory] = useState(arriving);
  const [openId, setOpenId] = useState(null);
  const [enquiryId, setEnquiryId] = useState(null);
  /* The frame's load event, which is the book's photographs decoded too:
     an iframe fires load once its document and its subresources are done. */
  const [bookReady, setBookReady] = useState(false);

  const frameRef = useRef(null);
  const lastFocused = useRef(null);
  const dialogRef = useRef(null);

  /* What the page has asked the book for and not yet been given.

     This is a one-shot request, not a standing opinion about which plate
     should be showing. It was the latter once, re-asserted whenever the book
     reported its position — which meant turning a leaf by hand announced
     plate 02, the page said "no, 01", and the book snapped back. The visitor
     could not move forward at all.

     The book is the authority on where it is. The page only speaks when it
     wants something, and stops the moment it gets it. */
  const category = useRef(arriving);
  const pendingPlate = useRef(null);

  const plate = plates.find((item) => item.id === openId) ?? null;
  const enquiryPlate = plates.find((item) => item.id === enquiryId) ?? null;

  const open = useCallback((id) => {
    lastFocused.current = document.activeElement;
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    lastFocused.current?.focus?.();
  }, []);

  /* The category is re-stated every time, because saying it again when it is
     already applied costs nothing — the book compares and ignores a repeat.
     The plate is sent only while one is outstanding, because saying that
     again is not free: it moves the book. */
  const tellBook = useCallback(() => {
    const target = frameRef.current?.contentWindow;
    if (!target) return;

    target.postMessage(
      { source: "vasundhara-site", action: "filter", category: category.current },
      window.location.origin
    );

    if (pendingPlate.current) {
      target.postMessage(
        { source: "vasundhara-site", action: "goto", plate: pendingPlate.current },
        window.location.origin
      );
    }
  }, []);

  /* offsetParent is null exactly when an element is display:none. The book is
     no longer hidden at any width, but a frame that has not mounted — or one
     inside a collapsed ancestor — still has nothing to post to. */
  const bookIsVisible = () => {
    const frame = frameRef.current;
    return frame && frame.offsetParent !== null;
  };

  /* Whether the right leaf is too narrow to read the record off. Asked at the
     moment of the press rather than held in state: it is only ever needed
     inside an event, and a resize listener for it would re-render the whole
     browser for a question nothing is currently asking. */
  const isNarrow = () =>
    typeof window !== "undefined" && window.matchMedia(NARROW).matches;

  const selectCategory = useCallback(
    (id) => {
      setActiveCategory(id);
      category.current = id;
      /* The book opens a new shelf at its first plate on its own, so there is
         nothing outstanding to chase here — only the filter to state. */
      pendingPlate.current = null;
      if (bookIsVisible()) tellBook();
    },
    [tellBook]
  );

  const selectPlate = useCallback(
    (id) => {
      if (!bookIsVisible()) {
        open(id);
        return;
      }

      pendingPlate.current = id;
      tellBook();

      /* On a phone the dialog is the readable surface, so it opens over a
         book that has quietly turned to the same plate underneath. Scrolling
         to a frame that is about to be covered would only move the page
         behind the dialog. */
      if (isNarrow()) {
        open(id);
        return;
      }

      frameRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [open, tellBook]
  );

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== "vasundhara-sketchbook") return;
      if (!plates.some((item) => item.id === data.plate)) return;

      if (data.action === "open") {
        open(data.plate);
        return;
      }

      if (data.action !== "plate") return;

      /* The book has told us where it is. That is only news while a request
         is outstanding: when the visitor turned the leaf themselves, which is
         most of the time, it must not be argued with.

         A request is chased only while one is outstanding: if the book landed
         somewhere else it was still booting when the message arrived, so it
         is said once more now that there is certainly something listening.
         The moment it arrives, the page goes quiet again. */
      if (!pendingPlate.current) return;
      if (pendingPlate.current === data.plate) pendingPlate.current = null;
      else tellBook();
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [plates, open, tellBook]);

  // Open / turn to target plate when arriving via search (?plate=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const target = params.get("plate");
    if (!target) return;

    const match = plates.find(
      (p) =>
        String(p.id).toLowerCase() === target.toLowerCase() ||
        String(p.code).toLowerCase() === target.toLowerCase() ||
        String(p.plate_no).toLowerCase() === target.toLowerCase()
    );

    if (match) {
      const timer = setTimeout(() => {
        selectPlate(match.id);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [plates, selectPlate]);

  // Escape closes, and the page behind does not scroll while it is open.
  useEffect(() => {
    if (!openId && !enquiryId) return undefined;
    const onKey = (event) => event.key === "Escape" && !enquiryId && close();
    window.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    if (!enquiryId) dialogRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [openId, enquiryId, close]);

  return (
    <>
      <div className="mx-auto w-full max-w-[84rem] px-6 sm:px-10">
        <CategoryTabs
          categories={categories}
          active={activeCategory}
          onSelect={selectCategory}
          total={plates.length}
          label={tabsLabel}
        />
      </div>

      {/* The book follows close on the categories: the two are one control
          and its result, and the page is read from the top, so every rule
          of space between them is a rule of space the book starts lower by.

          BOOK_BOX gives it nearly the height of the window, so the book is
          as large as it can be drawn. The page scrolls to it. */}
      <div className={`relative mt-3 lg:mt-4 ${BOOK_BOX}`}>
        {/* A row pressed while the frame was still on about:blank posted into
            a window that was about to be thrown away. This is the one moment
            at which the real document is known to exist. */}
        <SketchbookFrame
          frameRef={frameRef}
          group={group}
          onLoad={() => {
            tellBook();
            setBookReady(true);
          }}
          className={`block w-full border-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${BOOK_FRAME} ${
            bookReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* The book is a document of its own, and the route's fallback is
            gone the moment this page's own data arrives — which is well
            before that document has fetched and drawn its photographs. Until
            it has, the frame is a blank cream rectangle the size of the
            book. The same skeleton the route showed stays over it until the
            frame's load event, so the wait reads as one wait rather than a
            page that arrives and then sits empty.

            aria-hidden and no role: the page around it has already been
            announced, and the book announces itself when it arrives. */}
        {!bookReady && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse motion-reduce:animate-none"
          >
            <SkeletonBook />
          </div>
        )}
      </div>

      {plate && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/85 p-3 sm:p-6 lg:items-center"
          onClick={close}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="plate-dialog-title"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="animate-fadeIn my-auto w-full max-w-[74rem] bg-paper outline-none"
          >
            <div className="flex items-baseline justify-between gap-6 border-b border-hairline px-5 py-4 sm:px-8">
              {/* Set in the accent, as it is on the leaf. The dialog and the
                  book show the same record, so a label that is warm in one
                  and grey in the other reads as two different documents. */}
              <p className="stamp text-earth">
                {plate.categoryLabel}
              </p>
              <button
                type="button"
                onClick={close}
                className="script text-soft transition-colors hover:text-ink"
              >
                Close
              </button>
            </div>

            <div className="grid gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
              <div className="lg:col-span-8">
                <PlateZoom src={plate.full} alt={plate.alt} />
              </div>

              <div className="lg:col-span-4">
                <h2 id="plate-dialog-title" className="text-section leading-[1.1]">
                  {plate.title}
                </h2>

                {/* The same five-row form the leaf carries, and set the same
                    way: labels in one column, values in the next, no rule
                    between the rows. */}
                <dl className="mt-8 grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 border-t border-hairline pt-6">
                  {plate.spec.map(([label, value]) => (
                    <div key={label} className="contents">
                      {/* The colon is pushed to the right edge of the label
                          column, so all five align however long the label —
                          which is the whole reason a spec sheet uses one. It
                          is a pseudo-element because a colon is punctuation,
                          not data: it should not be selected with the text
                          or read out. */}
                      <dt className="stamp flex min-w-[9.5rem] justify-between gap-6 whitespace-nowrap text-earth/85 after:content-[':']">
                        {label}
                      </dt>
                      <dd className="figures font-description text-sm text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>

                <button
                  type="button"
                  onClick={() => setEnquiryId(plate.id)}
                  className="mt-6 bg-earth px-5 py-2.5 text-xs sm:mt-8 sm:px-7 sm:py-3.5 sm:text-sm text-paper transition-colors hover:bg-bark"
                >
                  Request details
                </button>
                <Link href={`/private-viewing?piece=${encodeURIComponent(plate.title + " (" + (plate.code || plate.id) + ")")}`} className="mt-3 block border border-earth/60 px-5 py-3 text-center text-sm text-earth hover:bg-earth hover:text-paper">
                  Book an appointment
                </Link>
                <a href={`https://wa.me/917675898989?text=${encodeURIComponent("Hello Vasundhara Diamond Roof, I would like to enquire about " + plate.title + " (" + (plate.code || plate.id) + ").")}`} target="_blank" rel="noopener noreferrer" className="mt-3 block border border-earth/60 px-5 py-3 text-center text-sm text-earth hover:bg-earth hover:text-paper">
                  WhatsApp about this piece
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {enquiryPlate && (
        <RequestDetailsModal
          plate={enquiryPlate}
          onClose={() => setEnquiryId(null)}
        />
      )}
    </>
  );
}
