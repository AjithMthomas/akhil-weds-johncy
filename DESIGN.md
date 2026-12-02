---
name: Akhil & Johncy Wedding Invitation
description: An ivory letter in dusty-blue toile, untied by the guest and read as one long scroll.
colors:
  ivory: "#f4efe6"
  paper: "#fbf8f2"
  linen: "#e9e2d5"
  ink: "#2b3650"
  ink-soft: "#4b5871"
  blue: "#6d86a8"
  blue-deep: "#3f5373"
  mist: "#d9e2ee"
  rule: "#b9c6da"
typography:
  display:
    fontFamily: "Pinyon Script, cursive"
    fontSize: "clamp(2.6rem, 12.4vw, 3.9rem)"
    fontWeight: 400
    lineHeight: 1.25
  headline:
    fontFamily: "Pinyon Script, cursive"
    fontSize: "clamp(2.7rem, 13vw, 3.7rem)"
    fontWeight: 400
    lineHeight: 1.1
  scripture:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "clamp(1.7rem, 7.6vw, 2.15rem)"
    fontWeight: 400
    lineHeight: 1.35
  title:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.2
  lead:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "1.3125rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
  action:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "1.125rem"
    fontWeight: 400
  label:
    fontFamily: "EB Garamond, Times New Roman, serif"
    fontSize: "0.9375rem"
    fontWeight: 500
  malayalam:
    fontFamily: "Noto Serif Malayalam, Nirmala UI, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.9
rounded:
  card: "4px"
  leaf: "8px"
  arch-foot: "10px"
  map-foot: "12px"
  map-live: "16px"
  pill: "999px"
spacing:
  stack: "12px"
  section-inline: "28px"
  flourish: "34px"
  section-block: "84px"
components:
  button-solid:
    backgroundColor: "{colors.blue-deep}"
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "52px"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "52px"
  button-line:
    textColor: "{colors.paper}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "52px"
  button-ink:
    backgroundColor: "rgba(251, 248, 242, 0.8)"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "52px"
  envelope-open:
    backgroundColor: "{colors.blue-deep}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 30px"
    height: "48px"
  dock-directions:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "48px"
  dock-pause:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "48px"
  calendar-leaf:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.leaf}"
    padding: "20px 12px 18px"
  family-arch:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "74px 22px 34px"
    width: "330px"
  map-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "5px 14px"
---

# Design System: Akhil & Johncy Wedding Invitation

## Overview

**Creative North Star: "The Untied Letter"**

The page is a physical wedding letter that the guest unties with their own tap. A full-screen envelope of ivory laid paper, printed with dusty-blue toile and closed with a satin ribbon, a pewter medallion and a silk tassel, opens into a single continuous scroll. Everything after it reads as the inside of the same letter: paper grain, white roses with small blue blossoms, pale-blue butterflies, and one ink.

The register is ceremonial and unhurried. Content is centred in a single phone-width column, set large for older readers, with one idea per stretch of scroll. A formal script carries names and the titles of sections; an old-style serif carries every fact. Motion behaves like physical things: ribbon under gravity, paper on a hinge, flowers drifting as the page moves, butterflies passing behind and in front of the sprays.

The confirmed rejection is the stacked-card "save the date" landing page.

**Key Characteristics:**
- Warm ivory papers against a narrow family of slate and dusty blues
- Pinyon Script for names and titles, EB Garamond for everything that must be read
- Arched tops and full pills; square corners are rare and only slightly softened
- Printed grain and hand-built florals as material, not decoration applied afterwards
- Large touch targets and plain-worded actions

## Colors

Two families only: warm papers and cool slate blues. The CSS custom properties in the global stylesheet are the source of these values.

### Primary
- **Chapel Slate** (blue-deep): the action and emphasis colour. Solid buttons, the envelope's open button, section titles on ivory, the ampersand, crosses, citations, ceremony times, and the full ground of the date section.
- **Toile Blue** (blue): line work. Flourish, ribbon thread, calendar heart, timeline stem. It draws; it does not set text.

### Secondary
- **Morning Mist** (mist): the blue wash that the families and closing sections fade into, and the ground behind the map while it loads.
- **Hairline Blue** (rule): borders and dividers on paper, including the double frame of the family arches and the calendar header rule.

### Neutral
- **Laid Ivory** (ivory): the base ground of the letter and most sections.
- **Card Paper** (paper): raised pieces laid on the ivory (arches, calendar leaf, map frame, pills) and the text colour on slate.
- **Linen** (linen): the page behind the column.
- **Slate Ink** (ink): all primary text, the floating Directions pill, and the map's activate chip.
- **Faded Ink** (ink-soft): secondary lines such as the envelope's lead-in, "Son of" and "Daughter of", and weekday heads.

The illustrated materials (envelope paper gradients, satin ribbon, pewter, tassel silk, florals) carry their own shading built from these two families. Those shades belong to the artwork and are not interface tokens.

### Named Rules
**The One Ink Rule.** Text is slate ink or chapel slate on paper, and card paper on slate. No black, and no accent hue outside the blue family.

**The Slate Chapter Rule.** The date section inverts the system: chapel slate ground (a soft radial from a lighter slate at the top), paper text, and a paper calendar leaf laid on it.

## Typography

**Display Font:** Pinyon Script (with cursive)
**Body Font:** EB Garamond (with Times New Roman, serif)
**Malayalam Font:** Noto Serif Malayalam (with Nirmala UI, serif)

**Character:** A copperplate hand over a book serif. The script is the signature on the letter; the serif is the letter.

### Hierarchy
- **Display** (400, fluid, 1.25): the couple's names on the opening painting. The envelope sizes its own names against its container so they fit any phone.
- **Headline** (400, fluid, 1.1): section titles in script. Family names on the arches and the closing signature use the same hand at close sizes.
- **Scripture** (400, fluid, 1.35): the opening verse in serif. The closing blessing is set smaller (1.6rem, 1.4) and italic.
- **Title** (400, 1.75rem, 1.2): event names in the order of the day.
- **Lead** (400, 1.3125rem): invitation sentence, date line, closing request. Measure is held near 21em.
- **Body** (400, 1.1875rem, 1.55): all running text. Weight 500 marks the date and house names; 700 marks only the wedding day in the calendar.
- **Action** (400, 1.125rem): button text. Compact floating and secondary pills drop to 1rem to 1.0625rem.
- **Label** (500, 0.9375rem): weekday heads and countdown unit names. This is the smallest routine size.
- **Malayalam** (400, 1.25rem, 1.9): the verse; the closing greeting is 1.125rem and the Malayalam citation 0.95rem.

Italic serif is the voice for the invocation, scripture, relationship lines and times of day. Numerals in the calendar and countdown are lining and tabular. Headings balance their lines; paragraphs avoid orphans.

### Named Rules
**The Signature Rule.** Script is for names and section titles (and the single joining word "with"). Facts, instructions, dates and buttons are always serif.

**The Grandparent Rule.** Routine text does not go below 0.9375rem, and the body stays at 1.1875rem.

**The Own Script Rule.** Malayalam is set in its own serif with open leading, tagged with its language, and never italicised.

## Layout

A single centred column, 480px at most. Wider screens show the letter laid on a blurred, softly desaturated print of the couple painting; at 480px and below the backdrop is removed and the column is the screen.

Sections are centred stacks padded 84px above and below and 28px at the sides. Inner objects are narrower than the column: family arches 330px, calendar leaf 350px, action stacks 330px. Actions stack vertically with 12px between them. A flourish with 34px of air above and below separates two passages inside one section. The opening painting is one small viewport tall (never under 560px) and the closing blessing at least one viewport.

Floral sprays are absolutely placed, bleed off the corners, and are clipped by their section. Words sit above the front flowers or clear of them.

Responsive behaviour is by exception: sprays on the envelope grow from 700px wide; narrow (340px and below) or short (600px and below) screens tighten the opening words; a phone held sideways puts the envelope on the left and its controls on the right. Fixed controls respect safe-area insets.

## Elevation & Depth

Depth is that of paper objects on a table. Shadows are soft, tinted slate or warm brown, offset downward with a negative spread so they gather under the lower edge. Grain (a fractal-noise print, plus fine chain lines on the envelope) gives flat grounds a surface. Sections separate by tonal wash, not by boxes.

### Shadow Vocabulary
- **Laid sheet** (`box-shadow: 0 24px 34px -24px rgba(43, 54, 80, 0.55)`): family arches and map frame.
- **Column** (`box-shadow: 0 20px 60px -20px rgba(43, 54, 80, 0.45)`): the letter over the desktop backdrop.
- **Leaf on slate** (`box-shadow: 0 30px 40px -24px rgba(12, 18, 32, 0.75)`): the calendar leaf.
- **Floating control** (`box-shadow: 0 10px 20px -10px rgba(20, 28, 46, 0.6)`): the two dock pills.
- **Envelope** (`box-shadow: 0 30px 45px -22px rgba(63, 58, 70, 0.5), 0 8px 16px -8px rgba(63, 58, 70, 0.3)`): the envelope body.
- **Butterfly** (`filter: drop-shadow(0 7px 5px rgba(43, 54, 80, 0.22))`): lifts butterflies off the page.

### Named Rules
**The Paper On Paper Rule.** A shadow means one sheet or object is physically above another. Text blocks and washes cast none.

## Shapes

The recurring silhouette is the chapel arch: a fully rounded head on a gently softened foot. It frames each family (10px foot), the map (12px foot) and each countdown unit (8px foot), echoing the stone arch in the painting. Anything pressable is a full pill. Sheets are barely rounded: 4px for the card in the envelope, 8px for the calendar leaf. The map relaxes to 16px corners once the guest takes control of it.

Borders are single hairlines. Family arches double them (a 1px border with a second 1px line inset 9px), the map wears a 6px paper mat inside a hairline, and the envelope flap has a scalloped edge with an inner blue line. Drawn ornament (cross, flourish, church, heart, thread) is thin line or solid ink in vector.

## Components

### Buttons
Soft, generous and plainly worded.
- **Shape:** full pill, 52px minimum height, 0 22px padding, icon 18px to 19px before the text with a 10px gap.
- **Solid:** chapel slate with paper text; the main action on ivory.
- **Light:** paper with ink; the main action on slate.
- **Line:** transparent with a 60% paper border; the second action on slate.
- **Ink:** 80% paper with a chapel slate border and ink text; the second action on ivory and mist.
- **Hover / Active / Focus:** rises 2px on hover and presses 1px on activation (0.25s, ease-out). Focus is a 2px outline in the current text colour, offset 4px.
- **Envelope open:** a 48px slate pill with a deeper shadow, flanked below by two translucent paper link pills (44px).

### Floating Dock
Two controls pinned above the bottom edge once the letter is open: a round 48px paper button to rest the butterflies, and an ink Directions pill that rises from below after the guest passes the opening screen. Both carry a hairline border.

### Cards / Containers
- **Family arch:** paper with grain, double hairline frame, laid-sheet shadow, a rose medallion breaking the top of the head. Script name, house name at 500, italic relationship, parents.
- **Calendar leaf:** an 8px paper sheet holding a month table, with a single rule under the weekdays and a drawn blue heart around the day.
- **Countdown unit:** a small outlined arch on slate (35% paper hairline), 2rem tabular figure above its label; figures roll vertically on change.

### Order Of The Day
Centred entries (title, italic slate time, place) spaced 62px apart and joined by a 2px blue stem that grows with the scroll.

### Map
An arched, matted embed with a paper name pill above the pin. It is inert until the guest taps the ink "move the map" chip, so it never steals a scroll.

### Navigation
There is no navigation bar. The letter scrolls; a "Scroll to read" paper pill sits at the foot of the opening screen and the dock carries the one persistent destination.

### Envelope (signature)
Laid-paper body, side and lower folds, a scalloped flap lined in toile, a canvas-drawn satin ribbon printed with small blossoms, and the medallion (cross with the couple's initials) over a swaying tassel. A paper ring pulses from the medallion to invite the tap. Opening order: the bow's tails draw the loops through, the knot loosens, ribbon and medallion fall, the flap lifts on its top hinge, the card rises and grows to fill the screen. It can be skipped at every moment.

### Butterflies and Sprays (signature)
Two-wing butterflies wander in two layers, behind and in front of the flowers, flapping quickly and pausing off screen or on request. Sprays drift, swing in or part as their section scrolls. Under reduced motion all of it rests visible and still, and the opening becomes a short fade.

## Do's and Don'ts

### Do:
- **Do** keep names and section titles in script and every fact in serif, per The Signature Rule.
- **Do** lay new objects on the letter as paper: paper fill, hairline in rule blue, and the laid-sheet shadow.
- **Do** use the arch for framed content and the pill for anything pressable.
- **Do** keep touch targets at 44px or more, and primary actions at 52px.
- **Do** put a soft paper veil or glow behind text that sits over painted art.
- **Do** make scroll and ambient motion removable: content must rest complete under reduced motion.

### Don't:
- **Don't** break the page into a stack of "save the date" cards; it is one letter.
- **Don't** set body text, dates or controls in script.
- **Don't** use toile blue for text; it is for drawn lines.
- **Don't** introduce hues outside the ivory and slate-blue families in interface elements.
- **Don't** make the opening a gate: no step may trap the guest or hide the way to the church.
