// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CarCard } from "../car-card";
import { CarGrid } from "../car-grid";

/**
 * S1/S5: the site is served at the root, so every internal link is root-relative.
 *
 * The card is the link a visitor takes from `/catalogo` to a unit. It used to be
 * prefixed with the dealership's `/{slug}`; with one site the prefix is empty,
 * and the card has to keep building the URL through the same helper the pages
 * use — a bare string in the component is how one link drifts from the route.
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

describe("a car card points inside the site it lists", () => {
  it("builds the detail link from the root, with no slug segment", () => {
    render(<CarCard car={car} />);

    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/autos/volkswagen-taos-2021",
    );
  });
});

describe("a car grid hands its cards the same link", () => {
  it("renders each unit at the catalog root", () => {
    const { container } = render(<CarGrid cars={[car]} />);

    expect(container.querySelector("a")?.getAttribute("href")).toBe(
      "/autos/volkswagen-taos-2021",
    );
  });
});
