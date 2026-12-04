import { JetBrains_Mono, Onest, Syne } from "next/font/google";

import "@/styles/public.css";

const fontDisplay = Syne({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-display",
});

const fontBody = Onest({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
});

const fontOutlier = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-outlier",
});

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="public"
      className={`bg-background text-foreground min-h-dvh tracking-normal ${fontDisplay.variable} ${fontBody.variable} ${fontOutlier.variable}`}
    >
      {children}
    </div>
  );
}
