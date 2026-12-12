import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, MapPin, Search, X } from 'lucide-react';
import type { CityName, MarqueeEvent } from '../types';

interface SearchCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: MarqueeEvent[];
  city: CityName;
  onSelectEvent: (event: MarqueeEvent) => void;
}

export function SearchCommandModal({
  isOpen,
  onClose,
  events,
  city,
  onSelectEvent,
}: SearchCommandModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;

    return events.filter((ev) => {
      const venues = ev.venuesByCity[city] ?? [];
      const venueMatch = venues.some(
        (v) => v.venueName.toLowerCase().includes(q) || v.neighborhood.toLowerCase().includes(q)
      );
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.subtitle.toLowerCase().includes(q) ||
        ev.directorOrHeadliner.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.vibeTags.some((t) => t.toLowerCase().includes(q)) ||
        venueMatch
      );
    });
  }, [query, events, city]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-md sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#10141E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-[#F5B942]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search films, concerts, venues or moods in ${city}...`}
            className="w-full bg-transparent text-sm text-[#F4F1EA] placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No matching shows or venues found in {city}. Try &ldquo;IMAX&rdquo;, &ldquo;synth&rdquo;, or &ldquo;jazz&rdquo;.
            </div>
          ) : (
            <div className="space-y-1.5">
              {results.map((ev) => {
                const venue = ev.venuesByCity[city]?.[0];
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      onSelectEvent(ev);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3.5 rounded-xl p-2.5 text-left transition hover:bg-white/6"
                  >
                    <img
                      src={ev.poster}
                      alt={ev.title}
                      className="h-14 w-10 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-[#F4F1EA]">{ev.title}</span>
                        <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                          {ev.category}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-400">{ev.subtitle}</p>
                      {venue && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#34D399]">
                          <MapPin className="h-3 w-3" />
                          {venue.venueName} · {venue.neighborhood}
                        </p>
                      )}
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/8 bg-[#0B0E16] px-4 py-2 text-[11px] text-slate-500">
          <span>Tip: Press Esc to close</span>
          <span className="font-mono">Showing {results.length} experiences</span>
        </div>
      </div>
    </div>
  );
}
