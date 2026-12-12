import { CalendarPlus, MapPin, Ticket, X } from 'lucide-react';
import type { BookedTicketPass } from '../types';
import { downloadPassCalendar } from '../utils/calendar';

interface MyPassesDrawerProps {
  isOpen: boolean;
  passes: BookedTicketPass[];
  onClose: () => void;
  onInspectPass: (pass: BookedTicketPass) => void;
}

export function MyPassesDrawer({ isOpen, passes, onClose, onInspectPass }: MyPassesDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#0D1018] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-[#F5B942]" />
            <h2 className="font-serif text-2xl font-semibold text-[#F4F1EA]">My Digital Passes</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {passes.length === 0 ? (
            <div className="mt-16 rounded-2xl border border-dashed border-white/15 p-8 text-center">
              <Ticket className="mx-auto h-8 w-8 text-slate-600" />
              <p className="mt-3 font-serif text-xl text-[#F4F1EA]">No passes booked yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Reserve seats for any film, concert, comedy night, or play and your QR pass will live here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {passes.map((pass) => (
                <div
                  key={pass.bookingId}
                  className="rounded-2xl border border-white/10 bg-[#141926] p-4 transition hover:border-[#F5B942]/45"
                >
                  <div className="flex gap-3">
                    <img
                      src={pass.poster}
                      alt={pass.eventTitle}
                      className="h-20 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#F5B942]">
                          {pass.bookingId}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          ₹{pass.totalAmount}
                        </span>
                      </div>
                      <h3 className="truncate font-serif text-lg font-semibold text-[#F4F1EA]">
                        {pass.eventTitle}
                      </h3>
                      <p className="flex items-center gap-1 truncate text-[11px] text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {pass.venueName} · {pass.city}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#34D399]">
                        {pass.dateLabel} · {pass.showtime} · Seats:{' '}
                        {pass.seats.map((s) => s.id).join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2 border-t border-white/8 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectPass(pass);
                      }}
                      className="flex-1 rounded-xl bg-[#F5B942] py-2 text-xs font-semibold text-[#080A0F]"
                    >
                      Open QR Stub
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadPassCalendar(pass)}
                      className="flex items-center gap-1 rounded-xl border border-white/12 bg-[#1A2030] px-3 py-2 text-xs text-slate-200 hover:border-white/30"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#F5B942]" />
                      .ics
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
