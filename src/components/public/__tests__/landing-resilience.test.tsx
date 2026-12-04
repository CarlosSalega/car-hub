// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LatestArrivals } from "../LatestArrivals";
import { ShowroomHero } from "../ShowroomHero";
import { SectionIntro } from "../ui/SectionIntro";

/**
 * The rendering contract the markup alone cannot assert: no sideways scroll, a
 * reserved box for every photograph, and type that survives its container.
 */
const PALETTE = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "styles",
  "public.css",
);

function code(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
}

const car = {
  id: "car-1",
  title: "Volkswagen Taos",
  version: "Highline",
  slug: "volkswagen-taos-highline",
  year: 2025,
  kilometers: 0,
  price: 62000000,
  currency: "ARS" as const,
  fuelType: "GASOLINE" as const,
  images: ["car-hub/dd4f70bd413b4b428c56"],
};

describe("the document cannot scroll sideways", () => {
  const palette = code(fs.readFileSync(PALETTE, "utf8"));

  it("clips horizontal overflow on the root instead of letting it scroll", () => {
    expect(palette).toMatch(
      /(?:^|\n)\s*html,\s*body\s*\{[^}]*overflow-x:\s*clip/,
    );
  });

  it("never uses `hidden`, which would break sticky descendants", () => {
    // `hidden` turns the element into a scroll container: a sticky masthead inside
    // it stops sticking, and scroll anchoring moves. `clip` clips without that.
    expect(palette).not.toMatch(/overflow(-x)?:\s*hidden/);
  });
});

describe("the hero reserves its photograph's box", () => {
  function renderHero() {
    return render(<ShowroomHero totalCars={18} />);
  }

  it("loads the largest image first, and never lazily", () => {
    const { container } = renderHero();
    const image = container.querySelector("figure img");

    expect(image?.getAttribute("src")).toBe("/hero.jpg");
    expect(image?.getAttribute("loading")).toBe("eager");
    expect(image?.getAttribute("fetchpriority")).toBe("high");
    expect(image?.getAttribute("decoding")).toBe("async");
  });

  it("falls back to the placeholder when the house photograph fails", () => {
    const { container } = renderHero();
    const image = container.querySelector("figure img");

    if (image) fireEvent.error(image);
    expect(container.querySelector("figure img")?.getAttribute("src")).toBe(
      "/placeholder.webp",
    );
  });

  it("reserves the plate with intrinsic dimensions and a fixed height", () => {
    const { container } = renderHero();
    const image = container.querySelector("figure img");
    const plate = image?.parentElement;

    expect(image?.getAttribute("width")).toBe("1920");
    expect(image?.getAttribute("height")).toBe("1080");
    expect(plate?.className).toContain("h-[200px]");
    expect(plate?.className).toContain("sm:h-[260px]");
    expect(plate?.className).toContain("lg:h-[300px]");
  });

  it("lays the field above the head, in one column", () => {
    const { container } = renderHero();
    const content = container.querySelector(
      "section > [data-slot='container']",
    );
    const [figure, text] = [...(content?.children ?? [])];

    expect(figure?.tagName).toBe("FIGURE");
    expect(text?.querySelector('[data-slot="section-intro"]')).not.toBeNull();
    expect(content?.className).not.toMatch(/grid-cols/);
  });
});

describe("the arrivals reserve their thumbnails' boxes", () => {
  function renderArrivals() {
    return render(
      <LatestArrivals cars={[car, { ...car, id: "car-2" }]} totalCars={18} />,
    );
  }

  it("defers the thumbnails to the normal priority a lazy image gets", () => {
    const { container } = renderArrivals();
    const images = [...container.querySelectorAll("#ingresos li img")];

    expect(images).toHaveLength(2);
    for (const image of images) {
      // Below the fold: lazy, and at the browser's own priority (`"low"` is for
      // images that are above the fold but hidden).
      expect(image.getAttribute("loading")).toBe("lazy");
      expect(image.getAttribute("decoding")).toBe("async");
      expect(image.getAttribute("fetchpriority")).not.toBe("low");
    }
  });

  it("gives every slide a photo frame of its own before the image arrives", () => {
    const { container } = renderArrivals();
    const frames = [
      ...container.querySelectorAll(
        '#ingresos li article [data-slot="arrival-photo"]',
      ),
    ];

    expect(frames).toHaveLength(2);
    for (const frame of frames) {
      expect(frame.className).toContain("aspect-4/3");
    }
  });
});

describe("the type survives the box it is given", () => {
  it("lets the display heading break inside a word when it must", () => {
    render(
      <SectionIntro id="hero-title" titleAs="h1" title="Encontrá tu próximo" />,
    );

    // `break-words` softens the paint but does not shrink the min-content size;
    // `wrap-anywhere` does, which is what keeps the hero inside the viewport.
    const heading = screen.getByRole("heading", { level: 1 }).className;
    expect(heading).toContain("wrap-anywhere");
    expect(heading).not.toContain("break-words");
  });

  it("wraps the description instead of ending it in a widow", () => {
    const { container } = render(
      <SectionIntro
        id="ingresos-title"
        title="Recién llegados"
        description="Estas son las seis más recientes."
      />,
    );

    // `text-wrap: pretty` on running text; `balance` stays on the headings only.
    expect(container.querySelector("p")?.className).toContain("text-pretty");
  });
});
