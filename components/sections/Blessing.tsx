"use client";

import gsap from "gsap";
import { RotateCcw } from "lucide-react";
import { invitation } from "@/lib/invitation";
import { Butterflies, type Flight } from "../Butterflies";
import { Flourish, LatinCross, Spray } from "../ornaments";
import { useScene } from "../useScene";

const BEHIND: Flight[] = [
  { x: 20, y: 76, rx: 22, ry: 8, size: 34, speed: 0.33, phase: 0.8 },
  { x: 68, y: 86, rx: 22, ry: 7, size: 42, speed: 0.27, phase: 3.7 },
];
const FRONT: Flight[] = [
  { x: 78, y: 12, rx: 13, ry: 5, size: 40, speed: 0.35, phase: 2.6 },
  { x: 12, y: 70, rx: 12, ry: 10, size: 48, speed: 0.28, phase: 5.5 },
];

export function Blessing({ paused, onReplay }: { paused: boolean; onReplay: () => void }) {
  const ref = useScene<HTMLElement>((q, el) => {
    const scroll = { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.6 };
    gsap.fromTo(q(".close-spray-l"), { xPercent: -45, rotation: -112 }, { xPercent: 0, rotation: -90, ease: "none", scrollTrigger: scroll });
    gsap.fromTo(q(".close-spray-r"), { xPercent: 45, rotation: 202 }, { xPercent: 0, rotation: 180, ease: "none", scrollTrigger: scroll });
  });

  return (
    <footer ref={ref} className="section blessing">
      <Butterflies flights={BEHIND} paused={paused} />
      <Spray src="a" className="close-spray close-spray-l" />
      <Spray src="b" className="close-spray close-spray-r" />
      <Butterflies flights={FRONT} paused={paused} className="front" />

      <div className="blessing-words">
        <LatinCross className="blessing-cross" />
        <blockquote>
          <p>“Love bears all things, believes all things, hopes all things, endures all things. Love never ends.”</p>
          <cite>1 Corinthians 13:7–8</cite>
        </blockquote>
        <Flourish className="flourish" />
        <p className="blessing-ask">Your presence and your prayers are our greatest joy.</p>
        <p className="blessing-ml" lang="ml">
          ഏവരെയും സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു
        </p>
        <p className="blessing-names">
          {invitation.groom.first} &amp; {invitation.bride.first}
        </p>
        <button type="button" className="button button-ink" onClick={onReplay}>
          <RotateCcw size={18} aria-hidden="true" /> Open the envelope again
        </button>
      </div>
    </footer>
  );
}
