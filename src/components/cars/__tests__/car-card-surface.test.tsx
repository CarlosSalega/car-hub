// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CarCard } from "../car-card";

/**
 * The card's surface: the landing's corner steps, and a shading dark enough for
 * the light text it now carries. Both are palette tokens, not raw colours, so the
 * light and dark palettes keep agreeing with them.
 */
const car = {
  id: "car-1",
  title: "Volkswagen Taos",
  slug: "volkswagen-taos-2021",
  year: 2021,
  kilometers: 45_000,
  fuelType: "GASOLINE",
  price: 25_000_000,
  currency: "ARS",
  images: [],
  brand: { name: "Volkswagen" },
  model: { name: "Taos" },
} as unknown as Parameters<typeof CarCard>[0]["car"];

/** The `Ver` chip: the only element in the card that carries its own surface. */
function chip(card: Element): Element {
  const found = card.querySelector(".backdrop-blur-md");
  if (!found) throw new Error("the card has no Ver chip");

  return found;
}

describe("the card's surface", () => {
  it("rounds the card and the Ver chip with the landing's two steps", () => {
    const { container } = render(<CarCard car={car} />);
    const card = container.querySelector("article");

    expect(card?.className).toContain("rounded-xl");
    expect(card?.className).not.toContain("rounded-none");
    expect(chip(card as Element).className).toContain("rounded-lg");
  });

  it("shades the photograph with the palette's dark, not its light", () => {
    const { container } = render(<CarCard car={car} />);
    const shading = container.querySelector("div.bg-linear-to-t");

    expect(shading?.className).toContain("from-foreground");
    expect(shading?.className).not.toContain("from-background");
  });

  it("prints the text over that shading in the palette's light", () => {
    const { container } = render(<CarCard car={car} />);

    const title = container.querySelector("h3");
    const meta = container.querySelector("p");
    const price = container.querySelector("span.text-lg");
    const currency = container.querySelector("span.text-\\[10px\\]");

    for (const element of [title, meta, price, currency]) {
      expect(element?.className).toContain("text-background");
      expect(element?.className).not.toContain("text-foreground");
    }
  });
});
