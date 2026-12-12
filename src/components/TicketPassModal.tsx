import { useMemo, useState } from 'react';
import { CalendarPlus, Check, Copy, MapPin, Sparkles, Ticket, X } from 'lucide-react';
import type { BookedTicketPass } from '../types';
import { downloadPassCalendar } from '../utils/calendar';

interface TicketPassModalProps {
  pass: BookedTicketPass | null;
  onClose: () => void;
}

function buildQrMatrix(seedStr: string): boolean[][] {
  const size = 15;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const grid: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      // Finder patterns in 3 corners
      const inTopLeft = r < 4 && c < 4;
      const inTopRight = r < 4 && c >= size - 4;
      const inBottomLeft = r >= size - 4 && c < 4;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r < 4 ? r : r - (size - 4);
        const lc = c < 4 ? c : c - (size - 4);
        row.push(lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr === 1 && lc === 1) || (lr === 2 && lc === 2));
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        row.push(bit === 1);
      }
    }
    grid.push(row);
  }
  return grid;
}

export function TicketPassModal({ pass, onClose }: TicketPassModalProps) {
  const [copied, setCopied] = useState(false);

  const qrMatrix = useMemo(
    () => (pass ? buildQrMatrix(`${pass.bookingId}-${pass.seats.map((s) => s.id).join('')}`) : []),
    [pass]
  );

  if (!pass) return null;

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(pass.bookingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#121723] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div className="flex items-center justify-between border-b border-white/8 bg-[#0B0E16] px-5 py-3.5">
          <div className="flex items-center gap-2 font-mono text-xs text-[#34D399]">
            <Sparkles className="h-3.5 w-3.5" />
            DIGITAL PASS CONFIRMED
          </div>
          <button
            type="button"
            aria-label="Close ticket pass"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stub Top */}
        <div className="p-6">
          <div className="flex gap-4">
            <img
              src={pass.poster}
              alt={pass.eventTitle}
              className="h-28 w-20 shrink-0 rounded-xl object-cover shadow-lg"
            />
            <div className="min-w-0 flex-1">
              <span
                className="inline-block rounded px-2 py-0.5 font-mono text-[10px] uppercase"
                style={{ backgroundColor: `${pass.accentHex}22`, color: pass.accentHex }}
              >
                {pass.format}
              </span>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold leading-tight text-[#F4F1EA]">
                {pass.eventTitle}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3 w-3 shrink-0" />
                {pass.venueName}
              </p>
              <p className="text-[11px] text-slate-500">
                {pass.neighborhood}, {pass.city}
              </p>
            </div>
          </div>

          {/* Grid Details */}
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/8 bg-[#181E2E] p-3.5 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Date &amp; Time</p>
              <p className="mt-0.5 font-mono font-semibold text-[#F4F1EA]">
                {pass.dateLabel} · {pass.showtime}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Hall / Screen</p>
              <p className="mt-0.5 truncate font-semibold text-[#F4F1EA]">{pass.screenName}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Seats</p>
              <p className="mt-0.5 font-mono font-semibold text-[#F5B942]">
                {pass.seats.map((s) => s.id).join(', ')}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Guest</p>
              <p className="mt-0.5 truncate font-semibold text-[#F4F1EA]">{pass.attendeeName}</p>
            </div>
          </div>

          {pass.concessions.length > 0 && (
            <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-[11px] text-slate-300">
              <span className="font-semibold text-[#F5B942]">Concessions Pick-Up: </span>
              {pass.concessions.map((c) => `${c.qty}× ${c.name}`).join(', ')}
            </div>
          )}
        </div>

        {/* Perforation Divider with Notches */}
        <div className="relative flex items-center">
          <div className="-ml-3 h-6 w-6 rounded-full bg-[#080A0F]" />
          <div className="ticket-perforation mx-2 h-1 flex-1" />
          <div className="-mr-3 h-6 w-6 rounded-full bg-[#080A0F]" />
        </div>

        {/* Stub Bottom: QR + Actions */}
        <div className="flex items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Booking Reference
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono text-xl font-bold tracking-wider text-[#F4F1EA]">
                {pass.bookingId}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-white"
                title="Copy booking ID"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Paid ₹{pass.totalAmount} · Show at venue scanner
            </p>
          </div>

          {/* Crisp SVG QR Code */}
          <div className="rounded-xl bg-[#F4F1EA] p-2 shadow-inner">
            <svg width="72" height="72" viewBox="0 0 15 15" aria-label="Ticket QR code">
              {qrMatrix.map((row, rIdx) =>
                row.map((filled, cIdx) =>
                  filled ? (
                    <rect key={`${rIdx}-${cIdx}`} x={cIdx} y={rIdx} width="1" height="1" fill="#080A0F" />
                  ) : null
                )
              )}
            </svg>
          </div>
        </div>

        <div className="flex gap-2 border-t border-white/8 bg-[#0B0E16] px-6 py-4">
          <button
            type="button"
            onClick={() => downloadPassCalendar(pass)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#161B28] py-2.5 text-xs font-semibold text-[#F4F1EA] transition hover:border-[#F5B942]/50"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-[#F5B942]" />
            Add to Calendar (.ics)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#F5B942] px-4 py-2.5 text-xs font-semibold text-[#080A0F] transition hover:brightness-110"
          >
            <Ticket className="h-3.5 w-3.5" />
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
