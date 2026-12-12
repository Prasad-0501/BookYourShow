import type { BookedTicketPass } from '../types';

export function downloadPassCalendar(pass: BookedTicketPass): void {
  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  // Use Dec 13, 2026 baseline or current year for realistic calendar event
  const startDate = '20261213T193000';
  const endDate = '20261213T220000';

  const seatList = pass.seats.map((s) => s.id).join(', ');
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MARQUEE//Ticket Pass//EN',
    'BEGIN:VEVENT',
    `UID:${pass.bookingId}@marquee.tickets`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${startDate}`,
    `DTEND:${endDate}`,
    `SUMMARY:${pass.eventTitle} (${pass.format})`,
    `LOCATION:${pass.venueName}, ${pass.neighborhood}, ${pass.city}`,
    `DESCRIPTION:Booking ID: ${pass.bookingId}\\nSeats: ${seatList}\\nScreen: ${pass.screenName}\\nShowtime: ${pass.showtime}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${pass.bookingId}-${pass.eventId}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
