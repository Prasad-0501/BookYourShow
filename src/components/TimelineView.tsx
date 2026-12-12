import { useMemo, useState } from 'react';
import { ArrowRight, Clock, MapPin, Sparkles } from 'lucide-react';
import type { CityName, EventCategory, MarqueeEvent, ShowtimeSlot, VenueSchedule } from '../types';

interface TimelineViewProps {
  events: MarqueeEvent[];
  city: CityName;
  onQuickBook: (event: MarqueeEvent, venue: VenueSchedule, showtime: ShowtimeSlot) => void;
  onOpenEvent: (event: MarqueeEvent) => void;
}

interface TimelineEntry {
  event: MarqueeEvent;
  venue: VenueSchedule;
  showtime: ShowtimeSlot;
}

export function TimelineView({ events, city, onQuickBook, onOpenEvent }: TimelineViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | EventCategory>('all');

  const groupedByTime = useMemo(() => {
    const entries: TimelineEntry[] = [];
    events.forEach((ev) => {
      if (catFilter !== 'all' && ev.category !== catFilter) return;
      const venues = ev.venuesByCity[city] ?? [];
      venues.forEach((venue) => {
        venue.showtimes.forEach((showtime) => {
          entries.push({ event: ev, venue, showtime });
        });
      });
    });

    const map = new Map<string, { displayTime: string; isLateNight: boolean; items: TimelineEntry[] }>();
    entries
      .sort((a, b) => a.showtime.time.localeCompare(b.showtime.time))
      .forEach((item) => {
        const key = item.showtime.time;
        if (!map.has(key)) {
          map.set(key, {
            displayTime: item.showtime.displayTime,
            isLateNight: Boolean(item.showtime.isLateNight),
            items: [],
          });
        }
        map.get(key)!.items.push(item);
      });

    return Array.from(map.entries());
  }, [events, city, catFilter]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#34D399]">
            <Clock className="h-3.5 w-3.5" />
            Chronological Showtime Matrix · {city}
          </div>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#F4F1EA] sm:text-4xl">
            Tonight&apos;s Curtain Timeline
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Browse by departure time instead of scrolling endlessly — pick what starts when you&apos;re free.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'cinema', 'music', 'comedy', 'theatre'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                catFilter === cat
                  ? 'bg-[#F5B942] text-[#080A0F]'
                  : 'border border-white/10 bg-[#10141E] text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-10">
        {groupedByTime.map(([timeKey, bucket]) => (
          <div key={timeKey} className="relative grid gap-4 md:grid-cols-12">
            {/* Time Column */}
            <div className="md:col-span-3">
              <div className="sticky top-24 rounded-2xl border border-white/10 bg-[#10141E] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-semibold text-[#F4F1EA]">
                    {bucket.displayTime}
                  </span>
                  {bucket.isLateNight && (
                    <span className="rounded-full bg-[#A78BFA]/20 px-2 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                      LATE
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {bucket.items.length} curtain calls in {city}
                </p>
              </div>
            </div>

            {/* Shows at this time */}
            <div className="grid gap-3 sm:grid-cols-2 md:col-span-9">
              {bucket.items.map(({ event, venue, showtime }) => {
                const isHot = showtime.occupancy >= 80;
                return (
                  <div
                    key={`${venue.venueId}-${showtime.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-[#10141E] p-3.5 transition hover:border-white/25 hover:bg-[#141926]"
                  >
                    <img
                      src={event.poster}
                      alt={event.title}
                      onClick={() => onOpenEvent(event)}
                      className="h-24 w-16 shrink-0 cursor-pointer rounded-xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] uppercase"
                          style={{
                            backgroundColor: `${event.accentHex}20`,
                            color: event.accentHex,
                          }}
                        >
                          {showtime.format}
                        </span>
                        <span className="text-[11px] text-slate-400">{event.duration}</span>
                      </div>

                      <h3
                        onClick={() => onOpenEvent(event)}
                        className="mt-1 cursor-pointer truncate font-serif text-xl font-semibold text-[#F4F1EA] group-hover:text-[#F5B942]"
                      >
                        {event.title}
                      </h3>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0 text-slate-500" />
                        {venue.venueName} · {venue.neighborhood}
                      </p>

                      {/* Occupancy Bar + CTA */}
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className={isHot ? 'text-[#FB7185]' : 'text-[#34D399]'}>
                              {isHot ? 'Filling Fast' : 'Good Seats'}
                            </span>
                            <span className="font-mono text-slate-400">{showtime.occupancy}%</span>
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${showtime.occupancy}%`,
                                backgroundColor: isHot ? '#FB7185' : '#34D399',
                              }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onQuickBook(event, venue, showtime)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#F5B942] px-3 py-2 font-mono text-xs font-semibold text-[#080A0F] transition hover:brightness-110"
                        >
                          ₹{showtime.basePrice}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {groupedByTime.length === 0 && (
        <div className="mt-10 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#10141E] p-10 text-sm text-slate-400">
          <Sparkles className="h-4 w-4 text-[#F5B942]" />
          No shows found for this category tonight in {city}.
        </div>
      )}
    </section>
  );
}
