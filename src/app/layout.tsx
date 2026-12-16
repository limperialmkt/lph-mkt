import type { Metadata } from "next";
import { Cormorant_Garamond, Fraunces, Noto_Sans_Khmer, Outfit } from "next/font/google";
import "./globals.css";

const sans = Outfit({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });
const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });
const warm = Fraunces({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-warm" });
const khmer = Noto_Sans_Khmer({ subsets: ["khmer"], weight: ["400", "500", "600"], variable: "--font-khmer" });

export const metadata: Metadata = {
  title: "LPH Content Calendar",
  description: "Monthly social calendar for Limperial Luxury and LP Home.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} ${warm.variable} ${khmer.variable}`}>{children}</body>
    </html>
  );
}
