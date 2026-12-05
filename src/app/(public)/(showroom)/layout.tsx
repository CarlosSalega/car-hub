import { Archivo } from "next/font/google";

import { Motion } from "@/components/showroom/Motion";
import "@/styles/showroom.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-showroom",
});

export default function ShowroomLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-surface="showroom" className={archivo.variable}>
      <Motion />
      {children}
    </div>
  );
}
