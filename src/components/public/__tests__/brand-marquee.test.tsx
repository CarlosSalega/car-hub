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

  it("is one row of text links, with no second copy and nothing moving", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const nav = container.querySelector("nav");

    expect(nav?.querySelectorAll("ul")).toHaveLength(1);
    expect(nav?.querySelectorAll("li")).toHaveLength(BRANDS.length);
    expect(nav?.querySelector("[aria-hidden='true']")).toBeNull();
    expect(nav?.innerHTML).not.toContain("animate-");
    expect(nav?.innerHTML).not.toContain("·");
  });

  it("carries no monospace, tracked caps, rule, corner or shadow", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const markup = container.innerHTML;

    expect(markup).not.toContain("font-mono");
    expect(markup).not.toContain("uppercase");
    expect(markup).not.toContain("tracking-[");
    expect(markup).not.toMatch(/class="[^"]*\bborder\b/);
    expect(markup).not.toContain("rounded");
    expect(markup).not.toContain("shadow");
  });

  it("sits inside the page's container, not against the screen edge", () => {
    const { container } = render(<BrandMarquee brands={BRANDS} />);
    const list = container.querySelector("ul");

    expect(list?.closest('[data-slot="container"]')).not.toBeNull();
  });

  it("renders nothing when the inventory carries no brand", () => {
    const { container } = render(<BrandMarquee brands={[]} />);

    expect(container.firstChild).toBeNull();
  });
});
