"use client";

import { directionsUrl } from "@/data/branches";

/* Direct, reliable Google Maps navigation link.
   Opens Google Maps with destination set to the store address.
   Google Maps automatically resolves the visitor's current location as the route start. */
export function DirectionsLink({ branch, className, children = "DIRECTIONS", tabIndex }) {
  const url = branch?.map_link || directionsUrl(branch);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={tabIndex}
      className={className}
      aria-label={`Get directions to Vasundhara in ${branch?.city || "store"}`}
    >
      {children}
    </a>
  );
}
