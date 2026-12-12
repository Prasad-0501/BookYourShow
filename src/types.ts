export type EventCategory = 'cinema' | 'music' | 'comedy' | 'theatre';

export type CityName = 'Mumbai' | 'Bengaluru' | 'Delhi NCR' | 'Hyderabad';

export type SeatTierId = 'royal' | 'prime' | 'classic';

export interface SeatTier {
  id: SeatTierId;
  name: string;
  subtitle: string;
  price: number;
  rows: string[];
  accentColor: string;
}

export interface ShowtimeSlot {
  id: string;
  time: string; // 24h e.g. "19:15"
  displayTime: string; // e.g. "7:15 PM"
  format: string;
  language: string;
  occupancy: number; // 0..100
  basePrice: number;
  screenName: string;
  isLateNight?: boolean;
}

export interface VenueSchedule {
  venueId: string;
  venueName: string;
  neighborhood: string;
  city: CityName;
  distanceKm: number;
  acousticScore: number;
  amenities: string[];
  showtimes: ShowtimeSlot[];
}

export interface EventPreviewChapter {
  time: string;
  label: string;
  caption: string;
}

export interface MarqueeEvent {
  id: string;
  title: string;
  subtitle: string;
  category: EventCategory;
  formatTag: string;
  duration: string;
  ageRating: string;
  releaseOrDateLabel: string;
  curatorScore: number;
  audienceLove: string;
  poster: string;
  accentHex: string;
  accentGlow: string;
  vibeTags: string[];
  directorOrHeadliner: string;
  castOrLineup: string[];
  synopsis: string;
  curatorNote: string;
  featured?: boolean;
  previewChapters: EventPreviewChapter[];
  venuesByCity: Record<CityName, VenueSchedule[]>;
}

export interface ConcessionItem {
  id: string;
  name: string;
  description: string;
  price: number;
  tag: string;
  category: 'snack' | 'drink' | 'combo';
}

export interface SeatInfo {
  id: string; // e.g. "E7"
  row: string;
  number: number;
  tier: SeatTierId;
  price: number;
  status: 'available' | 'occupied' | 'selected';
  isSweetSpot: boolean;
  sightlineScore: number;
}

export interface BookedTicketPass {
  bookingId: string;
  createdAt: string;
  eventId: string;
  eventTitle: string;
  category: EventCategory;
  poster: string;
  accentHex: string;
  city: CityName;
  dateLabel: string;
  venueName: string;
  neighborhood: string;
  screenName: string;
  showtime: string;
  format: string;
  seats: { id: string; tierName: string; price: number }[];
  concessions: { id: string; name: string; qty: number; price: number }[];
  convenienceFee: number;
  totalAmount: number;
  attendeeName: string;
  attendeeEmail: string;
}
