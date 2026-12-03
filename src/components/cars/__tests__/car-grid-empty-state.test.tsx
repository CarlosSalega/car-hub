// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CarGrid } from "../car-grid";

/**
 * The catalog's empty state used to be a hand-rolled box: `rounded-none`, its own
 * dashed hairline and colour classes the palette does not name, so it read as a
 * different site from the cards it replaces. It now composes the design system's
 * card surface with a Button for the way out.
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
} as unknown as Parameters<typeof CarGrid>[0]["cars"][number];

/** Classes with no `--color-*` token behind them: they paint nothing. */
const UNPAINTED = [
  "rounded-none",
  "border-line-strong",
  "bg-ground",
  "bg-surface",
  "text-subtle-foreground",
];

function renderedClasses(container: HTMLElement): string {
  return Array.from(container.querySelectorAll<HTMLElement>("*"))
    .map((element) => element.className)
    .join(" ");
}

function surface(container: HTMLElement): HTMLElement {
  const card = container.querySelector<HTMLElement>('[data-slot="card"]');
  if (!card) throw new Error("the empty state renders no card surface");
  return card;
}

describe("the catalog's empty state", () => {
  it("sits on the palette's card surface at the site's card radius", () => {
    const { container } = render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    const card = surface(container);
    expect(card.className).toContain("rounded-xl");
    expect(card.className).not.toContain("rounded-none");
  });

  it("keeps the message the visitor with no matches was reading", () => {
    render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    expect(screen.getByText("Sin resultados con esos filtros")).toBeTruthy();
    expect(
      screen.getByText("Probá ampliando el precio o quitando algún filtro."),
    ).toBeTruthy();
  });

  it("announces the state, as the previous markup did", () => {
    render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain(
      "Sin resultados con esos filtros",
    );
  });

  it("clears the filters with the design system's button at the control radius", () => {
    const { container } = render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    const action = container.querySelector<HTMLElement>('[data-slot="button"]');
    if (!action) throw new Error("the empty state renders no button");

    expect(action.tagName).toBe("A");
    expect(action.getAttribute("href")).toBe("/catalogo");
    expect(action.textContent).toContain("Limpiar filtros");
    expect(action.className).toContain("rounded-lg");
    expect(action.className).not.toContain("rounded-none");
  });

  it("keeps the ui icon convention", () => {
    const { container } = render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    const icon = surface(container).querySelector("svg");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");

    // The palette sits on the medallion; the icon inherits it instead of
    // carrying a colour of its own.
    const medallion = icon?.parentElement;
    expect(medallion?.className).toContain("text-muted-foreground");
    expect(medallion?.className).toContain("bg-muted");
    expect(icon?.getAttribute("class")).not.toMatch(/\b(?:text|bg|border)-/);
  });

  it("paints nothing with a class the palette does not name", () => {
    const { container } = render(
      <CarGrid
        cars={[]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    const classes = renderedClasses(container);
    for (const unpainted of UNPAINTED) {
      expect(classes).not.toContain(unpainted);
    }
  });

  it("still shows the state without a way out when none is offered", () => {
    const { container } = render(<CarGrid cars={[]} />);

    expect(surface(container)).toBeTruthy();
    expect(container.querySelector('[data-slot="button"]')).toBeNull();
  });

  it("shows cards instead of the state once there are matches", () => {
    const { container } = render(
      <CarGrid
        cars={[car]}
        emptyAction={{ href: "/catalogo", label: "Limpiar filtros" }}
      />,
    );

    // The card's image placeholder is itself a `status`; the empty one is the copy.
    expect(screen.queryByText("Sin resultados con esos filtros")).toBeNull();
    expect(container.querySelector('[data-slot="card"]')).toBeNull();
    expect(container.querySelector("a")?.getAttribute("href")).toBe(
      "/autos/volkswagen-taos-2021",
    );
  });
});
