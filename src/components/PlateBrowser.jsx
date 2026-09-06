"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SketchbookFrame } from "./SketchbookFrame";
import { CategoryTabs } from "./CategoryTabs";
import { PlateIndex, PLATE_INDEX_PAGE } from "./PlateIndex";
import { PlateZoom } from "./PlateZoom";
import { RequestDetailsModal } from "./RequestDetailsModal";

/* The book, the categories above it, the index under it, and the way in to
   any one piece.
   ══════════════════════════════════════════════════════════════════════

   The book is a standalone document in an iframe, so everything between it
   and the page is a message, and messages go both ways:

     book → page   action:'open'    the button on the leaf; draw the dialog
     book → page   action:'plate'   a leaf turned; mark the row in the index
     page → book   action:'filter'  a category was chosen; re-bind the book
     page → book   action:'goto'    a row was pressed; turn to that plate

   Only messages from this origin naming a plate we know are acted on, in
   either direction, because a frame can be sent a message by anyone.

   Choosing a category re-binds the book and the index together — same set,
   same order, one state — because they are two views of one shelf and a page
   where the list and the book disagree about what is in the collection is
   worse than either on its own.

   Below md the book stands down — at 390px each leaf is 170px wide and the
   record on the right is unreadable — and the index becomes the whole way
   through the catalogue: a row opens the dialog directly, which carries the
   photograph, the loupe and the record in a shape a phone can hold. */
export function PlateBrowser({ plates, group, categories, tabsLabel }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [shown, setShown] = useState(PLATE_INDEX_PAGE);
  const [openId, setOpenId] = useState(null);
  const [enquiryId, setEnquiryId] = useState(null);
  const [currentId, setCurrentId] = useState(plates[0]?.id ?? null);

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
  const category = useRef("all");
  const pendingPlate = useRef(null);

  const visible = useMemo(
    () =>
      activeCategory === "all"
        ? plates
        : plates.filter((plate) => plate.category === activeCategory),
    [plates, activeCategory]
  );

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

  const bookIsVisible = () => {
    const frame = frameRef.current;
    /* offsetParent is null exactly when an element is display:none, which is
       the one thing that distinguishes "the book is on screen and should be
       turned" from "the book stood down for this width and the dialog is the
       only way to see the piece". Reading the layout beats re-deriving the
       breakpoint here and having the two disagree later. */
    return frame && frame.offsetParent !== null;
  };

  const selectCategory = useCallback(
    (id) => {
      setActiveCategory(id);
      setShown(PLATE_INDEX_PAGE);

      const next =
        id === "all" ? plates : plates.filter((item) => item.category === id);
      const first = next[0]?.id ?? null;

      setCurrentId(first);
      category.current = id;
      /* The book opens a new shelf at its first plate on its own, so there is
         nothing outstanding to chase here — only the filter to state. */
      pendingPlate.current = null;
      if (bookIsVisible()) tellBook();
    },
    [plates, tellBook]
  );

  const selectPlate = useCallback(
    (id) => {
      setCurrentId(id);

      if (!bookIsVisible()) {
        open(id);
        return;
      }

      pendingPlate.current = id;
      tellBook();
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

      setCurrentId(data.plate);

      /* The book has told us where it is, so the index follows it — including
         when the visitor turned the leaf themselves, which is most of the
         time and must not be argued with.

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
      <div className="mx-auto mt-12 max-w-[84rem] px-6 sm:px-10">
        <CategoryTabs
          categories={categories}
          active={activeCategory}
          onSelect={selectCategory}
          total={plates.length}
          label={tabsLabel}
        />
      </div>

      <div className="mt-8 hidden md:block lg:mt-10">
        {/* A row pressed while the frame was still on about:blank posted into
            a window that was about to be thrown away. This is the one moment
            at which the real document is known to exist. */}
        <SketchbookFrame frameRef={frameRef} group={group} onLoad={tellBook} />
      </div>

      <PlateIndex
        plates={visible}
        currentId={currentId}
        shown={shown}
        onShowMore={() => setShown((n) => n + PLATE_INDEX_PAGE)}
        onSelect={selectPlate}
      />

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
              <p className="stamp text-faint">
                Plate {plate.id} · {plate.categoryLabel}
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

                {plate.formattedPrice && (
                  <p className="figures mt-4 text-title text-earth">
                    {plate.formattedPrice}
                  </p>
                )}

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
                      <dt className="stamp flex min-w-[9.5rem] justify-between gap-6 whitespace-nowrap text-faint after:content-[':']">
                        {label}
                      </dt>
                      <dd className="script figures text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>

                <button
                  type="button"
                  onClick={() => setEnquiryId(plate.id)}
                  className="mt-8 bg-earth px-7 py-3.5 text-paper transition-colors hover:bg-bark"
                >
                  Request Details
                </button>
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
