import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { me } from "@/content";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: me.name,
  description: me.description,
  openGraph: { title: me.name, description: me.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before the first paint, so the page opens in the last color scheme picked
// and the name isn't flashed before the ball is ready.
const early = `(function(){var r=document.documentElement;r.classList.add("js");try{var m=localStorage.getItem("mood");if(m==="sun"||m==="moon"||m==="disco")r.dataset.mood=m}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mood="disco" className={figtree.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
