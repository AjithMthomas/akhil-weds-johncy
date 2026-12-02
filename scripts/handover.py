"""Builds docs/handover-manual.pdf: python scripts/handover.py"""
from io import BytesIO
from pathlib import Path

from PIL import Image as PILImage
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
INK, BLUE, RULE = HexColor("#2b3650"), HexColor("#3f5373"), HexColor("#b9c6da")
H1 = ParagraphStyle("h1", fontName="Times-Roman", fontSize=24, leading=29, textColor=INK, spaceAfter=6)
H2 = ParagraphStyle("h2", fontName="Times-Bold", fontSize=14, leading=18, textColor=BLUE, spaceBefore=12, spaceAfter=5)
P = ParagraphStyle("p", fontName="Times-Roman", fontSize=11.5, leading=15.5, textColor=INK, spaceAfter=5)
LI = ParagraphStyle("li", parent=P, leftIndent=15, bulletIndent=2, spaceAfter=3)
CELL = ParagraphStyle("cell", parent=P, fontSize=10.5, leading=13.5, spaceAfter=0)


def table(rows, widths):
    t = Table([[Paragraph(c, CELL) for c in r] for r in rows], colWidths=[w * mm for w in widths])
    t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LINEBELOW", (0, 0), (-1, -1), 0.5, RULE),
                           ("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 4),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    return t


def shot(name, width):
    path = ROOT / ".impeccable" / "review" / f"{name}.png"
    if not path.exists():
        return Paragraph("", P)
    im = PILImage.open(path).convert("RGB")
    im.thumbnail((520, 1130))
    buf = BytesIO()
    im.save(buf, "JPEG", quality=84)
    buf.seek(0)
    return Image(buf, width=width * mm, height=width * mm * im.height / im.width)


def steps(items):
    return [Paragraph(text, LI, bulletText=f"{i}.") for i, text in enumerate(items, 1)]


story = [
    Paragraph("Akhil &amp; Johncy: your wedding invitation", H1),
    Paragraph("A guide for publishing, sharing and changing the invitation. Wedding: Sunday, 27 December 2026, "
              "11:00 AM, Good Shepherd Church, Kuttyamvayal.", P),
    Spacer(1, 4 * mm),
    Table([[shot("mobile", 52), shot("mobile-hero", 52), shot("mobile-date", 52)]], colWidths=[57 * mm] * 3),
    Paragraph("What a guest sees", H2),
    table([
        ["First screen", "The sealed envelope. Tapping the seal unties the ribbon and opens the card. “Skip” and “Church map” are always offered."],
        ["The card", "The couple under the arch, the Sign of the Cross, both names and the date."],
        ["Scrolling down", "Matthew 19:6 in English and Malayalam, both families, calendar and countdown, ceremony and reception, map, closing blessing."],
        ["Buttons", "Get directions, Copy location, Add to Google Calendar, calendar file for iPhone and others, open the envelope again."],
    ], [32, 134]),
    Paragraph("Good to know", H2),
    *[Paragraph(t, LI, bulletText="•") for t in [
        "The reception is shown as the Parish Hall, following the ceremony. No separate time was given.",
        "Calendar apps need an end time, so the saved event runs 11:00 AM to 2:00 PM. This is not shown on the card.",
        "Parish names and an RSVP phone number are not on the card yet.",
        "The site asks search engines not to list it, but anyone who has the link can open it.",
    ]],
    PageBreak(),
    Paragraph("1. Publish on Vercel", H2),
    *steps([
        "Push this folder to a new Git repository (GitHub, GitLab or Bitbucket).",
        "On vercel.com choose <b>Add New &gt; Project</b> and import the repository.",
        "Set <b>Project Name</b> to <b>akhil-weds-johncy</b>. Leave the framework (Next.js) and other settings as they are.",
        "Press <b>Deploy</b>. If the name is free the address is <b>akhil-weds-johncy.vercel.app</b>. If Vercel gives a different one, use that.",
    ]),
    Paragraph("2. Share on WhatsApp", H2),
    table([
        ["Invitation with the envelope", "https://akhil-weds-johncy.vercel.app"],
        ["Straight to the card (wedding morning)", "https://akhil-weds-johncy.vercel.app/?open=1"],
    ], [62, 104]),
    Paragraph("Share only the main address shown on the Vercel project page; preview links can ask guests to sign in. "
              "WhatsApp remembers a link preview, so if you change the preview picture after sharing, add <b>?v=2</b> to the link.", P),
    Paragraph("3. Check before sending to everyone", H2),
    *steps([
        "Send the link to yourself and open it inside WhatsApp on one Android phone and one iPhone.",
        "Confirm the preview picture and title appear in the chat.",
        "Untie the ribbon, scroll to the end, and try <b>Get directions</b> and both calendar buttons.",
        "Check that the map pin and the directions link lead to the right church.",
        "Ask family to proofread every name, house name and the Malayalam lines against your church Bible.",
    ]),
    Paragraph("4. Add the final couple painting", H2),
    Paragraph("The current painting is a stand-in drawn in code. Use the ready-made prompt in <b>docs/couple-art-prompt.md</b> "
              "in an AI image tool, keeping the upper third of the picture plain. Save the result as <b>public/art/couple.webp</b>, "
              "re-make the preview picture as that file describes, and push. Vercel updates the site by itself.", P),
    Paragraph("5. Change a detail", H2),
    table([
        ["Names, houses, parents, time, venue, reception, map", "lib/invitation.ts"],
        ["Verses and wording", "components/sections/"],
        ["Colours and sizes", "app/globals.css"],
        ["Date", "start and dateLong in lib/invitation.ts; then see README.md"],
    ], [82, 84]),
    Paragraph("To preview changes on your computer: <b>npm install</b>, then <b>npm run dev</b>, then open http://localhost:3000.", P),
]


def footer(c, doc):
    c.setFont("Times-Italic", 9)
    c.setFillColor(BLUE)
    c.drawCentredString(A4[0] / 2, 10 * mm, f"Akhil & Johncy invitation guide, page {doc.page}")


out = ROOT / "docs" / "handover-manual.pdf"
SimpleDocTemplate(str(out), pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=18 * mm,
                  bottomMargin=18 * mm, title="Akhil & Johncy invitation guide").build(story, onFirstPage=footer, onLaterPages=footer)
print(out, out.stat().st_size // 1024, "KB")
