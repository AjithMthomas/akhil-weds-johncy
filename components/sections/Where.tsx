"use client";

import gsap from "gsap";
import { Check, Copy, Hand, Navigation } from "lucide-react";
import { useState } from "react";
import { invitation, mapEmbedUrl, venueAddress } from "@/lib/invitation";
import { useScene } from "../useScene";

function ChurchDrawing() {
  return (
    <svg className="church" viewBox="0 0 240 190" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[
        "M10 178h220",
        "M88 178V86l32-30 32 30v92",
        "M107 56V36l13-14 13 14v20M120 22V6M113 11h14",
        "M108 178v-30c0-16 24-16 24 0v30M120 136v42",
        "M120 74a13 13 0 1 0 .1 0M120 74v26M107 87h26",
        "M88 108 38 128v50M152 108l50 20v50",
        "M52 178v-24c0-10 14-10 14 0v24M72 178v-28c0-10 12-10 12 0v28M156 178v-28c0-10 12-10 12 0v28M174 178v-24c0-10 14-10 14 0v24",
        "M30 132l58-26M210 132l-58-26M82 90l38-36 38 36",
        "M24 178v-8c-12-6-9-34 0-54 9 20 12 48 0 54M216 178v-8c-12-6-9-34 0-54 9 20 12 48 0 54",
      ].map((d) => (
        <path key={d} pathLength={1} d={d} />
      ))}
    </svg>
  );
}

export function Where() {
  const [live, setLive] = useState(false);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);

  const ref = useScene<HTMLElement>((q, el) => {
    gsap.fromTo(
      q(".church path"),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, stagger: 0.25, ease: "none", scrollTrigger: { trigger: el, start: "top 75%", end: "top 8%", scrub: 0.4 } },
    );
    gsap.fromTo(
      q(".order-line"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.querySelector(".order"), start: "top 80%", end: "bottom 62%", scrub: 0.3 } },
    );
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${venueAddress}\n${invitation.venue.mapLink}`);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };

  return (
    <section ref={ref} id="venue" className="section where" aria-labelledby="where-title">
      <ChurchDrawing />
      <h2 id="where-title" className="script-title">
        The Celebration
      </h2>

      <ol className="order">
        <li>
          <h3>Holy Matrimony</h3>
          <p className="order-when">{invitation.time}</p>
          <p>
            {invitation.venue.name}
            <br />
            {invitation.venue.place}
          </p>
        </li>
        <li>
          <span className="order-line" aria-hidden="true" />
          <h3>Reception</h3>
          <p className="order-when">{invitation.reception.when}</p>
          <p>
            {invitation.reception.name}
            <br />
            {invitation.venue.name}, {invitation.venue.place}
          </p>
        </li>
      </ol>

      <div className={`map ${live ? "is-live" : ""}`}>
        <iframe
          src={mapEmbedUrl}
          title={`Map showing ${venueAddress}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          tabIndex={live ? 0 : -1}
        />
        {!live && (
          <p className="map-label" aria-hidden="true">
            {invitation.venue.name}
          </p>
        )}
        {!live && (
          <button type="button" onClick={() => setLive(true)}>
            <span>
              <Hand size={17} aria-hidden="true" /> Tap to move the map
            </span>
          </button>
        )}
      </div>

      <div className="actions">
        <a className="button button-solid" href={invitation.venue.mapLink} target="_blank" rel="noopener noreferrer">
          <Navigation size={19} aria-hidden="true" /> Get directions
        </a>
        <button type="button" className="button button-ink" onClick={copy}>
          {copied === "yes" ? <Check size={19} aria-hidden="true" /> : <Copy size={19} aria-hidden="true" />}
          {copied === "yes" ? "Location copied" : "Copy location"}
        </button>
      </div>
      <p className="copy-note" role="status">
        {copied === "no" ? "Copying is blocked in this browser. Press and hold “Get directions” to copy the link." : ""}
      </p>
    </section>
  );
}
