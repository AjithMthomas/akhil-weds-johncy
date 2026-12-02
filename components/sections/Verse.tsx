"use client";

import gsap from "gsap";
import { Flourish, Spray } from "../ornaments";
import { useScene } from "../useScene";

const VERSE = "So they are no longer two, but one flesh. Therefore what God has joined together, let no one separate.";

export function Verse() {
  const ref = useScene<HTMLElement>((q, el) => {
    gsap.fromTo(
      q(".word"),
      { opacity: 0.16, y: 6 },
      { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 72%", end: "center 52%", scrub: 0.4 } },
    );
    gsap.fromTo(
      q(".verse-spray"),
      { rotation: -9, yPercent: -8 },
      { rotation: 7, yPercent: 14, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });

  return (
    <section ref={ref} id="verse" className="section verse">
      <Spray src="b" className="verse-spray" />
      <blockquote>
        <p>
          {VERSE.split(" ").map((word, i) => (
            <span key={i} className="word">
              {word}{" "}
            </span>
          ))}
        </p>
        <cite>Matthew 19:6</cite>
      </blockquote>
      <Flourish className="flourish" />
      <blockquote className="verse-ml" lang="ml">
        <p>ദൈവം യോജിപ്പിച്ചത് മനുഷ്യൻ വേർപെടുത്താതിരിക്കട്ടെ.</p>
        <cite>മത്തായി 19:6</cite>
      </blockquote>
    </section>
  );
}
