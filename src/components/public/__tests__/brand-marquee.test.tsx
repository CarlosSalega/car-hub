// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandMarquee } from "../BrandMarquee";

const BRANDS = [
  { id: "brand-vw", name: "Volkswagen" },
  { id: "brand-toyota", name: "Toyota" },
  { id: "brand-ford", name: "Ford" },
];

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

  it("sets the brands in the body face, sentence case and untracked", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const links = [
      ...container.querySelectorAll('[aria-label="Marcas del catálogo"] a'),
    ];

    expect(links).toHaveLength(BRANDS.length);
    for (const link of links) {
      expect(link.className).toContain("font-body");
      expect(link.className).not.toContain("font-mono");
      expect(link.className).not.toContain("uppercase");
      expect(link.className).not.toMatch(/tracking-\[/);
    }
  });

  it("joins nothing with middle dots and draws no decorative dots", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);

    expect(container.textContent).not.toContain("·");
    expect(
      container.querySelector('[aria-label="Marcas del catálogo"] span'),
    ).toBeNull();
  });

  it("renders nothing when the inventory carries no brand", () => {
    const { container } = render(<BrandMarquee brands={[]} />);

    expect(container.firstChild).toBeNull();
  });
});
