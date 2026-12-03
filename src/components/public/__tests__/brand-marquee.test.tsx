// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandMarquee } from "../BrandMarquee";

const BRANDS = [
  { id: "brand-vw", name: "Volkswagen" },
  { id: "brand-toyota", name: "Toyota" },
  { id: "brand-ford", name: "Ford" },
];

function trackOf(container: HTMLElement) {
  return container.querySelector("[data-slot='brand-marquee-track']");
}

describe("the brand divider", () => {
  it("links every brand to the catalogue filtered by its id", () => {
    render(<BrandMarquee brands={BRANDS} />);

    const links = within(
      screen.getByRole("navigation", { name: "Marcas del catálogo" }),
    ).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/catalogo?brand=brand-vw",
      "/catalogo?brand=brand-toyota",
      "/catalogo?brand=brand-ford",
    ]);
  });

  it("loops on a second, silent half that adds no focusable links", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const halves = [...(trackOf(container)?.children ?? [])];

    expect(halves).toHaveLength(2);
    expect(halves[0].getAttribute("aria-hidden")).toBeNull();
    expect(halves[1].getAttribute("aria-hidden")).toBe("true");

    expect(halves[0].querySelectorAll("a")).toHaveLength(BRANDS.length);
    expect(halves[1].querySelectorAll("a")).toHaveLength(0);
  });

  it("pauses when the reader reaches it, and stops when motion is reduced", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const track = trackOf(container);

    expect(track?.className).toContain("animate-marquee");
    expect(track?.className).toContain(
      "group-hover:[animation-play-state:paused]",
    );
    expect(track?.className).toContain(
      "group-focus-within:[animation-play-state:paused]",
    );
    expect(track?.className).toContain("motion-reduce:animate-none");
  });

  it("gives each half a full viewport, so the loop never shows a hole", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const halves = [...(trackOf(container)?.children ?? [])];

    for (const half of halves) {
      expect(half.className).toContain("min-w-screen");
      expect(half.className).toContain("justify-around");
    }
  });

  it("scales the loop to the number of brands", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);

    expect(trackOf(container)?.getAttribute("style")).toContain(
      "animation-duration: 15s",
    );
  });

  it("renders nothing when the inventory carries no brand", () => {
    const { container } = render(<BrandMarquee brands={[]} />);

    expect(container.firstChild).toBeNull();
  });
});
