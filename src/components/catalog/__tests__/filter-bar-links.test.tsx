// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CatalogFilterBar } from "../catalog-filter-bar";
import { FilterChip } from "../filter-chip";

/**
 * S1: the filter bar is nothing but links, so its built URLs are its behaviour.
 *
 * Every link the bar builds points at `/catalogo` and nothing else: the site is
 * served at the root, so there is no segment in front of it. These are exact
 * assertions — a prefix reappearing anywhere breaks the string, not a substring.
 */

const brands = [
  {
    id: "brand-vw",
    name: "Volkswagen",
    models: [{ id: "model-taos", name: "Taos" }],
  },
];

function builtHrefs(container: HTMLElement): string[] {
  return [...container.querySelectorAll("a")].map(
    (anchor) => anchor.getAttribute("href") ?? "",
  );
}

describe("a filter chip", () => {
  it("builds its link at the catalog root", () => {
    const { container } = render(
      <FilterChip
        label="SUV"
        facet="type"
        value="SUV"
        params={new URLSearchParams()}
      />,
    );

    expect(container.querySelector("a")?.getAttribute("href")).toBe(
      "/catalogo?type=SUV",
    );
  });
});

/**
 * S2: the chip is a design-system control, and its state is announced.
 *
 * A chip is still a link — the URL is the state — but it is now drawn by the
 * shared `Button`, so what tells a screen reader whether an option is applied is
 * the pressed state, not the fill colour.
 */
describe("the chip's pressed state", () => {
  it("reports the applied option as pressed", () => {
    const { container } = render(
      <FilterChip
        label="SUV"
        facet="type"
        value="SUV"
        active
        params={new URLSearchParams()}
      />,
    );

    const chip = container.querySelector("a");

    // The link contract survives the restyle, byte for byte.
    expect(chip?.getAttribute("href")).toBe("/catalogo?type=SUV");
    expect(chip?.getAttribute("data-slot")).toBe("button");
    expect(chip?.getAttribute("aria-pressed")).toBe("true");
  });

  it("reports an unapplied option as unpressed", () => {
    const { container } = render(
      <FilterChip
        label="SUV"
        facet="type"
        value="SUV"
        params={new URLSearchParams("fuel=Diesel")}
      />,
    );

    const chip = container.querySelector("a");

    // Applying a facet keeps the other ones, and the chip stays a link.
    expect(chip?.getAttribute("href")).toBe("/catalogo?fuel=Diesel&type=SUV");
    expect(chip?.getAttribute("data-slot")).toBe("button");
    expect(chip?.getAttribute("aria-pressed")).toBe("false");
  });
});

describe("the catalog filter bar", () => {
  it("points every link and the range form at `/catalogo`", () => {
    const { container } = render(
      <CatalogFilterBar
        params={{ type: "SUV", brand: "brand-vw" }}
        brands={brands}
        total={3}
      />,
    );

    const hrefs = builtHrefs(container);

    // No link leaves the catalog, and none of them carries a segment in front of
    // it: the prefix has to be empty in every branch, including the model group
    // that only renders when a brand is selected.
    expect(hrefs.every((href) => href.startsWith("/catalogo"))).toBe(true);
    expect(hrefs).toContain("/catalogo");
    expect(hrefs).toContain(
      "/catalogo?type=SUV&brand=brand-vw&model=model-taos",
    );
    expect(hrefs).toContain(
      "/catalogo?type=SUV&brand=brand-vw&sort=precio-asc",
    );

    const form = container.querySelector("form");
    expect(form?.getAttribute("action")).toBe("/catalogo");
  });

  it("submits the ranges with a design-system button", () => {
    const { container } = render(
      <CatalogFilterBar params={{}} brands={brands} total={0} />,
    );

    const apply = container.querySelector('button[type="submit"]');

    expect(apply?.textContent).toBe("Aplicar");
    expect(apply?.getAttribute("data-slot")).toBe("button");
  });
});

function zeroKmChip(container: HTMLElement): Element | null {
  return (
    [...container.querySelectorAll("a")].find(
      (anchor) => anchor.textContent === "0 km",
    ) ?? null
  );
}

describe("the zero-kilometre option", () => {
  it("sets maxKm=0 and leaves the other facets alone", () => {
    const { container } = render(
      <CatalogFilterBar params={{ type: "SUV" }} brands={brands} total={3} />,
    );

    const chip = zeroKmChip(container);

    expect(chip?.getAttribute("href")).toBe("/catalogo?type=SUV&maxKm=0");
    expect(chip?.getAttribute("aria-pressed")).toBe("false");
  });

  it("marks itself current and clears itself when the URL carries it", () => {
    const { container } = render(
      <CatalogFilterBar params={{ maxKm: "0" }} brands={brands} total={3} />,
    );

    const chip = zeroKmChip(container);

    expect(chip?.getAttribute("href")).toBe("/catalogo");
    expect(chip?.getAttribute("aria-pressed")).toBe("true");
    expect(chip?.getAttribute("aria-current")).toBe("true");
  });

  it("appears in the applied row under a readable label", () => {
    const { container } = render(
      <CatalogFilterBar
        params={{ maxKm: "0", type: "SUV" }}
        brands={brands}
        total={3}
      />,
    );

    const applied = [...container.querySelectorAll("a")].find((anchor) =>
      anchor.textContent?.startsWith("0 km"),
    );

    expect(applied?.getAttribute("href")).toBe("/catalogo?type=SUV");
  });
});
