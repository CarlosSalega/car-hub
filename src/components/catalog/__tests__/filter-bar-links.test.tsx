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
});
