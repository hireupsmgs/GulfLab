import type { CommonContent } from '@/types/content';

export type DeskHours = CommonContent['header']['topBar']['desk'];

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** Day and "HH:MM" time at `now` in the given IANA time zone. */
function localDayAndTime(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const day = WEEKDAYS.find((name) => name === get('weekday').toLowerCase());
  return { day, time: `${get('hour')}:${get('minute')}` };
}

/** True while the desk is open: `open` is inclusive, `close` exclusive, in the desk's time zone. */
export function isDeskOpen(desk: DeskHours, now: Date): boolean {
  const { day, time } = localDayAndTime(now, desk.timeZone);
  return desk.hours.some((slot) => slot.day === day && slot.open <= time && time < slot.close);
}
