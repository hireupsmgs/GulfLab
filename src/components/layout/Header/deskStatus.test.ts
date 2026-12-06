import { describe, expect, it } from 'vitest';
import { isDeskOpen, type DeskHours } from './deskStatus';

const desk: DeskHours = {
  open: 'Open',
  closed: 'Closed',
  timeZone: 'Asia/Qatar', // UTC+3, no daylight saving
  hours: [
    { day: 'sun', open: '07:00', close: '17:00' },
    { day: 'thu', open: '07:00', close: '17:00' },
  ],
};

describe('isDeskOpen', () => {
  it('is open during the hours, in the desk time zone', () => {
    // Sunday 7 Dec 2025, 09:30 in Doha = 06:30 UTC
    expect(isDeskOpen(desk, new Date('2025-12-07T06:30:00Z'))).toBe(true);
  });

  it('opens on the minute and closes on the minute', () => {
    expect(isDeskOpen(desk, new Date('2025-12-07T04:00:00Z'))).toBe(true); // 07:00 Doha
    expect(isDeskOpen(desk, new Date('2025-12-07T03:59:00Z'))).toBe(false); // 06:59 Doha
    expect(isDeskOpen(desk, new Date('2025-12-07T14:00:00Z'))).toBe(false); // 17:00 Doha
  });

  it('uses the Doha date, not the UTC date', () => {
    // Saturday 22:30 UTC is already Sunday 01:30 in Doha: before opening, so closed.
    expect(isDeskOpen(desk, new Date('2025-12-06T22:30:00Z'))).toBe(false);
    // Thursday 15:00 UTC is already 18:00 in Doha: after closing.
    expect(isDeskOpen(desk, new Date('2025-12-11T15:00:00Z'))).toBe(false);
  });

  it('is closed on days without hours', () => {
    expect(isDeskOpen(desk, new Date('2025-12-12T08:00:00Z'))).toBe(false); // Friday
  });
});
