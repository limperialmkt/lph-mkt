import type { Metadata } from "next";
import { Fraunces, Kantumruy_Pro, Noto_Sans_Khmer, Plus_Jakarta_Sans } from "next/font/google";
import { BufferPolyfill } from "../components/buffer-polyfill";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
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

export const metadata: Metadata = {
  title: "LPH-Marketing",
  description: "LPH-Marketing for the Limperial Luxury and LP Home showrooms.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} ${khmer.variable} ${khmerFallback.variable}`}>
        <BufferPolyfill />
        {children}
      </body>
    </html>
  );
}
