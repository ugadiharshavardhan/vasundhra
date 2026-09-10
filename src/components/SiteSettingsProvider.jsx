"use client";

import { createContext, useContext } from "react";
import { DEFAULT_SITE_SETTINGS } from "@/data/siteSettings";

/* The site settings, handed down from the root layout to the client
   components that print them — the footer's social links, and the WhatsApp
   buttons in the contact and private-viewing dialogs. The layout reads the
   row once on the server; nothing here fetches.

   Outside the provider (a component rendered on its own in a test, say)
   the defaults answer, so a missing provider can never blank a link. */
const SiteSettingsContext = createContext(DEFAULT_SITE_SETTINGS);

export function SiteSettingsProvider({ settings, children }) {
  return (
    <SiteSettingsContext.Provider value={settings ?? DEFAULT_SITE_SETTINGS}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
