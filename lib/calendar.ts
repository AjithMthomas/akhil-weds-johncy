import { invitation, venueAddress } from "./invitation";

const title = `Wedding of ${invitation.groom.first} & ${invitation.bride.first}`;
const details = `Holy Matrimony at ${venueAddress}. Reception at the ${invitation.reception.name}, ${invitation.reception.when.toLowerCase()}. Map: ${invitation.venue.mapLink}`;

export function toUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function range() {
  const start = new Date(invitation.start);
  const end = new Date(start.getTime() + invitation.calendarHours * 3_600_000);
  return { start: toUtcStamp(start), end: toUtcStamp(end) };
}

export function googleCalendarUrl(): string {
  const { start, end } = range();
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    details,
    location: venueAddress,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

const escapeText = (value: string) => value.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** RFC 5545 lines are at most 75 octets; content here is ASCII. */
function fold(line: string): string {
  const parts = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(` ${line.slice(i, i + 74)}`);
  return parts.join("\r\n");
}

export function icsFile(): string {
  const { start, end } = range();
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//akhil-weds-johncy//invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:wedding-20261228@akhil-weds-johncy",
    "DTSTAMP:20261201T000000Z",
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeText(title)}`,
    `LOCATION:${escapeText(venueAddress)}`,
    `DESCRIPTION:${escapeText(details)}`,
    `GEO:${invitation.venue.lat};${invitation.venue.lng}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(fold)
    .join("\r\n")
    .concat("\r\n");
}
