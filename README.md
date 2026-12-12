# MARQUEE — Curated Cinema, Live Stage & After-Hours Ticket Booking

An original, cinema-first ticket booking frontend built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, featuring a nocturnal editorial aesthetic rather than traditional portal layouts.

## Key Features

- **Editorial Spotlight Hero**: Dynamic ambient radial glow matched to each featured event, curator notes, and instant **Quick Book Tonight** showtime pills.
- **Dual Discovery Modes**:
  - **Curated Grid**: Filter by category (`Cinema`, `Live Music`, `Stand-Up`, `Theatre`), price (`Under ₹400`), time (`After 10 PM`), wishlist, and sort by curator score, price, or fill rate.
  - **Tonight's Timeline**: Chronological curtain-time matrix (`5:30 PM` through `11:40 PM`) so users can browse what starts when they are free.
- **Interactive Storyboard Reel Preview**: Multi-chapter preview modal with animated stage viewport and scene progress scrubber.
- **Acoustic-Calibrated Seat Map**:
  - Curved projection screen / thrust stage SVG
  - 3 seating tiers (`Royal Lounger`, `Club Prime`, `Classic Front`)
  - **Smart Auto-Pick** (`1–4` contiguous best seats) & **Acoustic Sweet Spot** highlight
  - **Orphan-Seat Guardrail** warning & live sightline percentage readout
- **Craft Concessions & Group Split Calculator**: Pre-order snacks/drinks and calculate per-person split cost.
- **Perforated Digital Ticket Stub & `.ics` Export**: Deterministic QR matrix, booking reference, local pass vault (`localStorage`), and downloadable calendar invite.

## Tech Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Lucide React Icons

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
