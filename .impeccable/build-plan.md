# Build plan: Akhil & Johncy wedding invitation (single route, static)

## Files
- lib/invitation.ts        all facts (single editable source), map coords, art paths
- lib/calendar.ts, lib/countdown.ts   .ics + Google Calendar link; IST countdown (unit tested)
- lib/ribbon.ts            pure geometry: ribbon pose interpolation (unit tested)
- components/Envelope.tsx  full-screen envelope: paper, flap, toile, medallion, tassel
- components/RibbonCanvas.tsx  satin ribbon drawn on canvas from Bezier centrelines with width/twist shading; GSAP timeline drives pose from tied -> pulled -> fallen
- components/Butterflies.tsx   wing-flap butterflies on wandering paths, two depth layers (behind and in front of flowers)
- components/Hero.tsx      couple painting + Sign of the Cross invocation + names + date
- components/sections/*    Verse (Mt 19:6 EN+ML), Families, When (calendar leaf + countdown + add to calendar), Where (church + parish hall reception, lazy Google map iframe, directions, copy address), Blessing (1 Cor 13, closing)
- scripts/art/*.py         generates roses, blossoms, leaves, butterfly wings, paper, toile, stand-in couple painting to public/art/*.webp
- public/art/couple.webp   user's AI painting replaces the stand-in (prompt in docs/couple-art-prompt.md)

## Opening sequence (~3.5 s, skippable)
idle (ribbon breathes, tassel sways) -> tap -> right loop pulls through -> left loop -> knot loosens, medallion+tassel drop -> band halves slide off with gravity -> flap hinges open (rotateX) -> inner card rises and grows to full screen -> hero, butterflies released, scroll unlocked (Lenis starts).

## Robustness
- prefers-reduced-motion: one-tap crossfade, still butterflies, no smooth scroll
- "Skip" control; ?open=1 query opens directly (for reopening on the day)
- scroll locked only while the envelope is closed; focus moves to hero heading after opening
- works from 320px wide, short screens (iPhone SE, in-app WhatsApp browser, 100svh)
- no JS: noscript shows the content without envelope
- images sized, WebP; iframe lazy; DPR capped at 2 for canvas; animation paused off screen / hidden tab
- OG image + title for WhatsApp link preview; robots noindex (private family event)
- static export friendly; deploy on Vercel (only when user asks)

## Copy
Sign of the Cross invocation; "With the blessings of Almighty God, together with our families"; Akhil George (Vadakkekkara), son of Mr George V. K. & Mrs Jessy George; Johncy Johnson, daughter of Mr Johnson & Mrs Anice Johnson; "invite you to the Holy Sacrament of Matrimony"; Monday 28 December 2026, 11:00 AM; Good Shepherd Church, Kuttyamvayal; Reception at the parish hall following the ceremony; "Your presence and prayers are the greatest gift."

## Checks
Vitest, ESLint, tsc, next build; screenshots at 360x640, 390x844, 430x932, 1440x900 across opening frames; finish review; code review.
