"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export const CHAPTERS = [
  { id: "hero-title", title: "Portada" },
  { id: "ingresos", title: "Recién llegados" },
  { id: "como-funciona", title: "¿Cómo funciona?" },
  { id: "resenas", title: "Reseñas" },
  { id: "ubicacion", title: "Nuestra ubicación" },
  { id: "preguntas-frecuentes", title: "Preguntas frecuentes" },
] as const;

type Chapter = (typeof CHAPTERS)[number];

function sectionOf(chapter: Chapter): HTMLElement | null {
  const anchor = document.getElementById(chapter.id);
  if (!anchor) return null;

  return anchor.closest("section") ?? anchor;
}

export function ChapterFolio({ className }: { className?: string }) {
  const [active, setActive] = useState<Chapter["id"] | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const targets = CHAPTERS.map((chapter) => ({
      chapter,
      element: sectionOf(chapter),
    })).filter(
      (target): target is { chapter: Chapter; element: HTMLElement } =>
        target.element !== null,
    );

    if (targets.length === 0) return;

    const bandTop = window.innerHeight * 0.45;
    const bandBottom = window.innerHeight * 0.55;
    const opening =
      targets.find(({ element }) => {
        const rect = element.getBoundingClientRect();
        return rect.top <= bandTop && rect.bottom >= bandBottom;
      }) ?? targets[0];

    setActive(opening.chapter.id);

    setActive(targets[0].chapter.id);

    const visible = new Set<Chapter["id"]>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = targets.find((item) => item.element === entry.target);
          if (!target) continue;

          if (entry.isIntersecting) visible.add(target.chapter.id);
          else visible.delete(target.chapter.id);
        }

        const current = CHAPTERS.find((chapter) => visible.has(chapter.id));
        if (current) setActive(current.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );

    for (const target of targets) observer.observe(target.element);

    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS.find((chapter) => chapter.id === active);
  if (!current) return null;

  return (
    <nav
      aria-label="Capítulos"
      className={cn("px-4 sm:px-7 lg:px-0", className)}
    >
      <a
        href={`#${current.id}`}
        className="text-fine text-foreground focus-visible:outline-foreground inline-flex min-h-9 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {current.title}
      </a>
    </nav>
  );
}
