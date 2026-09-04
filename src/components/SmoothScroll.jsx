"use client";

import { useEffect } from "react";

// Allows the page to scroll naturally, freely, and with instantaneous response
export function SmoothScroll() {
  useEffect(() => {
    // Ensure document and body scroll freely without any artificial friction or hijacking
    document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped");
    document.body.classList.remove("lenis", "lenis-smooth", "lenis-stopped");
  }, []);

  return null;
}
