# Making the final couple painting

The card currently shows a stand-in painting drawn in code. Replace it with a richer one from an AI image tool (ChatGPT, Gemini or similar).

## Prompt (copy all of it)

> A soft, romantic digital painting in a tall portrait format (9:16). A Kerala Christian bride and groom seen from behind, standing on an ivory stone terrace. The bride wears a white wedding gown and a very long cathedral lace veil with delicate dusty-blue floral embroidery, and holds a bouquet of white roses and small blue flowers with pale blue ribbons. The groom stands to her right in a tailored dusty blue-grey suit, with short dark hair. They look across a calm lake to blue misty hills and a small white church with a bell tower and a cross. They are framed by a white stone arch with carved columns, covered in cascading ivory roses, blue blossoms and silver-green leaves. An antique brass lantern hangs on the upper left, and a stone urn of flowers stands on the lower left. Palette: ivory, cream, dusty blue, soft grey. Gentle warm afternoon light. The upper third of the sky inside the arch is calm and pale, completely empty. No text, no lettering, no watermark.

## Tips

- Attach your reference picture and ask for "the same mood and composition, but a Christian wedding".
- To make the couple look like your sister and Akhil from behind, describe hair style, outfit colours and height difference. Check the tool's privacy terms before uploading anyone's photo.
- The top third must stay plain. The cross, invocation, names and date are laid over it by the page.
- Keep the couple near the middle: narrow phones trim the left and right edges.

## Putting it in

1. Export the picture, ideally at least 1200 x 2100 pixels.
2. Save it as `public/art/couple.webp`, replacing the stand-in. If you have a PNG or JPG, either convert it to WebP, or save it as `public/art/couple.jpg` and change `coupleArt` in `lib/invitation.ts`. Keep it under about 400 KB so it opens quickly on mobile data.
3. Update `coupleArtAlt` in the same file if the scene differs.
4. Re-make the WhatsApp preview: open `scripts/art/og.html` in Chrome at 1200 x 630 and save the screenshot as `public/invite-28-dec.jpg` (change the image path in that file if you used `.jpg`).
5. Push. Vercel redeploys on its own.

Do not run `python scripts/art/couple.py` afterwards: it would overwrite your painting with the stand-in.
