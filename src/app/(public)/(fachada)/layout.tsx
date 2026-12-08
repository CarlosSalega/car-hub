import { Barlow, Saira } from "next/font/google";

import "@/styles/fachada.css";

const sign = Saira({
  subsets: ["latin"],
  weight: ["700", "800"],
  style: ["normal", "italic"],
  variable: "--font-dt-sign",
});

const body = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dt-body",
});

export default function FachadaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-surface="fachada" className={`${sign.variable} ${body.variable}`}>
      {children}
    </div>
  );
}
