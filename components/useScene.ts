"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Scroll scene scoped to one element. Skipped entirely under reduced motion, so content rests visible. */
export function useScene<T extends HTMLElement>(build: (q: (selector: string) => Element[], el: T) => void) {
  const ref = useRef<T>(null);
  const builder = useRef(build);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = gsap.matchMedia(el);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      builder.current((selector) => gsap.utils.toArray<Element>(selector, el), el);
    });
    return () => media.revert();
  }, []);

  return ref;
}
