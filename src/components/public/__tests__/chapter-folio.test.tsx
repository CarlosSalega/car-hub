// @vitest-environment jsdom
import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChapterFolio } from "../ChapterFolio";

const CHAPTERS: ReadonlyArray<readonly [string, string]> = [
  ["hero-title", "Portada"],
  ["ingresos", "Recién llegados"],
  ["como-funciona", "¿Cómo funciona?"],
  ["resenas", "Reseñas"],
  ["ubicacion", "Nuestra ubicación"],
  ["preguntas-frecuentes", "Preguntas frecuentes"],
];

type ObserverCallback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void;

class StubIntersectionObserver {
  static instances: StubIntersectionObserver[] = [];

  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds: number[] = [];
  readonly observed: Element[] = [];
  disconnected = false;

  constructor(readonly callback: ObserverCallback) {
    StubIntersectionObserver.instances.push(this);
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true;
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

function stubObserver(): void {
  vi.stubGlobal(
    "IntersectionObserver",
    StubIntersectionObserver as unknown as typeof IntersectionObserver,
  );
}

function onlyObserver(): StubIntersectionObserver {
  const [first] = StubIntersectionObserver.instances;
  if (!first) throw new Error("the folio did not observe anything");

  return first;
}

function sectionOf(id: string): Element {
  const anchor = document.getElementById(id);
  if (!anchor) throw new Error(`the fixture has no #${id}`);

  return anchor.closest("section") ?? anchor;
}

function chapterSections() {
  return (
    <div>
      <section aria-labelledby="hero-title">
        <h2 id="hero-title">El precio final, a la vista.</h2>
      </section>

      {CHAPTERS.slice(1).map(([id]) => (
        <section key={id} id={id} aria-label={id} />
      ))}
    </div>
  );
}

function renderFolio(className?: string) {
  return render(
    <>
      {chapterSections()}
      <ChapterFolio className={className} />
    </>,
  );
}

function folio(): HTMLElement | null {
  return screen.queryByRole("navigation", { name: "Capítulos" });
}

function folioLink(): HTMLElement {
  const nav = folio();
  if (!nav) throw new Error("the folio is not rendered");

  return within(nav).getByRole("link");
}

function move(entries: Array<[Element, boolean]>): void {
  const instance = onlyObserver();

  act(() => {
    instance.callback(
      entries.map(
        ([element, isIntersecting]) =>
          ({ target: element, isIntersecting }) as IntersectionObserverEntry,
      ),
      instance as unknown as IntersectionObserver,
    );
  });
}

beforeEach(() => {
  StubIntersectionObserver.instances = [];
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the chapter folio", () => {
  it("names the chapter the page opens on, as a link to that chapter", () => {
    stubObserver();

    renderFolio();

    expect(folioLink().textContent).toBe("Portada");
    expect(folioLink().getAttribute("href")).toBe("#hero-title");
    expect(onlyObserver().observed).toContain(sectionOf("hero-title"));
    expect(onlyObserver().observed).toHaveLength(CHAPTERS.length);
  });

  it("follows the visitor: every chapter's name, and its own anchor", () => {
    stubObserver();

    renderFolio();

    let previous = sectionOf("hero-title");

    for (const [id, title] of CHAPTERS.slice(1)) {
      const next = sectionOf(id);
      move([
        [previous, false],
        [next, true],
      ]);

      expect(folioLink().textContent).toBe(title);
      expect(folioLink().getAttribute("href")).toBe(`#${id}`);

      previous = next;
    }
  });

  it("renders nothing, and hides nothing, without an observer to read the page with", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = renderFolio();

    expect(folio()).toBeNull();
    expect(container.querySelectorAll("section")).toHaveLength(CHAPTERS.length);
    expect(container.innerHTML).not.toContain("hidden");
  });

  it("is a link on the paper: no live region, no number, no monospace, no box", () => {
    stubObserver();

    renderFolio();

    const nav = folio();
    if (!nav) throw new Error("the folio is not rendered");

    const html = nav.innerHTML;

    expect(nav.getAttribute("aria-live")).toBeNull();
    expect(html).not.toContain("aria-live");
    expect(nav.textContent).toBe("Portada");
    expect(nav.textContent).not.toMatch(/\d/);

    for (const device of [
      "font-mono",
      "uppercase",
      "tracking-",
      "border",
      "rounded",
      "shadow",
      "backdrop",
    ]) {
      expect(html, device).not.toContain(device);
    }

    expect(folioLink().className).toContain("min-h-9");
  });

  it("keeps to a column of its own in the margin, never over the content", () => {
    stubObserver();

    renderFolio("lg:col-start-2 lg:row-start-2 lg:sticky lg:self-start");

    const nav = folio();
    if (!nav) throw new Error("the folio is not rendered");

    expect(nav.className).toContain("lg:col-start-2");
    expect(nav.className).toContain("lg:sticky");
    expect(nav.className).not.toContain("fixed");
    expect(nav.className).not.toContain("absolute");
    expect(nav.className).not.toContain("inset-");
  });

  it("stops reading the page when it leaves it", () => {
    stubObserver();

    const { unmount } = renderFolio();

    unmount();

    expect(onlyObserver().disconnected).toBe(true);
  });
});
