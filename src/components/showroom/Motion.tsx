"use client";

import { useEffect } from "react";

export function Motion() {
  useEffect(() => {
    const surface = document.querySelector('[data-surface="showroom"]');

    if (!surface) return;

    surface.classList.add("sr-motion");

    const items = [...surface.querySelectorAll("[data-reveal]")];

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-in"));

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  return null;
}
