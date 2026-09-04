"use client";

import { useState } from "react";
import { directionsUrl } from "@/data/branches";

/* "Directions" that actually plots a route: destination is the store, origin
   is where the visitor is standing.

   The href is a complete, working directions URL on its own — with no origin,
   Google Maps fills the start from the device itself. That is the whole
   behaviour without JavaScript, and the fallback whenever the browser has no
   geolocation, the visitor declines the prompt, or the fix times out. The
   click handler only improves on it, by pinning the origin to real
   coordinates so the route is drawn before Maps has to ask anything.

   The new tab is opened synchronously inside the click. Opening it later,
   from the geolocation callback, is a pop-up the browser did not see the user
   ask for, and it gets blocked. So the tab is claimed first and pointed at
   the URL once the fix lands. `noopener` is not passed as a window feature —
   with it, window.open returns null and there is nothing left to point —
   so the reference is severed by clearing `opener` instead.

   Geolocation needs a secure context: over plain http on a LAN address the
   prompt never appears and this falls back, which is the browser's rule, not
   a bug here. */
export function DirectionsLink({ branch, className, children = "Directions", tabIndex }) {
  const [locating, setLocating] = useState(false);
  const fallback = directionsUrl(branch);

  const handleClick = (event) => {
    if (!navigator.geolocation) return; // let the href do its job
    event.preventDefault();

    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    const go = (url) => {
      if (tab) tab.location.href = url;
      else window.location.href = url; // pop-up blocked: use this tab
    };

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        go(directionsUrl(branch, position.coords));
      },
      () => {
        setLocating(false);
        go(fallback);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 },
    );
  };

  return (
    <a
      href={fallback}
      target="_blank"
      rel="noreferrer"
      onClick={handleClick}
      tabIndex={tabIndex}
      aria-busy={locating || undefined}
      className={className}
    >
      {locating ? "Locating\u2026" : children}
    </a>
  );
}
