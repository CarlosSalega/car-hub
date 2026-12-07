import { Barlow, Barlow_Condensed } from "next/font/google";

import "@/styles/market.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mk-display",
});

const body = Barlow({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-mk-body",
});

export default function MarketLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="market"
      className={`${display.variable} ${body.variable}`}
    >
      {children}
    </div>
  );
}
