import { useEffect, useState } from 'react';
import { Pause, Play, Sparkles, Volume2, X } from 'lucide-react';
import type { MarqueeEvent } from '../types';

interface PreviewModalProps {
  event: MarqueeEvent | null;
  onClose: () => void;
  onBookNow: (event: MarqueeEvent) => void;
}

export function PreviewModal({ event, onClose, onBookNow }: PreviewModalProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setActiveChapter(0);
    setProgress(0);
    setIsPlaying(true);
  }, [event?.id]);

  useEffect(() => {
    if (!event || !isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveChapter((c) => (c + 1) % event.previewChapters.length);
          return 0;
        }
        return prev + 2.5;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [event, isPlaying]);

  if (!event) return null;

  const chapter = event.previewChapters[activeChapter] ?? event.previewChapters[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#10141E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Stage Reel Viewport */}
        <div className="relative h-72 overflow-hidden sm:h-88">
          <img
            src={event.poster}
            alt={event.title}
            className={`h-full w-full object-cover transition-transform duration-[4000ms] ${
              isPlaying ? 'scale-110' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10141E] via-[#10141E]/45 to-black/40" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md hover:bg-black/85"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs text-[#F5B942] backdrop-blur-md">
            <Volume2 className="h-3.5 w-3.5" />
            <span>{event.formatTag}</span>
          </div>

          <div className="absolute right-6 bottom-5 left-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#F5B942]">
                Storyboard Reel · {chapter.time}
              </p>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-white">
                {chapter.label}
              </h3>
              <p className="mt-1 text-sm text-slate-200">{chapter.caption}</p>
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5B942] text-[#080A0F] shadow-lg transition hover:scale-105"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            </button>
          </div>
        </div>

        {/* Scrubber & Chapter Selectors */}
        <div className="space-y-4 p-6">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${progress}%`, backgroundColor: event.accentHex }}
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {event.previewChapters.map((ch, idx) => (
              <button
                key={ch.label}
                type="button"
                onClick={() => {
                  setActiveChapter(idx);
                  setProgress(0);
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  idx === activeChapter
                    ? 'border-[#F5B942]/60 bg-[#F5B942]/10'
                    : 'border-white/8 bg-[#161B28] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>Scene 0{idx + 1}</span>
                  <span>{ch.time}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#F4F1EA]">{ch.label}</p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Sparkles className="h-4 w-4 text-[#F5B942]" />
              <span>{event.curatorNote}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookNow(event);
              }}
              className="rounded-xl bg-[#F5B942] px-4 py-2 text-xs font-semibold text-[#080A0F] transition hover:brightness-110"
            >
              Choose Venue &amp; Seats
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
