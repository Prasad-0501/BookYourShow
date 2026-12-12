import { useMemo, useState } from 'react';
import { Flame, Heart, Play, SlidersHorizontal, Sparkles, Star } from 'lucide-react';
import type { CityName, EventCategory, MarqueeEvent, ShowtimeSlot, VenueSchedule } from '../types';

interface DiscoveryViewProps {
  events: MarqueeEvent[];
  city: CityName;
  wishlist: string[];
  onToggleWishlist: (eventId: string) => void;
  onOpenEvent: (event: MarqueeEvent) => void;
  onOpenPreview: (event: MarqueeEvent) => void;
  onQuickBook: (event: MarqueeEvent, venue: VenueSchedule, showtime: ShowtimeSlot) => void;
}

const CATEGORIES: { id: 'all' | EventCategory; label: string }[] = [
  { id: 'all', label: 'All Experiences' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'music', label: 'Live Music' },
  { id: 'comedy', label: 'Stand-Up' },
  { id: 'theatre', label: 'Theatre' },
];

type SortOption = 'curator' | 'price-asc' | 'filling';

export function DiscoveryView({
  events,
  city,
  wishlist,
  onToggleWishlist,
  onOpenEvent,
  onOpenPreview,
  onQuickBook,
}: DiscoveryViewProps) {
  const [category, setCategory] = useState<'all' | EventCategory>('all');
  const [onlySaved, setOnlySaved] = useState(false);
  const [under400, setUnder400] = useState(false);
  const [lateShow, setLateShow] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('curator');

  const filteredEvents = useMemo(() => {
    const list = events.filter((ev) => {
      if (category !== 'all' && ev.category !== category) return false;
      if (onlySaved && !wishlist.includes(ev.id)) return false;

      const venues = ev.venuesByCity[city] ?? [];
      const minPrice = Math.min(...venues.flatMap((v) => v.showtimes.map((s) => s.basePrice)));
      if (under400 && minPrice > 400) return false;

      if (lateShow) {
        const hasLate = venues.some((v) => v.showtimes.some((s) => s.isLateNight));
        if (!hasLate) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'curator') return b.curatorScore - a.curatorScore;
      if (sortBy === 'price-asc') {
        const minA = Math.min(...(a.venuesByCity[city] ?? []).flatMap((v) => v.showtimes.map((s) => s.basePrice)));
        const minB = Math.min(...(b.venuesByCity[city] ?? []).flatMap((v) => v.showtimes.map((s) => s.basePrice)));
        return minA - minB;
      }
      const maxOccA = Math.max(...(a.venuesByCity[city] ?? []).flatMap((v) => v.showtimes.map((s) => s.occupancy)));
      const maxOccB = Math.max(...(b.venuesByCity[city] ?? []).flatMap((v) => v.showtimes.map((s) => s.occupancy)));
      return maxOccB - maxOccA;
    });
  }, [events, category, onlySaved, wishlist, under400, lateShow, sortBy, city]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-5 border-b border-white/8 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#F5B942]">
            <Sparkles className="h-3.5 w-3.5" />
            Now Playing &amp; On Stage in {city}
          </div>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#F4F1EA] sm:text-4xl">
            Curated Experiences
          </h2>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                category === cat.id
                  ? 'bg-[#F4F1EA] text-[#080A0F] shadow-sm'
                  : 'border border-white/10 bg-[#10141E] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Mood / Price / Sort Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex items-center gap-1.5 text-xs text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters:
          </span>
          <button
            type="button"
            onClick={() => setUnder400((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition ${
              under400
                ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                : 'border-white/10 bg-[#10141E] text-slate-300 hover:border-white/25'
            }`}
          >
            Under ₹400
          </button>
          <button
            type="button"
            onClick={() => setLateShow((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition ${
              lateShow
                ? 'border-[#A78BFA]/60 bg-[#A78BFA]/15 text-[#A78BFA]'
                : 'border-white/10 bg-[#10141E] text-slate-300 hover:border-white/25'
            }`}
          >
            After 10 PM
          </button>
          <button
            type="button"
            onClick={() => setOnlySaved((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition ${
              onlySaved
                ? 'border-[#FB7185]/60 bg-[#FB7185]/15 text-[#FB7185]'
                : 'border-white/10 bg-[#10141E] text-slate-300 hover:border-white/25'
            }`}
          >
            <Heart className={`h-3 w-3 ${onlySaved ? 'fill-current' : ''}`} />
            Saved ({wishlist.length})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-white/10 bg-[#10141E] px-3 py-1.5 text-xs text-[#F4F1EA] focus:outline-none"
          >
            <option value="curator">Curator Score</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="filling">Filling Fastest</option>
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredEvents.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-white/15 bg-[#10141E]/60 p-12 text-center">
          <p className="font-serif text-2xl text-[#F4F1EA]">No matching experiences</p>
          <p className="mt-2 text-sm text-slate-400">
            Try clearing one of your active filters or switching categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setOnlySaved(false);
              setUnder400(false);
              setLateShow(false);
            }}
            className="mt-5 rounded-xl bg-[#F5B942] px-4 py-2 text-xs font-semibold text-[#080A0F]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((ev) => {
            const venues = ev.venuesByCity[city] ?? [];
            const primaryVenue = venues[0];
            const nextShow = primaryVenue?.showtimes[0];
            const minPrice = Math.min(...venues.flatMap((v) => v.showtimes.map((s) => s.basePrice)));
            const peakOccupancy = Math.max(...venues.flatMap((v) => v.showtimes.map((s) => s.occupancy)));
            const isSaved = wishlist.includes(ev.id);

            return (
              <article
                key={ev.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#10141E] transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
              >
                {/* Poster Viewport */}
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={ev.poster}
                    alt={ev.title}
                    onClick={() => onOpenEvent(ev)}
                    className="h-full w-full cursor-pointer object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10141E] via-transparent to-black/35" />

                  {/* Top Badges */}
                  <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                    <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md">
                      {ev.category} · {ev.ageRating}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Preview storyboard"
                        onClick={() => onOpenPreview(ev)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition hover:border-[#F5B942] hover:text-[#F5B942]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        aria-label="Toggle wishlist"
                        onClick={() => onToggleWishlist(ev.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
                          isSaved
                            ? 'border-[#FB7185]/60 bg-[#FB7185]/20 text-[#FB7185]'
                            : 'border-white/15 bg-black/60 text-white hover:border-white/40'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Overlay Score & Occupancy */}
                  <div className="absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2">
                    <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-xs text-[#F5B942] backdrop-blur-md">
                      <Star className="h-3 w-3 fill-[#F5B942]" />
                      {ev.curatorScore.toFixed(1)}
                    </div>
                    {peakOccupancy >= 78 && (
                      <div className="flex items-center gap-1 rounded-full border border-[#FB7185]/40 bg-[#FB7185]/20 px-2.5 py-1 text-[11px] font-medium text-[#FDA4AF] backdrop-blur-md">
                        <Flame className="h-3 w-3" />
                        {peakOccupancy}% Filled
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        onClick={() => onOpenEvent(ev)}
                        className="cursor-pointer font-serif text-2xl font-semibold leading-tight text-[#F4F1EA] transition group-hover:text-[#F5B942]"
                      >
                        {ev.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{ev.subtitle}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {ev.vibeTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/8 pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400">From </span>
                        <span className="font-mono text-sm font-semibold text-[#F4F1EA]">
                          ₹{minPrice}
                        </span>
                      </div>
                      <span className="text-slate-400">{ev.duration}</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenEvent(ev)}
                        className="flex-1 rounded-xl border border-white/12 bg-[#161B28] py-2.5 text-xs font-semibold text-[#F4F1EA] transition hover:border-[#F5B942]/50 hover:bg-[#1C2334]"
                      >
                        Showtimes &amp; Venues
                      </button>
                      {primaryVenue && nextShow && (
                        <button
                          type="button"
                          onClick={() => onQuickBook(ev, primaryVenue, nextShow)}
                          className="rounded-xl bg-[#F5B942]/15 px-3 py-2.5 font-mono text-xs font-semibold text-[#F5B942] transition hover:bg-[#F5B942] hover:text-[#080A0F]"
                          title={`Quick book ${nextShow.displayTime} at ${primaryVenue.venueName}`}
                        >
                          {nextShow.displayTime} →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
