"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { canOptimize } from "@/lib/imageUrl";
import { usePathname } from "next/navigation";
import { Crest } from "./Logo";

const INITIAL_MESSAGE = {
  id: "welcome-1",
  role: "assistant",
  content:
    "Namaste. Welcome to Vasundhara Diamond Roof. I am your personal jewellery concierge.\n\n" +
    "How may I assist you today with our archival creations, wedding trousseaus, bespoke commissions, or boutique salon viewings?",
  /* Questions the concierge can answer from the house's own data — it
     answers nothing else (src/app/api/chat/route.js). */
  suggestions: [
    "Show me bridal jewellery",
    "Store locations & timings",
    "Who founded Vasundhara?",
    "How do I book a private viewing?",
  ],
};

/* A piece's image is a full URL or path when it came from the dashboard,
   and a bare file stem when it came from the seeded catalogue. */
function pieceThumb(image) {
  return image.startsWith("/") || image.startsWith("http")
    ? image
    : `/photos/web/thumb/${image}.webp`;
}

export function Chatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Hide on admin routes
  if (pathname?.startsWith("/admin")) return null;

  const handleSend = async (queryToSend) => {
    const text = (queryToSend || inputQuery).trim();
    if (!text || isLoading) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputQuery("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map(({ role, content }) => ({ role, content })),
        }),
      });

      // The route words its own refusals (too many messages, model busy);
      // show those rather than the generic error below.
      const data = await res.json().catch(() => null);
      if (!data?.reply) throw new Error("Concierge service unavailable");

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        recommendations: data.recommendations || [],
        suggestions: data.actionSuggestions || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Our concierge is momentarily unavailable. Please explore our [Jewellery Sketchbook](/jewellery) or [Reserve a Private Viewing](/private-viewing).",
          suggestions: ["Browse Jewellery", "Store Salons", "Private Viewing"],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  // Helper to parse simple markdown links & bold text
  const formatText = (content) => {
    if (!content) return null;
    const lines = content.split("\n");
    return lines.map((line, lineIdx) => {
      // Parse markdown links [text](url) and bold **text**
      const parts = line.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
      return (
        <p key={lineIdx} className={line === "" ? "h-2" : "mb-1.5 last:mb-0 leading-relaxed"}>
          {parts.map((part, partIdx) => {
            const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
            if (linkMatch) {
              const [, label, href] = linkMatch;
              const linkClass =
                "font-medium text-earth underline decoration-earth/50 underline-offset-2 hover:text-bark";
              /* Google Maps, WhatsApp and the phone leave the site — a new
                 tab (or the dialler), so the visitor keeps their place and
                 the chat. Only the site's own pages close the chat. */
              if (/^(https?:|tel:|mailto:)/i.test(href)) {
                const external = /^https?:/i.test(href);
                return (
                  <a
                    key={partIdx}
                    href={href}
                    className={linkClass}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {label}
                  </a>
                );
              }
              return (
                <Link key={partIdx} href={href} onClick={() => setIsOpen(false)} className={linkClass}>
                  {label}
                </Link>
              );
            }
            const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
            if (boldMatch) {
              return (
                <strong key={partIdx} className="font-semibold text-ink">
                  {boldMatch[1]}
                </strong>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* ── Floating Action Button With Authentic Vasundhara Logo ── */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close Vasundhara Concierge" : "Open Vasundhara Concierge"}
          className={`group relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[#c59b67]/60 bg-paper/95 p-2.5 shadow-[0_10px_30px_rgba(154,106,62,0.28)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#9a6a3e] hover:shadow-[0_12px_36px_rgba(154,106,62,0.38)] active:scale-95 ${
            isOpen ? "ring-2 ring-earth/40" : ""
          }`}
        >
          {/* Vasundhara Crest Logo Mark */}
          <div className="relative flex h-full w-full items-center justify-center">
            {isOpen ? (
              <svg
                className="h-6 w-6 text-earth transition-transform group-hover:rotate-90"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <Crest className="h-7 w-7 sm:h-8 sm:w-8 text-[#9a6a3e] transition-transform duration-300 group-hover:scale-110" />
            )}
          </div>
        </button>
      </div>

      {/* ── Concierge Chatbot Dialog ── */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Vasundhara Jewellery Concierge"
          className="fixed bottom-22 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[26rem] md:w-[28rem] h-[36rem] max-h-[82vh] rounded-3xl border border-earth/30 bg-paper/98 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.25)] flex flex-col z-50 overflow-hidden animate-fadeIn text-ink"
        >
          {/* The house's miniatures, faint behind the conversation: a
              flowering bough under the header, lotuses and the chhatri with
              its peacock above the input — the same "ghost" motifs as the
              home page folio. Never over the text: everything below sits on
              z-10, and this layer takes no clicks. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
            <Image
              src="/miniatures/folio/ghost-bough.webp"
              alt=""
              width={379}
              height={330}
              sizes="16rem"
              className="absolute -right-8 top-12 w-[58%] opacity-[0.17]"
            />
            <Image
              src="/miniatures/folio/ghost-lotuses.webp"
              alt=""
              width={260}
              height={307}
              sizes="10rem"
              className="absolute -left-3 bottom-14 w-[36%] opacity-[0.2]"
            />
            <Image
              src="/miniatures/folio/ghost-chhatri.webp"
              alt=""
              width={259}
              height={560}
              sizes="8rem"
              className="absolute -right-3 bottom-12 w-[24%] opacity-[0.15]"
            />
          </div>

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between border-b border-hairline/80 bg-leaf/40 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-earth/40 bg-paper shadow-xs">
                <Crest className="h-6 w-6 text-[#9a6a3e]" />
              </div>
              <div>
                <h3 className="text-sm tracking-wide text-earth leading-tight">
                  Vasundhara Concierge
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  <span className="text-[0.68rem] text-soft script">
                    Atelier Archival Advisor · Online
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                title="Restart conversation"
                className="rounded-lg p-1.5 text-soft hover:text-earth hover:bg-paper/80 transition-colors"
                aria-label="Reset chat"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close concierge"
                className="rounded-lg p-1.5 text-soft hover:text-earth hover:bg-paper/80 transition-colors"
                aria-label="Close dialog"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {/* Bubble */}
                <div
                  className={`max-w-[88%] rounded-2xl p-3.5 text-xs sm:text-[0.82rem] leading-relaxed shadow-xs ${
                    msg.role === "user"
                      ? "bg-earth text-leaf rounded-br-xs"
                      : "bg-leaf/80 border border-hairline text-ink rounded-bl-xs"
                  }`}
                >
                  {formatText(msg.content)}
                </div>

                {/* Specific Recommendations Rich Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-2.5 w-full space-y-2">
                    <p className="text-[0.68rem] font-mono uppercase tracking-wider text-earth font-medium">
                      Archival Pieces Matching Your Query:
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {msg.recommendations.map((piece) => (
                        <div
                          key={piece.code}
                          className="flex items-center gap-3 rounded-xl border border-hairline bg-paper p-2.5 shadow-xs hover:border-earth/60 transition-colors"
                        >
                          {piece.image && (
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-hairline bg-tan">
                              <Image
                                src={pieceThumb(piece.image)}
                                alt={piece.title}
                                fill
                                sizes="48px"
                                className="object-cover"
                                unoptimized={!canOptimize(pieceThumb(piece.image))}
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-earth truncate">
                              {piece.title}
                            </p>
                            <p className="text-[0.68rem] text-soft truncate mt-0.5">
                              {piece.goldQuality} {piece.metalType} · {piece.stones || "Fine Diamonds"}
                            </p>
                          </div>
                          <Link
                            href={piece.url}
                            onClick={() => setIsOpen(false)}
                            className="shrink-0 rounded-lg bg-earth/10 px-2.5 py-1 text-[0.68rem] font-medium text-earth hover:bg-earth hover:text-leaf transition-colors font-mono"
                          >
                            View &rarr;
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions Pills */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => handleSend(sug)}
                        className="rounded-full border border-earth/35 bg-paper px-2.5 py-1 text-[0.7rem] script text-earth hover:bg-earth hover:text-leaf transition-colors shadow-xs"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-soft py-2 px-1">
                <span className="inline-block h-2 w-2 rounded-full bg-earth animate-bounce" />
                <span
                  className="inline-block h-2 w-2 rounded-full bg-earth animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="inline-block h-2 w-2 rounded-full bg-earth animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
                <span className="script ml-1 text-soft/80">
                  Consulting the atelier archives...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <div className="relative z-10 border-t border-hairline/80 bg-leaf/25 p-3 sm:p-3.5">
            <div className="flex items-center gap-2 rounded-2xl border border-earth/30 bg-paper px-3.5 py-2 shadow-xs focus-within:border-earth focus-within:ring-1 focus-within:ring-earth/30 transition-all">
              <input
                ref={inputRef}
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about polki, bridal sets, salons, 22kt..."
                className="w-full bg-transparent text-xs sm:text-sm text-ink placeholder:text-soft/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!inputQuery.trim() || isLoading}
                aria-label="Send query"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-earth text-leaf transition-opacity hover:bg-bark disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <svg
                  className="h-3.5 w-3.5 transition-transform rotate-45"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
