import type { CityName, MarqueeEvent, VenueSchedule } from '../types';

export const CITIES: CityName[] = ['Mumbai', 'Bengaluru', 'Delhi NCR', 'Hyderabad'];

export const DATE_OPTIONS = [
  { id: 'today', short: 'Today', label: 'Sun, 13 Dec', badge: 'Tonight' },
  { id: 'tomorrow', short: 'Mon', label: 'Mon, 14 Dec' },
  { id: 'tue', short: 'Tue', label: 'Tue, 15 Dec' },
  { id: 'wed', short: 'Wed', label: 'Wed, 16 Dec' },
  { id: 'thu', short: 'Thu', label: 'Thu, 17 Dec' },
];

function buildCityVenues(
  eventId: string,
  basePrice: number,
  primaryFormat: string,
  altFormat: string,
  language: string
): Record<CityName, VenueSchedule[]> {
  const configs: Record<CityName, { name: string; area: string; km: number; score: number; amenities: string[] }[]> = {
    Mumbai: [
      {
        name: 'Maison Lumière IMAX',
        area: 'Bandra West',
        km: 2.1,
        score: 98,
        amenities: ['IMAX Laser', 'Dolby Atmos', 'Craft F&B', 'Valet'],
      },
      {
        name: 'The Regal Projection House',
        area: 'Colaba',
        km: 6.4,
        score: 95,
        amenities: ['35mm Archive', 'Recliner Lounge', 'Espresso Bar'],
      },
      {
        name: 'Jio Pavilion Stage',
        area: 'BKC',
        km: 3.8,
        score: 96,
        amenities: ['Acoustic Array', 'VIP Deck', 'Metro Access'],
      },
    ],
    Bengaluru: [
      {
        name: 'Indiranagar Velvet Dome',
        area: 'Indiranagar 100ft Rd',
        km: 1.9,
        score: 97,
        amenities: ['Dolby Atmos', 'Craft F&B', 'Recliner Lounge'],
      },
      {
        name: 'Cube Acoustic Hall',
        area: 'Church Street',
        km: 4.2,
        score: 94,
        amenities: ['Spatial Audio', 'Indie Bookshop', 'Valet'],
      },
    ],
    'Delhi NCR': [
      {
        name: 'Chanakya Director’s Cut',
        area: 'Chanakyapuri',
        km: 3.0,
        score: 98,
        amenities: ['IMAX Laser', 'Private Pods', 'Artisanal Kitchen'],
      },
      {
        name: 'Saket Amphitheatre & Screens',
        area: 'Saket District',
        km: 5.5,
        score: 93,
        amenities: ['Dolby Atmos', 'Valet', 'Late Night'],
      },
    ],
    Hyderabad: [
      {
        name: 'Jubilee Marquee 70mm',
        area: 'Jubilee Hills',
        km: 2.4,
        score: 97,
        amenities: ['Laser Projection', 'Dolby Atmos', 'Craft F&B'],
      },
      {
        name: 'Banjara Courtyard Stage',
        area: 'Banjara Hills',
        km: 4.1,
        score: 94,
        amenities: ['Acoustic Array', 'Valet', 'Lounge'],
      },
    ],
  };

  const seed = eventId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const timesPool = [
    { time: '17:30', displayTime: '5:30 PM', isLateNight: false },
    { time: '19:00', displayTime: '7:00 PM', isLateNight: false },
    { time: '20:30', displayTime: '8:30 PM', isLateNight: false },
    { time: '22:15', displayTime: '10:15 PM', isLateNight: true },
    { time: '23:40', displayTime: '11:40 PM', isLateNight: true },
  ];

  const result = {} as Record<CityName, VenueSchedule[]>;

  (Object.keys(configs) as CityName[]).forEach((city, cityIdx) => {
    result[city] = configs[city].map((v, vIdx) => {
      const startOffset = (seed + cityIdx + vIdx) % 2;
      const chosenTimes = timesPool.slice(startOffset, startOffset + 4);

      return {
        venueId: `${eventId}-${city.toLowerCase().replace(/\s+/g, '-')}-${vIdx}`,
        venueName: v.name,
        neighborhood: v.area,
        city,
        distanceKm: v.km,
        acousticScore: v.score,
        amenities: v.amenities,
        showtimes: chosenTimes.map((slot, sIdx) => ({
          id: `${eventId}-${cityIdx}-${vIdx}-${sIdx}`,
          time: slot.time,
          displayTime: slot.displayTime,
          format: sIdx % 2 === 0 ? primaryFormat : altFormat,
          language,
          occupancy: Math.min(94, 34 + ((seed * (sIdx + 2) + vIdx * 17 + cityIdx * 11) % 58)),
          basePrice: basePrice + (sIdx === 2 ? 40 : 0) + (vIdx === 0 ? 30 : 0),
          screenName: vIdx === 0 ? 'Auditorium 01 · Signature' : `Studio ${vIdx + 2}`,
          isLateNight: slot.isLateNight,
        })),
      };
    });
  });

  return result;
}

export const MARQUEE_EVENTS: MarqueeEvent[] = [
  {
    id: 'solaris-horizon',
    title: 'Solaris Horizon',
    subtitle: 'An orbital chamber mystery in 70mm IMAX Laser',
    category: 'cinema',
    formatTag: 'IMAX Laser · 12-Ch Atmos',
    duration: '2h 28m',
    ageRating: 'UA 13+',
    releaseOrDateLabel: 'Premiere Week',
    curatorScore: 9.4,
    audienceLove: '96% Loved',
    poster: '/posters/astral-observatory.jpg',
    accentHex: '#F5B942',
    accentGlow: 'rgba(245, 185, 66, 0.24)',
    vibeTags: ['Cerebral Sci-Fi', 'Monumental Score', 'Midnight IMAX'],
    directorOrHeadliner: 'Dir. Devika Sen',
    castOrLineup: ['Vikramaditya Rao', 'Elena Rostova', 'Kabir Bedi', 'Score by Nils Frahm'],
    synopsis:
      'Forty light-minutes above a golden-ringed gas giant, an acoustic engineer aboard a silent observatory discovers a repeating harmonic embedded inside solar flares — forcing a choice between protocol and first contact.',
    curatorNote:
      'Best experienced from rows D–F dead-center. The sub-bass resonance during the docking sequence is unforgettable.',
    featured: true,
    previewChapters: [
      { time: '00:14', label: 'Skybridge Ascent', caption: '70mm wide-angle opening across the outer rings' },
      { time: '00:52', label: 'The Harmonic Pulse', caption: '12-channel spatial synth motif builds under zero-G' },
      { time: '01:38', label: 'Eclipse Protocol', caption: 'Full-frame IMAX aspect expansion at 1.43:1' },
    ],
    venuesByCity: buildCityVenues('solaris-horizon', 360, 'IMAX Laser', 'Dolby Atmos', 'English / Hindi'),
  },
  {
    id: 'monolith-live',
    title: 'Klang & Pulse: Monolith Tour',
    subtitle: 'Modular synth & spatial laser residency',
    category: 'music',
    formatTag: '360° Spatial Audio · Live',
    duration: '1h 55m',
    ageRating: '18+',
    releaseOrDateLabel: 'One-Night Residency',
    curatorScore: 9.6,
    audienceLove: '98% Hype',
    poster: '/posters/pulse-monolith.jpg',
    accentHex: '#A78BFA',
    accentGlow: 'rgba(167, 139, 250, 0.26)',
    vibeTags: ['Analog Synths', 'Laser Architecture', 'After-Hours'],
    directorOrHeadliner: 'Headliner: Rohan Verma & Berlin Modular',
    castOrLineup: ['Rohan Verma', 'Klara Lindqvist', 'Visuals by Studio Nocturne'],
    synopsis:
      'An intimate seated-and-balcony electronic performance built around custom brass oscillators, 40-meter architectural laser arrays, and quadraphonic surround acoustics inside brutalist halls.',
    curatorNote:
      'Acoustic sweet-spot sits in the Club Prime center terrace where all four horn arrays converge.',
    featured: true,
    previewChapters: [
      { time: '00:10', label: 'Sub-Harmonic Warmup', caption: 'Tape loops & Buchla modular drone' },
      { time: '00:44', label: 'Amber Prism Drop', caption: 'Synchronized laser grid across coffered concrete' },
      { time: '01:15', label: 'Encore in D Minor', caption: 'Live analog improvisation with string quartet' },
    ],
    venuesByCity: buildCityVenues('monolith-live', 790, 'Spatial Live', 'VIP Acoustic', 'Instrumental'),
  },
  {
    id: 'shutter-in-the-rain',
    title: 'Shutter in the Rain',
    subtitle: 'A rain-soaked neo-noir filmed on 35mm Kodak',
    category: 'cinema',
    formatTag: '35mm Print · Noir',
    duration: '1h 58m',
    ageRating: 'A 18+',
    releaseOrDateLabel: 'Festival Winner',
    curatorScore: 9.1,
    audienceLove: '93% Loved',
    poster: '/posters/rain-shutter.jpg',
    accentHex: '#34D399',
    accentGlow: 'rgba(52, 211, 153, 0.22)',
    vibeTags: ['Neo-Noir', '35mm Grain', 'Late Show'],
    directorOrHeadliner: 'Dir. Kenji Takahashi',
    castOrLineup: ['Haruki Sato', 'Meera Krishnan', 'Tadanobu Asano'],
    synopsis:
      'A nocturnal street photographer develops a roll of expired film left in a coin locker — only to find every frame predicts a crime occurring across midnight alleys over the next forty-eight hours.',
    curatorNote:
      'Projected from a freshly struck 35mm print with rich emerald highlights and deep silver blacks.',
    featured: true,
    previewChapters: [
      { time: '00:08', label: 'Locker 404', caption: 'Emerald neon reflections on wet cobblestones' },
      { time: '00:39', label: 'Darkroom Revelations', caption: 'Red safelight tension & saxophonist score' },
      { time: '01:22', label: 'Platform Nine', caption: 'Unbroken 4-minute rain tracking shot' },
    ],
    venuesByCity: buildCityVenues('shutter-in-the-rain', 310, '35mm Print', '4K Laser', 'Japanese (Sub)'),
  },
  {
    id: 'midnight-brass-club',
    title: 'After-Hours: Velvet Mic Sessions',
    subtitle: 'Unscripted late-night stand-up & jazz interplay',
    category: 'comedy',
    formatTag: 'Intimate Club · Uncut',
    duration: '1h 40m',
    ageRating: '18+',
    releaseOrDateLabel: 'Weekend Special',
    curatorScore: 8.9,
    audienceLove: '94% Laughs',
    poster: '/posters/velvet-mic.jpg',
    accentHex: '#FB7185',
    accentGlow: 'rgba(251, 113, 133, 0.24)',
    vibeTags: ['Dark Humor', 'Live Band', 'No Phones'],
    directorOrHeadliner: 'Hosted by Cyrus Dastoor & Guests',
    castOrLineup: ['Cyrus Dastoor', 'Ananya Roy', 'Zaid Merchant', 'The Trio'],
    synopsis:
      'Four sharp comics test brand-new long-form storytelling backed by an upright bass and brushed snare trio. Phones go into velvet pouches at the door for an unfiltered room energy.',
    curatorNote:
      'Front two rows get direct crowd-work; rows D–E give you relaxed laughs without being put on the spot.',
    previewChapters: [
      { time: '00:12', label: 'Cold Open Trio', caption: 'Smoky jazz warm-up before the spotlight hits' },
      { time: '00:36', label: 'Crowd Riffing', caption: 'Unscripted audience banter & rapid-fire callbacks' },
      { time: '01:05', label: 'Headline Set', caption: '40-minute uncut closing hour' },
    ],
    venuesByCity: buildCityVenues('midnight-brass-club', 490, 'Club Seating', 'Balcony Booth', 'English / Hinglish'),
  },
  {
    id: 'the-glass-staircase',
    title: 'The Glass Staircase',
    subtitle: 'Contemporary architectural drama in three acts',
    category: 'theatre',
    formatTag: 'Thrust Stage · Live',
    duration: '2h 05m',
    ageRating: 'UA 12+',
    releaseOrDateLabel: 'National Tour',
    curatorScore: 9.2,
    audienceLove: '95% Standing Ovation',
    poster: '/posters/glass-staircase.jpg',
    accentHex: '#60A5FA',
    accentGlow: 'rgba(96, 165, 250, 0.24)',
    vibeTags: ['Stagecraft', 'Chiaroscuro', 'Poetic Drama'],
    directorOrHeadliner: 'Dir. Ira Deshmukh',
    castOrLineup: ['Naseeruddin ensemble', 'Tara Mehta', 'Pranav Joshi'],
    synopsis:
      'Suspended inside an indigo void, a suspended staircase becomes the battleground of memory between an aging museum architect and the daughter dismantling his life’s masterwork.',
    curatorNote:
      'Chiaroscuro footlights cast dramatic silhouettes — center orchestra rows offer extraordinary intimacy.',
    previewChapters: [
      { time: '00:15', label: 'Act I: Blueprint', caption: 'Footlights reveal the floating timber-and-glass spine' },
      { time: '00:58', label: 'Act II: Echoes', caption: 'Live cello duet beneath the upper landing' },
      { time: '01:40', label: 'Act III: Lanterns', caption: 'Final monologue in golden chiaroscuro' },
    ],
    venuesByCity: buildCityVenues('the-glass-staircase', 540, 'Orchestra View', 'Royal Circle', 'English'),
  },
  {
    id: 'twilight-on-vinyl',
    title: 'Twilight on Vinyl',
    subtitle: 'A lush rooftop romance scored on spinning wax',
    category: 'cinema',
    formatTag: 'Dolby Atmos · Indie',
    duration: '1h 49m',
    ageRating: 'UA 13+',
    releaseOrDateLabel: 'Director’s Choice',
    curatorScore: 9.0,
    audienceLove: '92% Loved',
    poster: '/posters/twilight-vinyl.jpg',
    accentHex: '#F97316',
    accentGlow: 'rgba(249, 115, 22, 0.24)',
    vibeTags: ['Twilight Romance', 'Jazz Vinyl', 'Date Night'],
    directorOrHeadliner: 'Dir. Rhea Kapoor-Lin',
    castOrLineup: ['Aarav Sethi', 'Maya Lin', 'Vinyl curation by Analog Club'],
    synopsis:
      'Two strangers sublet the same monsoon-season terrace apartment in error and strike a pact: share the rooftop only between dusk and midnight while trading rare jazz pressings.',
    curatorNote:
      'Warm coral color grading and analog vinyl crackle make this the ideal twilight date-night screening.',
    previewChapters: [
      { time: '00:11', label: 'Side A: Dusk', caption: 'Warm tungsten bokeh over the city skyline' },
      { time: '00:48', label: 'Needle Drop', caption: 'Rare 1968 Tokyo jazz pressing plays in full' },
      { time: '01:26', label: 'Last Train', caption: 'Bittersweet rooftop silhouette finale' },
    ],
    venuesByCity: buildCityVenues('twilight-on-vinyl', 280, 'Dolby Atmos', 'Couple Lounger', 'English / Hindi'),
  },
];
