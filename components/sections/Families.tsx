"use client";

import gsap from "gsap";
import { invitation } from "@/lib/invitation";
import { useScene } from "../useScene";

type Person = (typeof invitation)["groom"] | (typeof invitation)["bride"];

function Arch({ person, side }: { person: Person; side: "groom" | "bride" }) {
  return (
    <article className={`arch arch-${side}`}>
      <img src="/art/rose.webp" alt="" aria-hidden="true" width={360} height={360} className="arch-rose" loading="lazy" />
      <h3>{person.full}</h3>
      {person.house && <p className="arch-house">{person.house}</p>}
      <p className="arch-relation">{person.relation}</p>
      <p className="arch-parents">
        {person.parents[0]}
        <br />
        &amp; {person.parents[1]}
      </p>
    </article>
  );
}

export function Families() {
  const ref = useScene<HTMLElement>((q, el) => {
    for (const [selector, from] of [
      [".arch-groom", -46],
      [".arch-bride", 46],
    ] as const) {
      const [arch] = q(selector);
      gsap.fromTo(
        arch,
        { xPercent: from, rotation: from / 12, opacity: 0.2 },
        { xPercent: 0, rotation: 0, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: arch, start: "top 94%", end: "top 48%", scrub: 0.5 } },
      );
    }
    // a ribbon thread ties the two houses into a heart
    gsap.fromTo(
      q(".thread path"),
      { strokeDashoffset: 1 },
      { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: el.querySelector(".thread"), start: "top 86%", end: "bottom 50%", scrub: 0.3 } },
    );
  });

  return (
    <section ref={ref} className="section families" aria-labelledby="families-title">
      <p className="lead">
        With the blessings of Almighty God, together with our families, we joyfully invite you to the
      </p>
      <h2 id="families-title" className="script-title">
        Sacrament of Holy Matrimony
      </h2>
      <Arch person={invitation.groom} side="groom" />
      <div className="join">
        <span>with</span>
        <svg className="thread" viewBox="0 0 200 130" aria-hidden="true" fill="none" strokeLinecap="round">
          <path pathLength={1} d="M100 30C100 8 70 -2 55 14c-22 26 8 62 45 84" />
          <path pathLength={1} d="M100 30c0-22 30-32 45-16 22 26-8 62-45 84v32" />
        </svg>
      </div>
      <Arch person={invitation.bride} side="bride" />
    </section>
  );
}
