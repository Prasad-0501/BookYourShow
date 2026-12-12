import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Heart,
  MapPin,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { DATE_OPTIONS } from '../data/events';
import type { CityName, MarqueeEvent, ShowtimeSlot, VenueSchedule } from '../types';

interface EventDetailViewProps {
  event: MarqueeEvent;
  city: CityName;
  selectedDate: string;
  onSelectDate: (dateLabel: string) => void;
  isSaved: boolean;
  onToggleSave: () => void;
  onBack: () => void;
  onOpenPreview: () => void;
  onSelectShowtime: (venue: VenueSchedule, showtime: ShowtimeSlot) => void;
}

export function EventDetailView({
  event,
  city,
  selectedDate,
  onSelectDate,
  isSaved,
  onToggleSave,
  onBack,
  onOpenPreview,
  onSelectShowtime,
}: EventDetailViewProps) {
  const [formatFilter, setFormatFilter] = useState<string>('All');
  const venues = event.venuesByCity[city] ?? [];

  const availableFormats = Array.from(
    new Set(['All', ...venues.flatMap((v) => v.showtimes.map((s) => s.format))])
  );

  return (
    <div className="min-h-screen bg-[#080A0F] pb-20">
      {/* Top Ambient Hero */}
      <div className="relative overflow-hidden border-b border-white/10">
        <div
          className="pointer-events-none absolute -top-20 left-1/3 h-96 w-[620px] rounded-full blur-[130px]"
          style={{ background: event.accentGlow }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#10141E] px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {city} Experiences
          </button>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Poster */}
            <div className="lg:col-span-4 xl:col-span-3">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#10141E] p-2 shadow-2xl">
                <img
                  src={event.poster}
                  alt={event.title}
                  className="aspect-[2/3] w-full rounded-2xl object-cover"
                />
              </div>
            </div>

            {/* Metadata & Cast */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-8 xl:col-span-9">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider"
                    style={{
                      borderColor: `${event.accentHex}55`,
                      backgroundColor: `${event.accentHex}18`,
                      color: event.accentHex,
                    }}
                  >
                    {event.category} · {event.releaseOrDateLabel}
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-slate-300">
                    {event.formatTag}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-2.5 py-1 font-mono text-xs text-[#F5B942]">
                    <Star className="h-3 w-3 fill-[#F5B942]" />
                    {event.curatorScore.toFixed(1)} · {event.audienceLove}
                  </span>
                </div>

                <div>
                  <h1 className="font-serif text-4xl font-semibold text-[#F4F1EA] sm:text-5xl">
                    {event.title}
                  </h1>
                  <p className="mt-1.5 text-base text-slate-300">{event.subtitle}</p>
                </div>

                <p className="max-w-3xl text-sm leading-relaxed text-slate-300/90">
                  {event.synopsis}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="font-semibold text-[#F4F1EA]">{event.directorOrHeadliner}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {event.duration}
                  </span>
                  <span className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
                    {event.ageRating}
                  </span>
                </div>

                {/* Cast / Lineup */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {event.castOrLineup.map((person) => (
                    <span
                      key={person}
                      className="rounded-full border border-white/10 bg-[#10141E] px-3 py-1 text-xs text-slate-300"
                    >
                      {person}
                    </span>
                  ))}
                </div>
              </div>

              {/* Curator Note + Actions */}
              <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#10141E]/85 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]" />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#F5B942]">
                      Acoustic &amp; Sightline Tip
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">{event.curatorNote}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenPreview}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Reel Preview
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSave}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                      isSaved
                        ? 'border-[#FB7185]/50 bg-[#FB7185]/15 text-[#FB7185]'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Date & Venue Showtimes */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Date Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Calendar className="mr-1 h-4 w-4 shrink-0 text-[#F5B942]" />
            {DATE_OPTIONS.map((d) => {
              const active = selectedDate === d.label;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDate(d.label)}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition ${
                    active
                      ? 'border-[#F5B942] bg-[#F5B942] text-[#080A0F]'
                      : 'border-white/10 bg-[#10141E] text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="font-mono text-[10px] uppercase opacity-80">{d.short}</div>
                  <div className="text-xs font-semibold">{d.label}</div>
                </button>
              );
            })}
          </div>

          {/* Format Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {availableFormats.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  formatFilter === fmt
                    ? 'bg-white/15 text-white'
                    : 'bg-[#10141E] text-slate-400 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Venue Cards */}
        <div className="mt-6 space-y-4">
          {venues.map((venue) => {
            const visibleShows = venue.showtimes.filter(
              (s) => formatFilter === 'All' || s.format === formatFilter
            );
            if (visibleShows.length === 0) return null;

            return (
              <div
                key={venue.venueId}
                className="rounded-3xl border border-white/10 bg-[#10141E] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 border-b border-white/8 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                        {venue.venueName}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#34D399]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#34D399]">
                        <Volume2 className="h-3 w-3" />
                        Acoustic {venue.acousticScore}/100
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {venue.neighborhood}, {venue.city} · {venue.distanceKm} km away
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {venue.amenities.map((am) => (
                      <span
                        key={am}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/8 bg-[#161B28] px-2.5 py-1 text-[11px] text-slate-300"
                      >
                        <ShieldCheck className="h-3 w-3 text-[#F5B942]" />
                        {am}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Showtimes */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {visibleShows.map((slot) => {
                    const isFilling = slot.occupancy >= 80;
                    const isModerate = slot.occupancy >= 55 && slot.occupancy < 80;
                    const statusColor = isFilling
                      ? '#FB7185'
                      : isModerate
                      ? '#F5B942'
                      : '#34D399';
                    const statusLabel = isFilling
                      ? 'Almost Full'
                      : isModerate
                      ? 'Filling Fast'
                      : 'Available';

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => onSelectShowtime(venue, slot)}
                        className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161B28] p-4 text-left transition-all hover:border-[#F5B942]/60 hover:bg-[#1B2233]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-lg font-semibold text-[#F4F1EA] group-hover:text-[#F5B942]">
                            {slot.displayTime}
                          </span>
                          <span className="font-mono text-xs font-semibold text-slate-200">
                            ₹{slot.basePrice}+
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{slot.format}</span>
                          <span>{slot.language}</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-[11px]">
                          <span className="truncate text-slate-400">{slot.screenName}</span>
                          <span className="font-medium" style={{ color: statusColor }}>
                            ● {statusLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
