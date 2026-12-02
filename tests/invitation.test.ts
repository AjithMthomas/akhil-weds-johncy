import { describe, expect, it } from "vitest";
import { googleCalendarUrl, icsFile } from "@/lib/calendar";
import { countdownTo, dateParts, monthGrid } from "@/lib/countdown";
import { invitation, siteUrl } from "@/lib/invitation";
import { TIED, buildRibbon, sampleStrip, type RibbonState } from "@/lib/ribbon";

describe("date", () => {
  it("is a Monday in India", () => {
    const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: "Asia/Kolkata" }).format(
      new Date(invitation.start),
    );
    expect(day).toBe("Monday");
    expect(invitation.dateLong.startsWith(day)).toBe(true);
  });
  it("places 28 December 2026 in the Monday column", () => {
    expect(dateParts(invitation.start)).toEqual({ year: 2026, month: 12, day: 28 });
    const grid = monthGrid(2026, 12);
    expect(grid.indexOf(28) % 7).toBe(1);
    expect(grid.length % 7).toBe(0);
  });
});

describe("countdown", () => {
  const at = (iso: string) => countdownTo(invitation.start, new Date(iso).getTime());
  it("counts down", () => {
    expect(at("2026-12-27T10:59:59+05:30")).toEqual({ state: "before", days: 1, hours: 0, minutes: 0, seconds: 1 });
  });
  it("says today from the ceremony until midnight IST", () => {
    expect(at("2026-12-28T11:00:00+05:30").state).toBe("today");
    expect(at("2026-12-28T23:59:00+05:30").state).toBe("today");
  });
  it("never goes negative afterwards", () => {
    expect(at("2026-12-29T00:00:00+05:30").state).toBe("after");
  });
});

describe("calendar", () => {
  it("writes the event at 05:30 UTC with CRLF lines of at most 75 characters", () => {
    const ics = icsFile();
    expect(ics).toContain("DTSTART:20261228T053000Z\r\n");
    expect(ics).toContain("LOCATION:Good Shepherd Church\\, Kuttyamvayal");
    for (const line of ics.split("\r\n")) expect(line.length).toBeLessThanOrEqual(75);
  });
  it("links Google Calendar with the same start", () => {
    expect(new URL(googleCalendarUrl()).searchParams.get("dates")).toBe("20261228T053000Z/20261228T083000Z");
  });
});

describe("site url", () => {
  it("prefers an explicit address, then Vercel's, then the couple's name", () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "https://x.test/" })).toBe("https://x.test");
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "a.vercel.app" })).toBe("https://a.vercel.app");
    expect(siteUrl({})).toBe("https://akhil-weds-johncy-virid.vercel.app");
  });
});

describe("ribbon", () => {
  const strip = (state: RibbonState, id: string) => buildRibbon(state).find((s) => s.id === id)!;
  const reach = (state: RibbonState, id: string) =>
    Math.max(...strip(state, id).points.map(([x, y]) => Math.hypot(x, y)));
  it("slips the loop through the knot as its tail is pulled", () => {
    const pulled = { ...TIED, pullRight: 1 };
    expect(reach(pulled, "loopR")).toBeLessThan(reach(TIED, "loopR") / 4);
    expect(reach(pulled, "tailR")).toBeGreaterThan(reach(TIED, "tailR"));
    expect(reach(pulled, "loopL")).toBeCloseTo(reach(TIED, "loopL"), 1);
  });
  it("drops the knot and carries the bands and tails off the envelope", () => {
    const gone = buildRibbon({ pullRight: 1, pullLeft: 1, loose: 1, fall: 1 });
    expect(gone.some((s) => s.id === "knot")).toBe(false);
    for (const s of gone.filter((s) => !s.id.startsWith("loop"))) expect(s.points[3][1]).toBeGreaterThan(1.8);
  });
  it("samples the ends exactly", () => {
    const tail = strip(TIED, "tailR");
    expect(sampleStrip(tail, 0).x).toBeCloseTo(tail.points[0][0], 6);
    expect(sampleStrip(tail, 1).y).toBeCloseTo(tail.points[6][1], 6);
  });
});
