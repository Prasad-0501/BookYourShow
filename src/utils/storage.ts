import type { BookedTicketPass } from '../types';

const PASSES_KEY = 'marquee_booked_passes_v1';
const WISHLIST_KEY = 'marquee_wishlist_v1';

export function loadSavedPasses(): BookedTicketPass[] {
  try {
    const raw = localStorage.getItem(PASSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePass(pass: BookedTicketPass): BookedTicketPass[] {
  const existing = loadSavedPasses();
  const updated = [pass, ...existing];
  try {
    localStorage.setItem(PASSES_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function loadWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleWishlistId(eventId: string): string[] {
  const current = loadWishlist();
  const next = current.includes(eventId)
    ? current.filter((id) => id !== eventId)
    : [...current, eventId];
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}
