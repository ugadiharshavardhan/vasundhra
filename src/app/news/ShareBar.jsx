"use client";

import { useState } from "react";

/* Passing an announcement on: WhatsApp first, because that is how an
   invitation actually travels here, then Facebook, X, and a plain copy of
   the link. The address is read from the page when a button is pressed,
   so the component needs to know nothing about the site's domain. */

const TARGETS = [
  {
    id: "whatsapp",
    label: "Share on WhatsApp",
    href: (url, title) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    icon: (
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
    ),
  },
  {
    id: "facebook",
    label: "Share on Facebook",
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z" />
    ),
  },
  {
    id: "x",
    label: "Share on X",
    href: (url, title) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    icon: (
      <path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.3L5.6 21h-3l7.1-8.1L2.3 3h6.2l4.3 5.7L17.8 3Zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5Z" />
    ),
  },
];

export function ShareBar({ title, className = "" }) {
  const [copied, setCopied] = useState(false);

  const open = (target) => {
    const url = window.location.href.split("#")[0];
    window.open(target.href(url, title), "_blank", "noopener,noreferrer,width=640,height=560");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const button =
    "flex h-9 w-9 items-center justify-center border border-hairline text-soft transition-colors duration-300 hover:border-earth hover:text-earth";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="script mr-1 text-faint">Share</span>
      {TARGETS.map((target) => (
        <button
          key={target.id}
          type="button"
          onClick={() => open(target)}
          aria-label={target.label}
          title={target.label}
          className={button}
        >
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            {target.icon}
          </svg>
        </button>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy the link"
        title="Copy the link"
        className={button}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
          <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
        </svg>
      </button>
      <span role="status" className="script text-earth">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
