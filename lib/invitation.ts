/** Every fact on the invitation lives here. Edit this file to change the card. */
export const invitation = {
  groom: {
    first: "Akhil",
    full: "Akhil George",
    house: "Vadakkekkara House",
    relation: "Son of",
    parents: ["Mr. George V. K.", "Mrs. Jessy George"],
  },
  bride: {
    first: "Johncy",
    full: "Johncy Johnson",
    house: "Thannittamakkil House",
    relation: "Daughter of",
    parents: ["Mr. Johnson", "Mrs. Anice Johnson"],
  },
  /** 11:00 AM India Standard Time. */
  start: "2026-12-28T11:00:00+05:30",
  /** Only used by calendar apps, which need an end time. Not shown on the card. */
  calendarHours: 3,
  dateLong: "Monday, 28 December 2026",
  time: "11:00 AM",
  venue: {
    name: "Good Shepherd Church",
    place: "Kuttyamvayal",
    lat: 11.6718912,
    lng: 75.9395905,
    mapLink: "https://maps.app.goo.gl/jJYAv2WQkkTtjXXo7",
  },
  reception: {
    name: "Parish Hall",
    when: "Following the ceremony",
  },
  /** Replace public/art/couple.webp with your own painting (see docs/couple-art-prompt.md). */
  coupleArt: "/art/couple.webp",
  coupleArtAlt:
    "A bride in a long lace veil and a groom in a blue-grey suit, seen from behind under a flowered stone arch, looking across a lake to a church",
} as const;

export const mapEmbedUrl = `https://www.google.com/maps?q=${invitation.venue.lat},${invitation.venue.lng}&z=16&output=embed`;

export const venueAddress = `${invitation.venue.name}, ${invitation.venue.place}`;

export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "https://akhil-weds-johncy-virid.vercel.app";
}
