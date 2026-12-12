import { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DiscoveryView } from './components/DiscoveryView';
import { EventDetailView } from './components/EventDetailView';
import { HeroStage } from './components/HeroStage';
import { MyPassesDrawer } from './components/MyPassesDrawer';
import { Navbar, type ActiveTab } from './components/Navbar';
import { PreviewModal } from './components/PreviewModal';
import { SearchCommandModal } from './components/SearchCommandModal';
import { SeatSelectorView } from './components/SeatSelectorView';
import { TicketPassModal } from './components/TicketPassModal';
import { TimelineView } from './components/TimelineView';
import { DATE_OPTIONS, MARQUEE_EVENTS } from './data/events';
import type {
  BookedTicketPass,
  CityName,
  MarqueeEvent,
  ShowtimeSlot,
  VenueSchedule,
} from './types';
import { loadSavedPasses, loadWishlist, savePass, toggleWishlistId } from './utils/storage';

type BookingContext = {
  event: MarqueeEvent;
  venue: VenueSchedule;
  showtime: ShowtimeSlot;
};

export function App() {
  const [city, setCity] = useState<CityName>('Mumbai');
  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0].label);

  const [selectedEvent, setSelectedEvent] = useState<MarqueeEvent | null>(null);
  const [bookingContext, setBookingContext] = useState<BookingContext | null>(null);
  const [previewEvent, setPreviewEvent] = useState<MarqueeEvent | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [passesOpen, setPassesOpen] = useState(false);
  const [activePassModal, setActivePassModal] = useState<BookedTicketPass | null>(null);

  const [savedPasses, setSavedPasses] = useState<BookedTicketPass[]>(() => loadSavedPasses());
  const [wishlist, setWishlist] = useState<string[]>(() => loadWishlist());

  const featuredEvents = useMemo(
    () => MARQUEE_EVENTS.filter((e) => e.featured),
    []
  );

  // Keyboard shortcuts: Cmd/Ctrl+K or '/' opens search, Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setPreviewEvent(null);
        setPassesOpen(false);
        setActivePassModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenEvent = (event: MarqueeEvent) => {
    setBookingContext(null);
    setSelectedEvent(event);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickBook = (
    event: MarqueeEvent,
    venue: VenueSchedule,
    showtime: ShowtimeSlot
  ) => {
    setSelectedEvent(event);
    setBookingContext({ event, venue, showtime });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setBookingContext(null);
    setSelectedEvent(null);
  };

  const handleToggleWishlist = (eventId: string) => {
    setWishlist(toggleWishlistId(eventId));
  };

  const handleConfirmBooking = (pass: BookedTicketPass) => {
    const updated = savePass(pass);
    setSavedPasses(updated);
    setBookingContext(null);
    setSelectedEvent(null);
    setActivePassModal(pass);
  };

  const alreadyBookedSeatsForShow = useMemo(() => {
    if (!bookingContext) return [];
    return savedPasses
      .filter(
        (p) =>
          p.eventId === bookingContext.event.id &&
          p.venueName === bookingContext.venue.venueName &&
          p.showtime === bookingContext.showtime.displayTime &&
          p.dateLabel === selectedDate
      )
      .flatMap((p) => p.seats.map((s) => s.id));
  }, [bookingContext, savedPasses, selectedDate]);

  return (
    <div className="flex min-h-screen flex-col bg-[#080A0F] text-[#F4F1EA]">
      <Navbar
        city={city}
        onCityChange={(nextCity) => {
          setCity(nextCity);
          setBookingContext(null);
        }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPasses={() => setPassesOpen(true)}
        passCount={savedPasses.length}
        onGoHome={handleGoHome}
      />

      <main className="flex-1">
        {bookingContext ? (
          <SeatSelectorView
            event={bookingContext.event}
            city={city}
            venue={bookingContext.venue}
            showtime={bookingContext.showtime}
            dateLabel={selectedDate}
            alreadyBookedSeats={alreadyBookedSeatsForShow}
            onBack={() => setBookingContext(null)}
            onConfirmBooking={handleConfirmBooking}
          />
        ) : selectedEvent ? (
          <EventDetailView
            event={selectedEvent}
            city={city}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            isSaved={wishlist.includes(selectedEvent.id)}
            onToggleSave={() => handleToggleWishlist(selectedEvent.id)}
            onBack={() => setSelectedEvent(null)}
            onOpenPreview={() => setPreviewEvent(selectedEvent)}
            onSelectShowtime={(venue, showtime) =>
              handleQuickBook(selectedEvent, venue, showtime)
            }
          />
        ) : (
          <>
            <HeroStage
              featuredEvents={featuredEvents}
              activeIndex={spotlightIndex}
              onSelectIndex={setSpotlightIndex}
              city={city}
              onOpenEvent={handleOpenEvent}
              onOpenPreview={(ev) => setPreviewEvent(ev)}
              onQuickBook={handleQuickBook}
            />

            {activeTab === 'discover' ? (
              <DiscoveryView
                events={MARQUEE_EVENTS}
                city={city}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                onOpenEvent={handleOpenEvent}
                onOpenPreview={(ev) => setPreviewEvent(ev)}
                onQuickBook={handleQuickBook}
              />
            ) : (
              <TimelineView
                events={MARQUEE_EVENTS}
                city={city}
                onQuickBook={handleQuickBook}
                onOpenEvent={handleOpenEvent}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-white/8 bg-[#06080C] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#F5B942]" />
            <span className="font-serif text-base font-semibold tracking-wider text-slate-300">
              MARQUEE
            </span>
            <span>· Curated Stage &amp; Screen Pass</span>
          </div>
          <p className="font-mono text-[11px]">
            Press <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-slate-300">⌘K</kbd>{' '}
            to search · Built with React, Vite &amp; Tailwind
          </p>
        </div>
      </footer>

      <SearchCommandModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        events={MARQUEE_EVENTS}
        city={city}
        onSelectEvent={handleOpenEvent}
      />

      <PreviewModal
        event={previewEvent}
        onClose={() => setPreviewEvent(null)}
        onBookNow={handleOpenEvent}
      />

      <MyPassesDrawer
        isOpen={passesOpen}
        passes={savedPasses}
        onClose={() => setPassesOpen(false)}
        onInspectPass={(pass) => setActivePassModal(pass)}
      />

      <TicketPassModal
        pass={activePassModal}
        onClose={() => setActivePassModal(null)}
      />
    </div>
  );
}

export default App;
