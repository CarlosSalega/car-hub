import { Atkinson_Hyperlegible_Mono, Host_Grotesk } from "next/font/google";

import "@/styles/console.css";

const display = Host_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-console-display",
});

const mono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-console-mono",
});

export default function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="console"
      className={`${display.variable} ${mono.variable}`}
    >
      {children}
    </div>
  );
}
