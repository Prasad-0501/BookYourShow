import { ChevronLeft, ChevronRight, Clock, Film, Play, Sparkles, Star, Ticket } from 'lucide-react';
import type { CityName, MarqueeEvent, ShowtimeSlot, VenueSchedule } from '../types';

interface HeroStageProps {
  featuredEvents: MarqueeEvent[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  city: CityName;
  onOpenEvent: (event: MarqueeEvent) => void;
  onOpenPreview: (event: MarqueeEvent) => void;
  onQuickBook: (event: MarqueeEvent, venue: VenueSchedule, showtime: ShowtimeSlot) => void;
}

export function HeroStage({
  featuredEvents,
  activeIndex,
  onSelectIndex,
  city,
  onOpenEvent,
  onOpenPreview,
  onQuickBook,
}: HeroStageProps) {
  const active = featuredEvents[activeIndex] ?? featuredEvents[0];
  if (!active) return null;

  const cityVenues = active.venuesByCity[city] ?? [];
  const primaryVenue = cityVenues[0];
  const quickShowtimes = primaryVenue ? primaryVenue.showtimes.slice(0, 3) : [];

  const handlePrev = () => {
    onSelectIndex((activeIndex - 1 + featuredEvents.length) % featuredEvents.length);
  };

  const handleNext = () => {
    onSelectIndex((activeIndex + 1) % featuredEvents.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-[#080A0F]">
      {/* Dynamic Ambient Radial Backdrop */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-[480px] w-[760px] -translate-x-1/2 rounded-full blur-[130px] transition-all duration-700"
        style={{ background: active.accentGlow }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.03),transparent_55%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-widest"
                style={{
                  borderColor: `${active.accentHex}55`,
                  backgroundColor: `${active.accentHex}18`,
                  color: active.accentHex,
                }}
              >
                <Sparkles className="h-3 w-3" />
                Tonight&apos;s Spotlight · {active.releaseOrDateLabel}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                {active.formatTag}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs text-[#F5B942]">
                <Star className="h-3 w-3 fill-[#F5B942] text-[#F5B942]" />
                {active.curatorScore.toFixed(1)}
              </span>
            </div>

            <div>
              <h1 className="font-serif text-4xl font-semibold leading-[1.03] tracking-tight text-[#F4F1EA] sm:text-5xl lg:text-6xl">
                {active.title}
              </h1>
              <p className="mt-2 text-base font-medium text-slate-300 sm:text-lg">
                {active.subtitle}
              </p>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300/90 sm:text-[15px]">
              {active.synopsis}
            </p>

            {/* Metadata Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="font-medium text-slate-200">{active.directorOrHeadliner}</span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {active.duration}
              </span>
              <span className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                {active.ageRating}
              </span>
              <span className="text-[#34D399]">{active.audienceLove}</span>
            </div>

            {/* Instant Quick-Book Strip for Selected City */}
            {primaryVenue && (
              <div className="rounded-2xl border border-white/10 bg-[#10141E]/85 p-4 backdrop-blur-md">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                    <span className="font-semibold text-[#F4F1EA]">
                      Quick Book Tonight · {primaryVenue.venueName}
                    </span>
                    <span className="text-slate-400">({primaryVenue.neighborhood})</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    Acoustic {primaryVenue.acousticScore}/100
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {quickShowtimes.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onQuickBook(active, primaryVenue, slot)}
                      className="group flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#161B28] px-3.5 py-2 text-left transition-all hover:border-[#F5B942]/60 hover:bg-[#1D2436]"
                    >
                      <span className="font-mono text-xs font-semibold text-[#F4F1EA] group-hover:text-[#F5B942]">
                        {slot.displayTime}
                      </span>
                      <span className="text-[11px] text-slate-400">{slot.format}</span>
                      <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#34D399]">
                        ₹{slot.basePrice}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenEvent(active)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F5B942] px-5 py-3 text-sm font-semibold text-[#080A0F] shadow-[0_8px_30px_rgba(245,185,66,0.28)] transition-all hover:brightness-110"
              >
                <Ticket className="h-4 w-4" />
                Explore All Showtimes &amp; Venues
              </button>

              <button
                type="button"
                onClick={() => onOpenPreview(active)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-[#F4F1EA] transition-all hover:border-white/30 hover:bg-white/10"
              >
                <Play className="h-4 w-4 fill-current" />
                Preview Storyboard Reel
              </button>

              {/* Carousel Navigation */}
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous spotlight"
                  onClick={handlePrev}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#10141E] text-slate-300 transition hover:border-white/30 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {featuredEvents.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Spotlight ${item.title}`}
                      onClick={() => onSelectIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex ? 'w-6 bg-[#F5B942]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next spotlight"
                  onClick={handleNext}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#10141E] text-slate-300 transition hover:border-white/30 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Framed Poster Card */}
          <div className="relative mx-auto w-full max-w-[340px] lg:col-span-5 lg:max-w-[370px]">
            <div
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/15 bg-[#10141E] p-2 shadow-2xl transition-transform duration-500 hover:-translate-y-1"
              onClick={() => onOpenEvent(active)}
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl">
                <img
                  src={active.poster}
                  alt={active.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080A0F] via-transparent to-black/20" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  <Film className="h-3 w-3 text-[#F5B942]" />
                  {active.category.toUpperCase()}
                </div>

                <div className="absolute right-3 bottom-3 left-3 rounded-xl border border-white/12 bg-black/65 p-3 backdrop-blur-md">
                  <p className="text-[11px] uppercase tracking-wider text-[#F5B942]">
                    Curator&apos;s Note
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200">
                    {active.curatorNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
