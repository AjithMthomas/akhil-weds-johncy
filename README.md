# Akhil & Johncy: wedding invitation

Mobile-first invitation for Monday, 28 December 2026, 11:00 AM, Good Shepherd Church, Kuttyamvayal.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # facts, calendar file, countdown, ribbon geometry
npm run lint
npm run typecheck
npm run build
```

## Change something

| What | Where |
|---|---|
| Names, house names, parents, date, time, venue, reception, map | `lib/invitation.ts` |
| Bible verses and wording | `components/sections/` |
| Colours, sizes, layout | `app/globals.css` |
| Couple painting | see `docs/couple-art-prompt.md` |
| WhatsApp preview picture | `public/invite-akhil-johncy.jpg` (source: `scripts/art/og.html`, photo: `scripts/art/share-photo.jpg`) |

If the date changes, update `start` and `dateLong` together in `lib/invitation.ts` (the calendar, countdown, calendar file and preview text follow), then the event ID and stamp in `lib/calendar.ts`, the tests and the preview picture.

## Publish on Vercel

1. Create a Git repository from this folder and push it.
2. On vercel.com choose **Add New > Project**, import the repository, and set **Project Name** to `akhil-weds-johncy`. The framework is detected as Next.js; leave the other settings.
3. Deploy. The live address is `https://akhil-weds-johncy-virid.vercel.app`; the preview picture follows the production address automatically.
4. With your own domain, add an environment variable `NEXT_PUBLIC_SITE_URL=https://your-domain` and redeploy.

Share only the production address shown on the project page. Preview deployment links can ask guests to sign in.

## Share on WhatsApp

- Invitation with the envelope: `https://akhil-weds-johncy-virid.vercel.app`
- Straight to the card (handy on the wedding morning): `https://akhil-weds-johncy-virid.vercel.app/?open=1`

WhatsApp remembers a link preview. If you change `invite-akhil-johncy.jpg` after sharing, send the link with `?v=2` on the end to get the new picture.

## Check on real phones before sending widely

Open the link from inside WhatsApp on one Android and one iPhone: untie the ribbon, tap **Get directions**, try both calendar buttons, and ask a family member to proofread the Malayalam lines.

The site asks search engines not to list it, but anyone who has the link can open it.
