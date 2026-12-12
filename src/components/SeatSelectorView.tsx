import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Coffee,
  Minus,
  Plus,
  Sparkles,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { CONCESSIONS } from '../data/concessions';
import type {
  BookedTicketPass,
  CityName,
  MarqueeEvent,
  SeatInfo,
  ShowtimeSlot,
  VenueSchedule,
} from '../types';
import {
  ROW_LETTERS,
  buildSeatTiers,
  detectOrphanSeat,
  findBestContiguousSeats,
  generateSeatMap,
} from '../utils/seatLayout';

interface SeatSelectorViewProps {
  event: MarqueeEvent;
  city: CityName;
  venue: VenueSchedule;
  showtime: ShowtimeSlot;
  dateLabel: string;
  alreadyBookedSeats: string[];
  onBack: () => void;
  onConfirmBooking: (pass: BookedTicketPass) => void;
}

export function SeatSelectorView({
  event,
  city,
  venue,
  showtime,
  dateLabel,
  alreadyBookedSeats,
  onBack,
  onConfirmBooking,
}: SeatSelectorViewProps) {
  const tiers = useMemo(() => buildSeatTiers(showtime.basePrice), [showtime.basePrice]);
  const tierMap = useMemo(() => new Map(tiers.map((t) => [t.id, t])), [tiers]);

  const baseSeats = useMemo(
    () =>
      generateSeatMap(
        `${showtime.id}-${dateLabel}`,
        showtime.basePrice,
        showtime.occupancy,
        alreadyBookedSeats
      ),
    [showtime.id, dateLabel, showtime.basePrice, showtime.occupancy, alreadyBookedSeats]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    findBestContiguousSeats(baseSeats, 2)
  );
  const [hoveredSeat, setHoveredSeat] = useState<SeatInfo | null>(null);
  const [showSweetSpot, setShowSweetSpot] = useState(true);
  const [desiredCount, setDesiredCount] = useState(2);
  const [concessionQty, setConcessionQty] = useState<Record<string, number>>({});
  const [splitCount, setSplitCount] = useState(2);
  const [attendeeName, setAttendeeName] = useState('Aarav Mehta');
  const [attendeeEmail, setAttendeeEmail] = useState('aarav@marquee.club');
  const [formError, setFormError] = useState('');

  const seatById = useMemo(() => new Map(baseSeats.map((s) => [s.id, s])), [baseSeats]);

  const selectedSeats = useMemo(
    () =>
      selectedIds
        .map((id) => seatById.get(id))
        .filter((s): s is SeatInfo => Boolean(s))
        .sort((a, b) => a.row.localeCompare(b.row) || a.number - b.number),
    [selectedIds, seatById]
  );

  const orphanSeat = useMemo(
    () => detectOrphanSeat(baseSeats, selectedIds),
    [baseSeats, selectedIds]
  );

  const toggleSeat = (seat: SeatInfo) => {
    if (seat.status === 'occupied') return;
    setFormError('');
    setSelectedIds((prev) => {
      if (prev.includes(seat.id)) {
        return prev.filter((id) => id !== seat.id);
      }
      if (prev.length >= 8) {
        return [...prev.slice(1), seat.id];
      }
      return [...prev, seat.id];
    });
  };

  const handleAutoPick = (count: number) => {
    setDesiredCount(count);
    const best = findBestContiguousSeats(baseSeats, count);
    if (best.length > 0) {
      setSelectedIds(best);
      setSplitCount(Math.max(1, count));
      setFormError('');
    }
  };

  const updateConcession = (id: string, delta: number) => {
    setConcessionQty((prev) => {
      const next = Math.max(0, Math.min(6, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const seatsSubtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const selectedConcessions = CONCESSIONS.filter((c) => (concessionQty[c.id] ?? 0) > 0).map(
    (c) => ({
      id: c.id,
      name: c.name,
      qty: concessionQty[c.id] ?? 0,
      price: c.price,
    })
  );
  const concessionsSubtotal = selectedConcessions.reduce((sum, c) => sum + c.qty * c.price, 0);
  const convenienceFee = selectedSeats.length > 0 ? selectedSeats.length * 38 : 0;
  const grandTotal = seatsSubtotal + concessionsSubtotal + convenienceFee;

  const handleCheckout = () => {
    if (selectedSeats.length === 0) {
      setFormError('Select at least one seat on the layout map.');
      return;
    }
    if (!attendeeName.trim() || !attendeeEmail.includes('@')) {
      setFormError('Enter your name and a valid email for the digital pass.');
      return;
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const pass: BookedTicketPass = {
      bookingId: `MRQ-${randomDigits}`,
      createdAt: new Date().toISOString(),
      eventId: event.id,
      eventTitle: event.title,
      category: event.category,
      poster: event.poster,
      accentHex: event.accentHex,
      city,
      dateLabel,
      venueName: venue.venueName,
      neighborhood: venue.neighborhood,
      screenName: showtime.screenName,
      showtime: showtime.displayTime,
      format: showtime.format,
      seats: selectedSeats.map((s) => ({
        id: s.id,
        tierName: tierMap.get(s.tier)?.name ?? 'Standard',
        price: s.price,
      })),
      concessions: selectedConcessions,
      convenienceFee,
      totalAmount: grandTotal,
      attendeeName: attendeeName.trim(),
      attendeeEmail: attendeeEmail.trim(),
    };

    onConfirmBooking(pass);
  };

  const isStageMode = event.category === 'music' || event.category === 'comedy' || event.category === 'theatre';

  return (
    <div className="min-h-screen bg-[#080A0F] pb-16">
      {/* Top Booking Header */}
      <div className="border-b border-white/10 bg-[#0D1018]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#161B28] text-slate-300 transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl font-semibold text-[#F4F1EA] sm:text-2xl">
                  {event.title}
                </h1>
                <span className="rounded bg-[#F5B942]/15 px-2 py-0.5 font-mono text-[10px] text-[#F5B942]">
                  {showtime.format}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {venue.venueName} ({venue.neighborhood}) · {dateLabel} ·{' '}
                <span className="font-mono text-slate-200">{showtime.displayTime}</span>
              </p>
            </div>
          </div>

          {/* Quick Smart Pick Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Auto-pick:</span>
            {[1, 2, 3, 4].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleAutoPick(num)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs transition ${
                  desiredCount === num && selectedIds.length === num
                    ? 'border-[#F5B942] bg-[#F5B942] font-bold text-[#080A0F]'
                    : 'border-white/12 bg-[#161B28] text-slate-300 hover:border-white/30'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowSweetSpot((v) => !v)}
              className={`ml-1 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                showSweetSpot
                  ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
                  : 'border-white/12 bg-[#161B28] text-slate-300'
              }`}
            >
              <Wand2 className="h-3.5 w-3.5" />
              Acoustic Sweet Spot
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12">
        {/* Left: Interactive Seat Auditorium */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-3xl border border-white/10 bg-[#10141E] p-4 sm:p-6">
            {/* Curved Screen / Stage */}
            <div className="mx-auto mb-8 max-w-lg text-center">
              <svg viewBox="0 0 400 42" className="w-full overflow-visible">
                <defs>
                  <linearGradient id="screenGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={event.accentHex} stopOpacity="0.15" />
                    <stop offset="50%" stopColor={event.accentHex} stopOpacity="0.95" />
                    <stop offset="100%" stopColor={event.accentHex} stopOpacity="0.15" />
                  </linearGradient>
                </defs>
                <path
                  d="M 18 30 Q 200 4 382 30"
                  fill="none"
                  stroke="url(#screenGlow)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M 24 32 Q 200 8 376 32 L 354 42 Q 200 22 46 42 Z"
                  fill={event.accentHex}
                  fillOpacity="0.08"
                />
              </svg>
              <p className="-mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400">
                {isStageMode ? 'Thrust Stage · All Eyes Forward' : 'Curved Projection Screen · Eyes This Way'}
              </p>
            </div>

            {/* Tier Legend */}
            <div className="mb-6 flex flex-wrap items-center justify-center gap-4 border-b border-white/8 pb-4 text-xs">
              {tiers.map((tier) => (
                <div key={tier.id} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: tier.accentColor }}
                  />
                  <span className="font-medium text-slate-200">{tier.name}</span>
                  <span className="font-mono text-slate-400">₹{tier.price}</span>
                </div>
              ))}
            </div>

            {/* Seat Matrix */}
            <div className="overflow-x-auto pb-2">
              <div className="mx-auto min-w-[540px] max-w-2xl space-y-2.5">
                {ROW_LETTERS.map((row) => {
                  const rowSeats = baseSeats
                    .filter((s) => s.row === row)
                    .sort((a, b) => a.number - b.number);
                  const tier = tierMap.get(rowSeats[0].tier)!;
                  const showTierDivider = row === 'C' || row === 'G';

                  return (
                    <div key={row}>
                      {showTierDivider && (
                        <div className="my-3 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-500">
                          <div className="h-px flex-1 bg-white/8" />
                          <span className="font-mono" style={{ color: tier.accentColor }}>
                            {tier.name} · ₹{tier.price}
                          </span>
                          <div className="h-px flex-1 bg-white/8" />
                        </div>
                      )}

                      <div className="flex items-center justify-center gap-2">
                        <span className="w-5 font-mono text-xs text-slate-500">{row}</span>

                        <div className="flex items-center gap-1.5">
                          {rowSeats.map((seat) => {
                            const isSelected = selectedIds.includes(seat.id);
                            const isOccupied = seat.status === 'occupied';
                            const isHighlightedSweet = showSweetSpot && seat.isSweetSpot && !isOccupied;

                            return (
                              <div key={seat.id} className="flex items-center">
                                {seat.number === 8 && <div className="w-5" aria-hidden="true" />}
                                <button
                                  type="button"
                                  disabled={isOccupied}
                                  onClick={() => toggleSeat(seat)}
                                  onMouseEnter={() => setHoveredSeat(seat)}
                                  onMouseLeave={() => setHoveredSeat(null)}
                                  aria-label={`Seat ${seat.id}, ${tier.name}, ₹${seat.price}`}
                                  className={`flex h-7 w-7 items-center justify-center rounded-t-lg rounded-b-sm border font-mono text-[10px] transition-all duration-150 ${
                                    isOccupied
                                      ? 'cursor-not-allowed border-white/5 bg-white/[0.04] text-slate-700'
                                      : isSelected
                                      ? 'scale-105 border-[#F5B942] bg-[#F5B942] font-bold text-[#080A0F] shadow-[0_0_14px_rgba(245,185,66,0.45)]'
                                      : isHighlightedSweet
                                      ? 'border-[#34D399]/60 bg-[#34D399]/12 text-[#34D399] hover:bg-[#34D399]/25'
                                      : 'border-white/15 bg-[#161B28] text-slate-300 hover:border-white/45 hover:text-white'
                                  }`}
                                >
                                  {isOccupied ? '×' : seat.number}
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <span className="w-5 text-right font-mono text-xs text-slate-500">{row}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Status & Live Sightline Readout */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs">
              <div className="flex flex-wrap items-center gap-4 text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-white/20 bg-[#161B28]" />
                  Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#F5B942]" />
                  Selected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-[#34D399]/60 bg-[#34D399]/15" />
                  Sweet Spot
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-white/5" />
                  Taken
                </span>
              </div>

              <div className="min-h-5 font-mono text-[11px] text-slate-300">
                {hoveredSeat ? (
                  <span>
                    Seat <strong className="text-[#F5B942]">{hoveredSeat.id}</strong> · ₹
                    {hoveredSeat.price} ·{' '}
                    <span className="text-[#34D399]">{hoveredSeat.sightlineScore}% Sightline</span>
                  </span>
                ) : (
                  <span className="text-slate-500">Hover any seat for sightline &amp; tier details</span>
                )}
              </div>
            </div>

            {/* Orphan Seat Gentle Guardrail */}
            {orphanSeat && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#F5B942]/35 bg-[#F5B942]/10 px-3.5 py-2.5 text-xs text-[#FDE68A]">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F5B942]" />
                <span>
                  Heads up: Your selection leaves single seat{' '}
                  <strong className="font-mono">{orphanSeat}</strong> isolated. Shifting one seat
                  keeps companion pairs open.
                </span>
              </div>
            )}
          </div>

          {/* Pre-Order Craft Concessions */}
          <div className="rounded-3xl border border-white/10 bg-[#10141E] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coffee className="h-4 w-4 text-[#F5B942]" />
                <h2 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                  Pre-Order Craft Concessions
                </h2>
              </div>
              <span className="text-xs text-slate-400">Skip the intermission queue</span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {CONCESSIONS.map((item) => {
                const qty = concessionQty[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                      qty > 0
                        ? 'border-[#F5B942]/50 bg-[#F5B942]/8'
                        : 'border-white/8 bg-[#161B28]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#F4F1EA]">
                          {item.name}
                        </span>
                        <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] text-[#34D399]">
                          {item.tag}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                        {item.description}
                      </p>
                      <p className="mt-1.5 font-mono text-xs font-semibold text-[#F5B942]">
                        ₹{item.price}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-[#0D1018] p-1">
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => updateConcession(item.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center font-mono text-xs font-semibold text-white">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add ${item.name}`}
                        onClick={() => updateConcession(item.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#F5B942] hover:bg-white/10"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Floating Checkout & Group Split Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5 rounded-3xl border border-white/12 bg-[#10141E] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#F5B942]">
                  Pass Summary
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                  Your Seats &amp; Total
                </h2>
              </div>
              <span className="rounded-full bg-white/8 px-3 py-1 font-mono text-xs text-slate-200">
                {selectedSeats.length} {selectedSeats.length === 1 ? 'Seat' : 'Seats'}
              </span>
            </div>

            {/* Selected Seat Chips */}
            {selectedSeats.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 p-4 text-center text-xs text-slate-400">
                Tap seats on the map or use Auto-Pick above.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map((seat) => (
                  <span
                    key={seat.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5B942]/40 bg-[#F5B942]/12 px-2.5 py-1 font-mono text-xs text-[#F5B942]"
                  >
                    {seat.id}
                    <button
                      type="button"
                      aria-label={`Deselect ${seat.id}`}
                      onClick={() => toggleSeat(seat)}
                      className="text-[#F5B942]/70 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Breakdown */}
            <div className="space-y-2 border-y border-white/8 py-4 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Tickets ({selectedSeats.length})</span>
                <span className="font-mono">₹{seatsSubtotal}</span>
              </div>
              {concessionsSubtotal > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Craft Concessions</span>
                  <span className="font-mono">₹{concessionsSubtotal}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Platform &amp; Acoustic Fee</span>
                <span className="font-mono">₹{convenienceFee}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#F4F1EA]">
                <span>Total Payable</span>
                <span className="font-mono text-[#F5B942]">₹{grandTotal}</span>
              </div>
            </div>

            {/* Group Split Calculator */}
            {grandTotal > 0 && (
              <div className="rounded-2xl border border-white/8 bg-[#161B28] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <Users className="h-3.5 w-3.5 text-[#34D399]" />
                    Split with friends
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSplitCount(n)}
                        className={`h-6 w-6 rounded font-mono text-[11px] transition ${
                          splitCount === n
                            ? 'bg-[#34D399] font-bold text-[#080A0F]'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-2 font-mono text-xs text-[#34D399]">
                  ₹{Math.ceil(grandTotal / splitCount)} per person ({splitCount}{' '}
                  {splitCount === 1 ? 'guest' : 'guests'})
                </p>
              </div>
            )}

            {/* Guest Details */}
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Pass Holder Name</label>
                <input
                  type="text"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#161B28] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#F5B942] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">
                  Digital Stub Email
                </label>
                <input
                  type="email"
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#161B28] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#F5B942] focus:outline-none"
                />
              </div>
            </div>

            {formError && <p className="text-xs text-[#FB7185]">{formError}</p>}

            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F5B942] py-3.5 text-sm font-semibold text-[#080A0F] shadow-[0_8px_28px_rgba(245,185,66,0.28)] transition hover:brightness-110"
            >
              <CheckCircle2 className="h-4 w-4" />
              Issue Digital Pass · ₹{grandTotal}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <Sparkles className="h-3 w-3 text-[#F5B942]" />
              Instant QR stub + downloadable .ics invite
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
