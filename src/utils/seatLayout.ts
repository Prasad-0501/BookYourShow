import type { SeatInfo, SeatTier, SeatTierId } from '../types';

export const SEATS_PER_ROW = 14;
export const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function buildSeatTiers(basePrice: number): SeatTier[] {
  return [
    {
      id: 'royal',
      name: 'Royal Lounger',
      subtitle: 'Elevated recliners · Widest legroom',
      price: basePrice + 220,
      rows: ['G', 'H'],
      accentColor: '#F5B942',
    },
    {
      id: 'prime',
      name: 'Club Prime',
      subtitle: 'Balanced sightline · Acoustic sweet spot',
      price: basePrice + 60,
      rows: ['C', 'D', 'E', 'F'],
      accentColor: '#34D399',
    },
    {
      id: 'classic',
      name: 'Classic Front',
      subtitle: 'Immersive near-stage perspective',
      price: basePrice,
      rows: ['A', 'B'],
      accentColor: '#94A3B8',
    },
  ];
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateSeatMap(
  showtimeId: string,
  basePrice: number,
  occupancyPercent: number,
  userBookedSeatIds: string[] = []
): SeatInfo[] {
  const tiers = buildSeatTiers(basePrice);
  const tierByRow = new Map<string, SeatTier>();
  tiers.forEach((tier) => {
    tier.rows.forEach((r) => tierByRow.set(r, tier));
  });

  const bookedSet = new Set(userBookedSeatIds);
  const seats: SeatInfo[] = [];

  ROW_LETTERS.forEach((row, rIdx) => {
    const tier = tierByRow.get(row)!;
    for (let num = 1; num <= SEATS_PER_ROW; num++) {
      const id = `${row}${num}`;
      const centerDist = Math.abs(num - 7.5);
      const isSweetSpot = (row === 'D' || row === 'E' || row === 'F') && num >= 5 && num <= 10;

      // Center seats fill slightly faster in realistic auditoriums
      const centerBias = centerDist < 3 ? 12 : -8;
      const threshold = Math.max(12, Math.min(92, occupancyPercent + centerBias));
      const roll = hashString(`${showtimeId}-${id}`) % 100;
      const isOccupied = bookedSet.has(id) || roll < threshold;

      const rowSweetBonus = row === 'D' || row === 'E' ? 14 : row === 'F' || row === 'G' ? 10 : row === 'C' ? 8 : 2;
      const sightlineScore = Math.max(72, Math.min(99, Math.round(85 + rowSweetBonus - centerDist * 2.1)));

      seats.push({
        id,
        row,
        number: num,
        tier: tier.id as SeatTierId,
        price: tier.price,
        status: isOccupied ? 'occupied' : 'available',
        isSweetSpot,
        sightlineScore,
      });

      void rIdx;
    }
  });

  return seats;
}

export function findBestContiguousSeats(
  seats: SeatInfo[],
  count: number,
  preferredTier?: SeatTierId
): string[] {
  if (count <= 0) return [];

  const rowsPriority = ['E', 'D', 'F', 'G', 'C', 'H', 'B', 'A'];
  let bestGroup: { ids: string[]; score: number } | null = null;

  for (const row of rowsPriority) {
    const rowSeats = seats
      .filter((s) => s.row === row)
      .sort((a, b) => a.number - b.number);

    for (let i = 0; i <= rowSeats.length - count; i++) {
      const slice = rowSeats.slice(i, i + count);
      if (slice.some((s) => s.status === 'occupied')) continue;
      if (preferredTier && slice.some((s) => s.tier !== preferredTier)) continue;

      // Avoid splitting directly across the center aisle (between 7 and 8) when count <= 3
      const crossesAisle = slice.some((s) => s.number === 7) && slice.some((s) => s.number === 8);
      const aislePenalty = crossesAisle && count <= 3 ? 25 : 0;

      const avgSightline = slice.reduce((sum, s) => sum + s.sightlineScore, 0) / count;
      const sweetBonus = slice.filter((s) => s.isSweetSpot).length * 4;
      const score = avgSightline + sweetBonus - aislePenalty;

      if (!bestGroup || score > bestGroup.score) {
        bestGroup = { ids: slice.map((s) => s.id), score };
      }
    }
  }

  return bestGroup ? bestGroup.ids : [];
}

export function detectOrphanSeat(seats: SeatInfo[], selectedIds: string[]): string | null {
  if (selectedIds.length === 0) return null;
  const selectedSet = new Set(selectedIds);

  for (const row of ROW_LETTERS) {
    const rowSeats = seats
      .filter((s) => s.row === row)
      .sort((a, b) => a.number - b.number);

    for (let i = 0; i < rowSeats.length; i++) {
      const cur = rowSeats[i];
      if (cur.status === 'occupied' || selectedSet.has(cur.id)) continue;

      // Skip aisle boundary checks so seat 7/8 aren't falsely flagged
      const left = i > 0 && cur.number !== 8 ? rowSeats[i - 1] : null;
      const right = i < rowSeats.length - 1 && cur.number !== 7 ? rowSeats[i + 1] : null;

      const leftTaken = !left || left.status === 'occupied' || selectedSet.has(left.id);
      const rightTaken = !right || right.status === 'occupied' || selectedSet.has(right.id);

      const touchesSelection =
        (left && selectedSet.has(left.id)) || (right && selectedSet.has(right.id));

      if (leftTaken && rightTaken && touchesSelection) {
        return cur.id;
      }
    }
  }

  return null;
}
