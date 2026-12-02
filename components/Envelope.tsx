"use client";

import gsap from "gsap";
import { MapPin } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { invitation } from "@/lib/invitation";
import { TIED, type RibbonState } from "@/lib/ribbon";
import { Butterflies, type Flight } from "./Butterflies";
import { FlapFront, FlapLining, Pocket, Seal } from "./EnvelopeArt";
import { LatinCross, Spray } from "./ornaments";
import { RibbonCanvas } from "./RibbonCanvas";

/** knot height as a fraction of the envelope height: just above the flap's tip */
const KNOT_Y = 0.585;

const IDLE: Flight[] = [
  { x: 90, y: 43, rx: 5, ry: 5, size: 46, speed: 0.45, phase: 0.4 },
  { x: 15, y: 74, rx: 9, ry: 5, size: 34, speed: 0.38, phase: 3.1 },
];

export function Envelope({ ready, onOpening, onOpened }: { ready: boolean; onOpening: () => void; onOpened: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const ribbon = useRef<RibbonState>({ ...TIED });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [opening, setOpening] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    const frame = requestAnimationFrame(sync);
    query.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      query.removeEventListener("change", sync);
      timeline.current?.kill();
    };
  }, []);

  const open = () => {
    if (opening || !root.current) return;
    setOpening(true);
    onOpening();
    const q = gsap.utils.selector(root.current);
    if (reduced) {
      timeline.current = gsap.timeline({ onComplete: onOpened }).to(root.current, { opacity: 0, duration: 0.5 });
      return;
    }
    const card = q(".card")[0] as HTMLElement;
    const env = q(".env")[0] as HTMLElement;
    const rise = -env.offsetHeight * 0.3;
    const settle = env.offsetHeight * 0.24;
    // measured from layout so the card can grow to fill whatever screen this is
    const box = env.getBoundingClientRect();
    const cardW = card.offsetWidth;
    const cardH = card.offsetHeight;
    const cx = box.left + card.offsetLeft + cardW / 2;
    const cy = box.top + card.offsetTop + cardH / 2 + rise + settle;
    const grow = Math.max(window.innerWidth / cardW, window.innerHeight / cardH) * 1.02;

    timeline.current = gsap
      .timeline({ onComplete: onOpened })
      .to(q(".env-copy"), { opacity: 0, y: -10, duration: 0.4 }, 0)
      .to(q(".seal"), { scale: 0.92, duration: 0.14, yoyo: true, repeat: 1 }, 0)
      // right tail is drawn down, its loop slips through, then the left
      .to(ribbon.current, { pullRight: 1, duration: 0.95, ease: "power2.inOut" }, 0.2)
      .to(q(".seal"), { rotation: 7, duration: 0.5, ease: "sine.inOut" }, 0.35)
      .to(ribbon.current, { pullLeft: 1, duration: 0.95, ease: "power2.inOut" }, 0.8)
      .to(q(".seal"), { rotation: -9, duration: 0.55, ease: "sine.inOut" }, 0.9)
      .to(ribbon.current, { loose: 1, duration: 0.55, ease: "power1.inOut" }, 1.6)
      .to(q(".seal"), { y: () => window.innerHeight * 0.85, x: 34, rotation: 48, duration: 1.05, ease: "power2.in" }, 1.8)
      .to(ribbon.current, { fall: 1, duration: 1.15, ease: "power1.in" }, 1.95)
      // the flap lifts on its top hinge
      .to(q(".flap"), { rotationX: 180, duration: 1.05, ease: "power2.inOut" }, 2.55)
      .set(q(".flap"), { zIndex: 0 }, 3.08)
      .to(q(".flap-shadow"), { opacity: 0, duration: 0.5 }, 2.6)
      .to(env, { y: settle, duration: 0.95, ease: "power2.inOut" }, 3.0)
      .to(card, { y: rise, duration: 0.95, ease: "power3.out" }, 3.2)
      .set(card, { zIndex: 8 }, 4.1)
      .to(card, { x: window.innerWidth / 2 - cx, y: rise + window.innerHeight / 2 - cy, scale: grow, borderRadius: 0, duration: 0.95, ease: "power3.inOut" }, 4.12)
      // the card's own lettering leaves as the full card's lettering shows through
      .to(q(".card-words"), { opacity: 0, duration: 0.45 }, 4.3)
      .to(root.current, { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 4.6);
  };

  const skip = (event: MouseEvent) => {
    event.preventDefault();
    timeline.current?.kill();
    onOpening();
    onOpened();
  };

  return (
    <div ref={root} className={`env-root ${opening ? "is-opening" : ""}`} data-ready={ready || undefined} role="dialog" aria-modal="true" aria-label="Wedding invitation envelope">
      <Spray src="a" className="env-spray env-spray-tl" />
      <Butterflies flights={IDLE} className="env-butterflies" />
      <Spray src="b" className="env-spray env-spray-bl" />
      <Spray src="a" className="env-spray env-spray-br" />

      <div className="env" onClick={open}>
        <div className="env-back" />
        <div className="card" aria-hidden="true">
          <img src={invitation.coupleArt} alt="" draggable={false} />
          <div className="card-words">
            <LatinCross className="card-cross" />
            <span>
              {invitation.groom.first} &amp; {invitation.bride.first}
            </span>
          </div>
        </div>
        <Pocket />
        <div className="flap">
          <div className="flap-shadow" />
          <FlapFront>
            <p className="env-title">
              <span>You are invited to the wedding of</span>
              <strong>{invitation.groom.first}</strong>
              <em>&amp;</em>
              <strong>{invitation.bride.first}</strong>
            </p>
          </FlapFront>
          <FlapLining />
        </div>
        <div className="env-grain" />
        <RibbonCanvas state={ribbon} knotY={KNOT_Y} still={reduced} />
        <button type="button" className="seal" onClick={(e) => (e.stopPropagation(), open())} aria-label="Untie the ribbon and open the invitation">
          <Seal />
        </button>
      </div>

      {opening && (
        <button type="button" className="env-skip" onClick={skip}>
          Skip
        </button>
      )}

      <div className="env-copy env-foot">
        <p className="env-aside">
          You are invited to the wedding of
          <strong>
            {invitation.groom.first} &amp; {invitation.bride.first}
          </strong>
        </p>
        <button type="button" className="env-open" onClick={open}>
          Tap the seal to open
        </button>
        <div className="env-links">
          <a href="#invitation" onClick={skip}>
            Skip the animation
          </a>
          <a href={invitation.venue.mapLink} target="_blank" rel="noopener noreferrer">
            <MapPin size={15} aria-hidden="true" /> Church map
          </a>
        </div>
      </div>
    </div>
  );
}
