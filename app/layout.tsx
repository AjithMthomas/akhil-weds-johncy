import type { Metadata, Viewport } from "next";
import { EB_Garamond, Noto_Serif_Malayalam, Pinyon_Script } from "next/font/google";
import type { ReactNode } from "react";
import { invitation, siteUrl } from "@/lib/invitation";
import "./globals.css";

const serif = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const malayalam = Noto_Serif_Malayalam({ subsets: ["malayalam"], weight: ["400", "500"], variable: "--font-ml", display: "swap" });

const title = `${invitation.groom.first} & ${invitation.bride.first} · Wedding Invitation`;
const description = `${invitation.dateLong} · ${invitation.time} · ${invitation.venue.name}, ${invitation.venue.place}. Tap to untie your invitation.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    images: [{ url: "/invite-akhil-johncy.jpg", width: 1200, height: 630, alt: `${invitation.groom.first} and ${invitation.bride.first}, wedding invitation` }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/invite-akhil-johncy.jpg"] },
  // a family invitation: share the link, keep it out of search results
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#efe9de" };

const OPEN_DIRECTLY = `try{if(/[?&]open\\b/.test(location.search)||location.hash)document.documentElement.setAttribute("data-open","")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${script.variable} ${malayalam.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: OPEN_DIRECTLY }} />
        <noscript>
          <style>{`.env-root{display:none}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
