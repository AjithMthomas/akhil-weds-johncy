"use client";

import gsap from "gsap";
import { CalendarPlus, Download } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { googleCalendarUrl } from "@/lib/calendar";
import { countdownTo, dateParts, monthGrid, type Countdown } from "@/lib/countdown";
import { invitation } from "@/lib/invitation";
import { useScene } from "../useScene";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DATE = dateParts(invitation.start);
const GRID = monthGrid(DATE.year, DATE.month);
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
  Date.UTC(DATE.year, DATE.month - 1, 1),
);

function useCountdown(): Countdown | null {
  const [value, setValue] = useState<Countdown | null>(null);
  useEffect(() => {
    const tick = () => setValue(countdownTo(invitation.start, Date.now()));
    const first = requestAnimationFrame(tick);
    const timer = setInterval(tick, 1000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(timer);
    };
  }, []);
  return value;
}

function Unit({ value, unit }: { value: number; unit: string }) {
  return (
    <div className="unit">
      <span className="unit-value">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} initial={{ y: "-70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "70%", opacity: 0 }} transition={{ duration: 0.35 }}>
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="unit-label">{value === 1 ? unit : `${unit}s`}</span>
    </div>
  );
}

export function When() {
  const countdown = useCountdown();
  const ref = useScene<HTMLElement>((q, el) => {
    const leaf = el.querySelector(".leaf");
    gsap.fromTo(
      leaf,
      { rotationX: 34, y: 60, transformPerspective: 900, transformOrigin: "top center" },
      { rotationX: 0, y: 0, ease: "none", scrollTrigger: { trigger: leaf, start: "top 98%", end: "top 55%", scrub: 0.4 } },
    );
    gsap.fromTo(
      q(".heart path"),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: leaf, start: "top 60%", end: "top 22%", scrub: 0.3 } },
    );
  });

  return (
    <section ref={ref} className="section when" aria-labelledby="when-title">
      <h2 id="when-title" className="script-title">
        Save the Date
      </h2>
      <p className="when-line">
        {invitation.dateLong}
        <br />
        at {invitation.time}
      </p>

      <div className="leaf">
        <table aria-label={`${MONTH}, the wedding is on ${invitation.dateLong}`}>
          <caption>{MONTH}</caption>
          <thead>
            <tr>
              {DAYS.map((d) => (
                <th key={d} scope="col">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: GRID.length / 7 }, (_, w) => (
              <tr key={w}>
                {GRID.slice(w * 7, w * 7 + 7).map((day, i) => (
                  <td key={i} className={day === DATE.day ? "the-day" : undefined} aria-current={day === DATE.day ? "date" : undefined}>
                    {day === DATE.day && (
                      <svg className="heart" viewBox="0 0 60 56" aria-hidden="true" fill="none">
                        <path pathLength={1} d="M30 52C14 42 3 31 4 19 5 7 21 1 30 14 39 1 56 6 56 20c0 13-13 23-27 33" />
                      </svg>
                    )}
                    {day || ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="countdown" role="timer" aria-live="off">
        {countdown?.state === "before" && (
          <>
            <Unit value={countdown.days} unit="day" />
            <Unit value={countdown.hours} unit="hour" />
            <Unit value={countdown.minutes} unit="minute" />
            <Unit value={countdown.seconds} unit="second" />
          </>
        )}
        {countdown?.state === "today" && <p>Today is the day. Come and rejoice with us.</p>}
        {countdown?.state === "after" && <p>Married on {invitation.dateLong}. Thank you for your prayers.</p>}
      </div>

      <div className="actions">
        <a className="button button-light" href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer">
          <CalendarPlus size={19} aria-hidden="true" /> Add to Google Calendar
        </a>
        <a className="button button-line" href="/wedding.ics">
          <Download size={19} aria-hidden="true" /> iPhone or other calendar
        </a>
      </div>
    </section>
  );
}
