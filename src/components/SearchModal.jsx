"use client";

import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { canOptimize } from "@/lib/imageUrl";
import { useRouter } from "next/navigation";
import { Crest } from "./Logo";

const SearchModalContext = createContext({
  isSearchOpen: false,
  openSearch: () => {},
  closeSearch: () => {},
});

export function useSearchModal() {
  return useContext(SearchModalContext);
}

const POPULAR_TAGS = ["Bridal", "Occasion", "Prêt"];

export function SearchModalProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  useEffect(() => {
    // Listen for custom event if triggered from non-react or external handlers
    const handleCustomOpen = () => setIsSearchOpen(true);
    window.addEventListener("open-search-modal", handleCustomOpen);
    return () => window.removeEventListener("open-search-modal", handleCustomOpen);
  }, []);

  return (
    <SearchModalContext.Provider
      value={{
        isSearchOpen,
        openSearch,
        closeSearch,
      }}
    >
      {children}
      <SearchModal />
    </SearchModalContext.Provider>
  );
}

export function SearchModal() {
  const router = useRouter();
  const { isSearchOpen, closeSearch } = useSearchModal();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const inputRef = useRef(null);
  const debounceTimer = useRef(null);

  const handleSelectPiece = useCallback((item) => {
    closeSearch();
    router.push(`/jewellery/${encodeURIComponent(String(item.code).toLowerCase())}`);
  }, [closeSearch, router]);

  // Focus input when opened
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
      const frame = requestAnimationFrame(() => { setQuery(""); setResults([]); setSelectedIndex(-1); });
      return () => cancelAnimationFrame(frame);
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isSearchOpen]);

  // Keydown handler
  useEffect(() => {
    if (!isSearchOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") {
        closeSearch();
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
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isSearchOpen, results, selectedIndex, closeSearch, handleSelectPiece]);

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
      console.error("Search modal error:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setLoading(Boolean(val.trim()));
    setSelectedIndex(-1);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 180);
  };

  const handleSelectTag = (tag) => {
    setQuery(tag);
    fetchSuggestions(tag);
    inputRef.current?.focus();
  };



  const highlightMatch = (text, q) => {
    if (!q || !text) return text;
    const parts = [];
    const lower = text.toLowerCase();
    const needle = q.toLowerCase();
    let offset = 0;
    let position = lower.indexOf(needle);
    while (position !== -1) {
      parts.push(text.slice(offset, position), text.slice(position, position + q.length));
      offset = position + q.length;
      position = lower.indexOf(needle, offset);
    }
    parts.push(text.slice(offset));
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <span key={i} className="text-earth font-semibold underline decoration-earth/40">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  if (!isSearchOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      className="fixed inset-0 z-[120] flex items-start justify-center p-3 sm:p-6 sm:pt-20 overflow-y-auto"
    >
      {/* Dimmed backdrop */}
      <div
        className="fixed inset-0 bg-ink/75 backdrop-blur-md transition-opacity duration-300"
        onClick={closeSearch}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 w-full max-w-2xl overflow-hidden border border-hairline bg-leaf p-5 sm:p-8 shadow-2xl transition-all duration-300 animate-fadeIn">
        {/* Top gold rule */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brass via-earth to-brass" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline/70 pb-4">
          <div className="flex items-center gap-3">
            <Crest className="h-6 w-auto text-earth" />
            <h2 id="search-modal-title" className="script text-base font-medium tracking-wide">
              Search the collection
            </h2>
          </div>
          <button
            type="button"
            onClick={closeSearch}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-soft hover:border-ink hover:text-ink transition-colors"
            aria-label="Close search dialog"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Input Bar */}
        <div className="mt-4">
          <div className="flex items-center gap-3 border border-earth/40 bg-paper px-4 py-3 transition-colors focus-within:border-earth shadow-inner">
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
              placeholder="Search by piece code, name or category..."
              className="w-full bg-transparent text-sm sm:text-base text-ink placeholder:text-soft/60 focus:outline-none"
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
                title="Clear"
              >
                ✕
              </button>
            )}
            <span className="hidden sm:inline text-[0.65rem] font-mono uppercase text-soft/70 border border-hairline px-1.5 py-0.5 rounded">
              ESC
            </span>
          </div>
        </div>

        {/* Popular Tags */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="font-mono text-[0.68rem] uppercase tracking-wider text-soft shrink-0">
            Suggested:
          </span>
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleSelectTag(tag)}
              className={`rounded-full border px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                query.toLowerCase() === tag.toLowerCase()
                  ? "border-earth bg-earth text-leaf"
                  : "border-hairline bg-paper text-soft hover:border-earth hover:text-ink"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Live Results with Suggestions */}
        <div className="mt-4 max-h-[22rem] overflow-y-auto space-y-2 no-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-center text-xs text-soft">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-earth border-t-transparent mr-2" />
              Searching archival sketchbook...
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPiece(item)}
                className={`w-full flex items-center gap-3.5 rounded-none border p-3 text-left transition-all ${
                  selectedIndex === idx
                    ? "border-earth bg-earth/10"
                    : "border-hairline bg-paper/60 hover:border-earth/60 hover:bg-paper"
                }`}
              >
                {item.image && (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-hairline bg-tan">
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
                    <span className="bg-earth/15 px-1.5 py-0.5 text-[0.62rem] uppercase tracking-wider font-mono text-earth">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink truncate leading-tight">
                    {highlightMatch(item.title, query)}
                  </p>
                  <p className="mt-0.5 text-xs text-soft truncate">
                    {item.stones ? `${item.stones} · ` : ""}{item.gold_quality || ""} {item.metal_type || "Specifications on request"}
                  </p>
                </div>
                <span className="text-earth text-sm shrink-0 font-mono transition-transform group-hover:translate-x-1">
                  →
                </span>
              </button>
            ))
          ) : query ? (
            <div className="py-12 text-center text-xs text-soft">
              No pieces found matching &ldquo;{query}&rdquo;. Try a category or piece code.
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-soft/80 script">
              Search by piece code, name or category.
            </div>
          )}
        </div>

        {/* Footer Link */}
        <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between text-xs">
          <span className="text-soft script">Vasundhara Diamond Roof Atelier</span>
          <button
            type="button"
            onClick={() => {
              closeSearch();
              router.push("/jewellery");
            }}
            className="text-earth hover:text-bark font-medium"
          >
            Browse entire collection &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
