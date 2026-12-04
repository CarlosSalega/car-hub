"use client";

import { useEffect } from "react";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const STEP = 72;
const LAST_STEP = 5;
const ENTER = "0px 0px -12% 0px";

function isOnScreen(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  const viewport = window.innerHeight || 0;

  return rect.top < viewport && rect.bottom > 0;
}

export function SectionFlow() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia(MOTION_QUERY).matches) return;

    const observers: IntersectionObserver[] = [];

    for (const scope of document.querySelectorAll<HTMLElement>("[data-flow]")) {
      const armed = [
        ...scope.querySelectorAll<HTMLElement>("[data-flow-part]"),
      ].filter((part) => {
        if (isOnScreen(part)) return false;

        part.dataset.flowState = "armed";

        return true;
      });

      if (armed.length === 0) continue;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;

          observer.disconnect();

          armed.forEach((part, index) => {
            const delay = Math.min(index, LAST_STEP) * STEP;

            part.style.transitionDelay = `${delay}ms`;
            part.dataset.flowState = "shown";
          });
        },
        { rootMargin: ENTER },
      );

      observer.observe(scope);
      observers.push(observer);
    }

    return () => {
      for (const observer of observers) observer.disconnect();
    };
  }, []);

  return null;
}
