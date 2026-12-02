"use client";

import gsap from "gsap";
import { ChevronDown } from "lucide-react";
import { invitation } from "@/lib/invitation";
import { Butterflies, type Flight } from "./Butterflies";
import { LatinCross, Spray } from "./ornaments";
import { useScene } from "./useScene";

const BEHIND: Flight[] = [
  { x: 24, y: 52, rx: 20, ry: 5, size: 34, speed: 0.34, phase: 1.2 },
  { x: 72, y: 70, rx: 22, ry: 9, size: 40, speed: 0.29, phase: 4.4 },
  { x: 30, y: 84, rx: 24, ry: 6, size: 30, speed: 0.41, phase: 2.2 },
];

const FRONT: Flight[] = [
  { x: 80, y: 53, rx: 12, ry: 5, size: 46, speed: 0.31, phase: 0.2 },
  { x: 14, y: 62, rx: 11, ry: 10, size: 38, speed: 0.36, phase: 5.1 },
  { x: 62, y: 88, rx: 26, ry: 5, size: 52, speed: 0.24, phase: 3.4 },
];

const BURST = { x: 46, y: 50 };

export function Hero({ open, paused }: { open: boolean; paused: boolean }) {
  const ref = useScene<HTMLElement>((q, el) => {
    const scroll = { trigger: el, start: "top top", end: "bottom top", scrub: true };
    gsap.to(q(".hero-art"), { yPercent: 14, scale: 1.08, ease: "none", scrollTrigger: scroll });
    gsap.to(q(".hero-words"), { yPercent: -22, opacity: 0, ease: "none", scrollTrigger: { ...scroll, end: "55% top" } });
    gsap.to(q(".hero-spray-l"), { xPercent: -16, yPercent: 10, ease: "none", scrollTrigger: scroll });
    gsap.to(q(".hero-spray-r"), { xPercent: 16, yPercent: 10, ease: "none", scrollTrigger: scroll });
  });

  return (
    <header ref={ref} className="hero">
      <img className="hero-art" src={invitation.coupleArt} alt={invitation.coupleArtAlt} width={1200} height={2200} fetchPriority="high" />
      <div className="hero-veil" />
      {open && <Butterflies flights={BEHIND} paused={paused} from={BURST} />}
      <Spray src="b" className="hero-spray hero-spray-l" />
      <Spray src="a" className="hero-spray hero-spray-r" />
      {open && <Butterflies flights={FRONT} paused={paused} from={BURST} className="front" />}

      <div className="hero-words">
        <LatinCross className="hero-cross" />
        <p className="invocation">
          In the name of the Father, and of the Son,
          <br />
          and of the Holy Spirit
        </p>
        <h1 id="hero-title" tabIndex={-1}>
          <span>{invitation.groom.first}</span> <em>&amp;</em> <span>{invitation.bride.first}</span>
        </h1>
        <p className="hero-date">{invitation.dateLong}</p>
      </div>

      <a className="hero-cue" href="#verse">
        <span>Scroll to read</span>
        <ChevronDown size={22} aria-hidden="true" />
      </a>
    </header>
  );
}
