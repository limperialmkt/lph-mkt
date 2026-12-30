import type { Metadata } from "next";
import { Fraunces, Kantumruy_Pro, Noto_Sans_Khmer, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { BufferPolyfill } from "../components/buffer-polyfill";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-playfair",
});
const display = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-display",
});
const khmer = Kantumruy_Pro({
  subsets: ["khmer"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-khmer",
});
const khmerFallback = Noto_Sans_Khmer({
  subsets: ["khmer"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-khmer-fallback",
});

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const iconUrl = (path: string) => `${basePath}${path}?v=lh-playfair`;

export const metadata: Metadata = {
  title: "LPH-Marketing",
  description: "LPH-Marketing for the Limperial Luxury and LP Home showrooms.",
  robots: { index: false, follow: false },
  other: {
    "color-scheme": "only light",
    "supported-color-schemes": "light",
  },
  icons: {
    icon: [
      { url: iconUrl("/favicon.ico"), sizes: "any" },
      { url: iconUrl("/favicon-16x16.png"), sizes: "16x16", type: "image/png" },
      { url: iconUrl("/favicon-32x32.png"), sizes: "32x32", type: "image/png" },
      { url: iconUrl("/icon-192.png"), sizes: "192x192", type: "image/png" },
      { url: iconUrl("/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: iconUrl("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "only light" }}>
      <head>
        <meta name="color-scheme" content="only light" />
        <meta name="supported-color-schemes" content="light" />
      </head>
      <body className={`${sans.variable} ${display.variable} ${playfair.variable} ${khmer.variable} ${khmerFallback.variable}`}>
        <BufferPolyfill />
        {children}
      </body>
    </html>
  );
}
