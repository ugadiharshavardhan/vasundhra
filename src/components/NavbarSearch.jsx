"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { canOptimize } from "@/lib/imageUrl";
import { useRouter } from "next/navigation";
import { useSearchModal } from "./SearchModal";

const POPULAR_TAGS = ["Polki", "Choker", "Emerald", "Bridal", "Jhumka", "Kada", "Diamond"];

export function NavbarSearch({ isHero = false }) {
  const router = useRouter();
  const { openSearch } = useSearchModal();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [mobileOpen, setMobileOpen] = useState(false);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const mobileInputRef = useRef(null);
  const debounceTimer = useRef(null);

  // Fetch search suggestions
  const fetchSuggestions = useCallback(async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/jewellery/search?q=${encodeURIComponent(searchTerm)}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error("Navbar search error:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setSelectedIndex(-1);
    if (!isOpen) setIsOpen(true);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 180);
  };

  const handleSelectTag = (tag) => {
    setQuery(tag);
    fetchSuggestions(tag);
    if (!isOpen) setIsOpen(true);
  };

  const handleSelectPiece = (item) => {
    setIsOpen(false);
    setMobileOpen(false);
    setQuery("");
    // Navigate to target catalogue page and target plate
    const targetGroup = item.group === "wedding" ? "wedding" : "jewellery";
    const targetParam = item.plate_no || item.code || item.id;
    router.push(`/${targetGroup}?plate=${encodeURIComponent(targetParam)}`);
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      setIsOpen(false);
      setMobileOpen(false);
      inputRef.current?.blur();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelectPiece(results[selectedIndex]);
      } else if (results.length > 0) {
        handleSelectPiece(results[0]);
      }
    }
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Highlight matching text helper
  const highlightMatch = (text, q) => {
    if (!q || !text) return text;
    const parts = text.split(new RegExp(`(${q})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <span key={i} className="text-[#c59b67] font-semibold underline decoration-[#c59b67]/40">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div ref={containerRef} className="relative">
      {/* ── Desktop Search Trigger (Non-Intrusive Button) ── */}
      <div className="hidden lg:flex items-center">
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search jewellery collection"
          className={`group flex items-center gap-1.5 rounded-full border px-3 py-1.5 transition-all duration-200 text-xs tracking-wider ${
            isHero
              ? "border-white/20 bg-black/25 text-paper hover:border-white/40 hover:text-white"
              : "border-hairline bg-paper/60 text-soft hover:border-earth/40 hover:text-ink"
          }`}
        >
          <svg
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
            />
          </svg>
          <span className="script text-xs">Search</span>
        </button>
      </div>

      {/* ── Mobile Search Trigger ── */}
      <div className="lg:hidden flex items-center">
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search jewellery"
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isHero
              ? "border-white/20 text-paper hover:text-white"
              : "border-hairline text-soft hover:text-ink"
          }`}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
            />
          </svg>
        </button>
      </div>

      {/* ── Mobile Full-Screen / Slide-Down Search Overlay ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper/98 backdrop-blur-xl lg:hidden animate-fadeIn">
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3.5">
            <div className="flex flex-1 items-center gap-2.5 rounded-full border border-earth/30 bg-leaf/40 px-3 py-2">
              <svg
                className="h-4 w-4 text-earth shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>
              <input
                ref={mobileInputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Search jewellery, polki, chokers..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-soft/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                  }}
                  className="text-xs text-soft hover:text-ink"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="ml-3 script text-sm text-soft hover:text-ink whitespace-nowrap"
            >
              Cancel
            </button>
          </div>

          {/* Mobile Quick Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-hairline/60 px-4 py-2.5 no-scrollbar">
            <span className="text-[0.68rem] uppercase tracking-wider text-soft shrink-0 font-mono">
              Quick:
            </span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleSelectTag(tag)}
                className={`rounded-full border px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                  query.toLowerCase() === tag.toLowerCase()
                    ? "border-earth bg-earth text-leaf"
                    : "border-hairline bg-paper text-soft hover:border-earth"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Mobile Suggestions List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {loading ? (
              <div className="flex items-center justify-center py-12 text-center text-xs text-soft">
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-earth border-t-transparent mr-2" />
                Searching royal catalogue...
              </div>
            ) : results.length > 0 ? (
              results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPiece(item)}
                  className="w-full flex items-center gap-3.5 rounded-xl border border-hairline bg-paper p-3 text-left hover:border-earth/60 hover:bg-leaf/50 transition-all shadow-xs"
                >
                  {item.image && (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-hairline bg-tan">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                        unoptimized={!canOptimize(item.image)}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-earth/15 px-1.5 py-0.5 text-[0.62rem] uppercase tracking-wider font-mono text-earth">
                        {item.category}
                      </span>
                      <span className="text-[0.65rem] font-mono text-soft">
                        {item.code}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink truncate leading-tight">
                      {highlightMatch(item.title, query)}
                    </p>
                    <p className="mt-0.5 text-xs text-soft truncate">
                      {item.stones || item.metal_type || "Gold"}
                    </p>
                  </div>
                  <span className="text-earth text-sm shrink-0">→</span>
                </button>
              ))
            ) : query ? (
              <div className="py-12 text-center text-xs text-soft">
                No matching pieces found for &ldquo;{query}&rdquo;
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-soft/70 script">
                Type above or select a category to discover archival masterpieces
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Desktop Floating Suggestions Dropdown ── */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2.5 w-[28rem] xl:w-[32rem] rounded-2xl border border-hairline/80 bg-paper/98 backdrop-blur-xl shadow-2xl p-4 text-ink z-50 animate-fadeIn divide-y divide-hairline">
          {/* Desktop Search Input Box */}
          <div className="pb-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-earth/35 bg-leaf/40 px-3.5 py-2 transition-all focus-within:border-earth focus-within:bg-paper">
              <svg
                className="h-4 w-4 text-earth shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Search jewellery, polki, chokers, emeralds..."
                className="w-full bg-transparent text-xs sm:text-sm text-ink placeholder:text-soft/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                    inputRef.current?.focus();
                  }}
                  className="text-xs text-soft hover:text-ink px-1"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[0.62rem] font-mono tracking-wider uppercase text-soft/70 hover:text-earth border border-hairline px-1.5 py-0.5 rounded"
                title="Close"
              >
                Esc
              </button>
            </div>
          </div>

          {/* Quick Filter Header */}
          <div className="py-3">
            <div className="flex items-center justify-between text-[0.68rem] uppercase tracking-wider font-mono text-soft mb-2">
              <span>Quick Categories</span>
              {results.length > 0 && <span>{results.length} pieces found</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleSelectTag(tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-[0.7rem] transition-colors ${
                    query.toLowerCase() === tag.toLowerCase()
                      ? "border-earth bg-earth text-leaf"
                      : "border-hairline bg-paper/60 text-soft hover:border-earth/80 hover:text-ink"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Results List */}
          <div className="pt-3 max-h-[22rem] overflow-y-auto space-y-1.5 no-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-center text-xs text-soft">
                <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-earth border-t-transparent mr-2" />
                Searching archival sketchbook...
              </div>
            ) : results.length > 0 ? (
              results.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPiece(item)}
                  className={`w-full flex items-center gap-3.5 rounded-xl p-2.5 text-left transition-all ${
                    selectedIndex === idx
                      ? "bg-earth/15 border border-earth/40"
                      : "hover:bg-leaf/80 hover:border-hairline border border-transparent"
                  }`}
                >
                  {item.image && (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-hairline bg-tan">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                        unoptimized={!canOptimize(item.image)}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-earth/15 px-1.5 py-0.5 text-[0.6rem] uppercase tracking-wider font-mono text-earth">
                        {item.category}
                      </span>
                      <span className="text-[0.62rem] font-mono text-soft">
                        {item.code}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-ink truncate leading-tight">
                      {highlightMatch(item.title, query)}
                    </p>
                    <p className="mt-0.5 text-[0.7rem] text-soft truncate">
                      {item.stones ? `${item.stones} · ` : ""}{item.gold_quality || ""} {item.metal_type || "Gold"}
                    </p>
                  </div>
                  <span className="text-earth text-xs font-mono transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </button>
              ))
            ) : query ? (
              <div className="py-8 text-center text-xs text-soft">
                No pieces found matching &ldquo;{query}&rdquo;
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-soft/70 script">
                Type above to search pieces, materials, or stones across the collection
              </div>
            )}
          </div>

          {/* Footer Link */}
          <div className="pt-2.5 mt-2 flex items-center justify-between text-[0.7rem]">
            <span className="text-soft/60 script">Vasundhara Atelier Archive</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push("/jewellery");
              }}
              className="text-earth hover:text-bark font-medium"
            >
              Browse complete sketchbook &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
