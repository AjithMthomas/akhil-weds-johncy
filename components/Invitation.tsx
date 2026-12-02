"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Navigation, Pause, Play } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { invitation } from "@/lib/invitation";
import { Envelope } from "./Envelope";
import { Hero } from "./Hero";
import { Blessing } from "./sections/Blessing";
import { Families } from "./sections/Families";
import { Verse } from "./sections/Verse";
import { When } from "./sections/When";
import { Where } from "./sections/Where";

type Phase = "sealed" | "opening" | "open";

export function Invitation() {
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<Phase>("sealed");
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const open = phase === "open";

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setHydrated(true);
      // ?open=1, a section link, a Skip tapped before the script arrived, or an
      // envelope that already stepped aside: never bring the envelope back
      const envelope = document.querySelector(".env-root");
      const gone = envelope !== null && getComputedStyle(envelope).visibility === "hidden";
      if (document.documentElement.dataset.open !== undefined || window.location.hash || gone) setPhase("open");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.classList.toggle("locked", !open);
    return () => root.classList.remove("locked");
  }, [hydrated, open]);

  // smooth wheel scrolling; touch keeps the phone's own momentum
  useEffect(() => {
    if (!open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    // the page may already be part way down when the script arrives
    const first = requestAnimationFrame(onScroll);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const opened = useCallback(() => {
    setPhase("open");
    requestAnimationFrame(() => document.getElementById("hero-title")?.focus({ preventScroll: true }));
  }, []);

  // after "open again", put keyboard and screen-reader users on the seal
  useEffect(() => {
    if (round > 0) document.querySelector<HTMLButtonElement>(".seal")?.focus({ preventScroll: true });
  }, [round]);

  const replay = () => {
    delete document.documentElement.dataset.open;
    history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
    setRound((n) => n + 1);
    setPhase("sealed");
  };

  return (
    <MotionConfig reducedMotion="user">
      {!open && (
        <Envelope key={round} ready={hydrated} onOpening={() => (window.scrollTo(0, 0), setPhase("opening"))} onOpened={opened} />
      )}
      <main id="invitation" inert={hydrated && !open}>
        {/* butterflies burst as the card arrives, so they mount with the reveal */}
        <Hero open={open} paused={paused} />
        <Verse />
        <Families />
        <When />
        <Where />
        <Blessing paused={paused} onReplay={replay} />
      </main>

      {open && (
        <div className="dock">
          <button type="button" className="dock-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Let the butterflies fly" : "Rest the butterflies"}>
            {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
          </button>
          <AnimatePresence>
            {scrolled && (
              <motion.a className="dock-go" href={invitation.venue.mapLink} target="_blank" rel="noopener noreferrer" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}>
                <Navigation size={17} aria-hidden="true" /> Directions
              </motion.a>
            )}
          </AnimatePresence>
        </div>
      )}
    </MotionConfig>
  );
}
