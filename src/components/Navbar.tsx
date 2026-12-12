import { CalendarClock, MapPin, Search, Sparkles, Ticket } from 'lucide-react';
import { CITIES } from '../data/events';
import type { CityName } from '../types';

export type ActiveTab = 'discover' | 'timeline';

interface NavbarProps {
  city: CityName;
  onCityChange: (city: CityName) => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onOpenPasses: () => void;
  passCount: number;
  onGoHome: () => void;
}

export function Navbar({
  city,
  onCityChange,
  activeTab,
  onTabChange,
  onOpenSearch,
  onOpenPasses,
  passCount,
  onGoHome,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#080A0F]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Monogram */}
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5B942]/35 bg-gradient-to-br from-[#F5B942]/20 via-[#151A26] to-[#0D1018] shadow-[0_0_24px_rgba(245,185,66,0.18)] transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-[#F5B942]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-semibold tracking-wider text-[#F4F1EA]">
                MARQUEE
              </span>
              <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#F5B942] sm:inline-block">
                Curated
              </span>
            </div>
            <p className="hidden text-[11px] tracking-wide text-slate-400 sm:block">
              Cinema · Live Stage · After-Hours
            </p>
          </div>
        </button>

        {/* Center Mode Switcher */}
        <nav className="hidden items-center rounded-full border border-white/10 bg-[#10141E] p-1 md:flex">
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onTabChange('discover');
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              activeTab === 'discover'
                ? 'bg-[#F5B942] text-[#080A0F] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Curated Grid
          </button>
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onTabChange('timeline');
            }}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
              activeTab === 'timeline'
                ? 'bg-[#F5B942] text-[#080A0F] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Tonight&apos;s Timeline
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#10141E] px-3 py-2 text-xs text-slate-300 transition-colors hover:border-[#F5B942]/40 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-[#F5B942]" />
            <span className="hidden lg:inline">Search shows, venues, moods...</span>
            <span className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 xl:inline">
              ⌘K
            </span>
          </button>

          {/* City Selector */}
          <div className="relative flex items-center rounded-xl border border-white/10 bg-[#10141E] px-2.5 py-1.5">
            <MapPin className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
            <select
              aria-label="Select city"
              value={city}
              onChange={(e) => onCityChange(e.target.value as CityName)}
              className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-[#F4F1EA] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#10141E] text-[#F4F1EA]">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* My Passes */}
          <button
            type="button"
            onClick={onOpenPasses}
            className="relative flex items-center gap-1.5 rounded-xl border border-[#F5B942]/30 bg-[#F5B942]/10 px-3 py-2 text-xs font-semibold text-[#F5B942] transition-all hover:bg-[#F5B942]/20"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Passes</span>
            {passCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F5B942] px-1 font-mono text-[10px] font-bold text-[#080A0F]">
                {passCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex border-t border-white/5 px-4 py-2 md:hidden">
        <div className="grid w-full grid-cols-2 gap-1 rounded-xl bg-[#10141E] p-1">
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onTabChange('discover');
            }}
            className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
              activeTab === 'discover' ? 'bg-[#F5B942] text-[#080A0F]' : 'text-slate-300'
            }`}
          >
            Curated Grid
          </button>
          <button
            type="button"
            onClick={() => {
              onGoHome();
              onTabChange('timeline');
            }}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition-all ${
              activeTab === 'timeline' ? 'bg-[#F5B942] text-[#080A0F]' : 'text-slate-300'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Timeline
          </button>
        </div>
      </div>
    </header>
  );
}
