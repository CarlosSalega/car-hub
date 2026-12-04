"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const DURATION = 700;
const STAGGER = 70;

function clipFor(armed: boolean, shown: boolean): string | undefined {
  if (!armed) return undefined;

  return shown ? "inset(0 0 0 0)" : "inset(0 0 100% 0)";
}

interface RevealPassageProps {
  index?: number;
  className?: string;
  children: ReactNode;
}

export function RevealPassage({
  index = 0,
  className,
  children,
}: RevealPassageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = element.getBoundingClientRect();
    const viewport = window.innerHeight || 0;

    if (rect.top < viewport && rect.bottom > 0) {
      setShown(true);
      return;
    }

    setArmed(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setShown(true);
      },
      { threshold: 0.15 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      data-slot="reveal"
      className={cn(
        "transition-[clip-path] ease-out motion-reduce:transition-none",
        className,
      )}
      style={{
        transitionDuration: `${DURATION}ms`,
        transitionDelay: `${index * STAGGER}ms`,
        clipPath: clipFor(armed, shown),
      }}
    >
      {children}
    </div>
  );
}
