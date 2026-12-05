import { Archivo_Narrow, Bevan, Six_Caps } from "next/font/google";

import "@/styles/broadside.css";

const display = Six_Caps({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bs-display",
});

const displayTwo = Bevan({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bs-display-2",
});

const body = Archivo_Narrow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bs-body",
});

export default function BroadsideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-surface="broadside"
      className={`${display.variable} ${displayTwo.variable} ${body.variable}`}
    >
      {children}
    </div>
  );
}
