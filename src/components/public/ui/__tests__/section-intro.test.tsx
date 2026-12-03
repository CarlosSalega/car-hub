// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SectionIntro } from "../SectionIntro";

/**
 * The one intro block the landing's sections share.
 *
 * The hero and the latest arrivals each used to build their own eyebrow, title
 * and action. That is the shape this component owns now, and the contract worth
 * pinning is the wiring: the id lands on the title so the owning `<section>` can
 * name itself with `aria-labelledby` (S9), the level is the section's choice, and
 * a section that has no description or no action renders neither.
 */
describe("the shared section intro", () => {
  it("prints the eyebrow, the title and the description", () => {
    render(
      <SectionIntro
        id="intro-title"
        eyebrow="Últimos ingresos"
        title="Recién llegados al salón"
        description="Las seis unidades más recientes."
      />,
    );

    expect(screen.getByText("Últimos ingresos")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Recién llegados al salón" }),
    ).toBeTruthy();
    expect(screen.getByText("Las seis unidades más recientes.")).toBeTruthy();
  });

  it("puts the id on the title so its section can point at it", () => {
    render(
      <SectionIntro id="ingresos-title" eyebrow="Ingresos" title="Al salón" />,
    );

    expect(
      screen.getByRole("heading", { name: "Al salón" }).getAttribute("id"),
    ).toBe("ingresos-title");
  });

  it("renders the title at the level the section asks for", () => {
    const { unmount } = render(
      <SectionIntro
        id="hero-title"
        titleAs="h1"
        eyebrow="Stock"
        title="Buscá tu auto"
      />,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Buscá tu auto",
    );
    unmount();

    // The default is the section title, not a second `h1`.
    render(
      <SectionIntro id="otros-title" eyebrow="Ingresos" title="Al salón" />,
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Al salón",
    );
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("renders neither a description nor an action when it has none", () => {
    const { container } = render(
      <SectionIntro id="simple-title" eyebrow="Stock" title="Buscá tu auto" />,
    );

    const paragraphs = container.querySelectorAll("p");
    // The eyebrow is the only paragraph: no empty description slot is printed.
    expect([...paragraphs].map((p) => p.textContent)).toEqual(["Stock"]);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders the action it is given", () => {
    render(
      <SectionIntro
        id="action-title"
        eyebrow="Ingresos"
        title="Al salón"
        action={<a href="/catalogo">Ver el catálogo</a>}
      />,
    );

    expect(
      screen
        .getByRole("link", { name: "Ver el catálogo" })
        .getAttribute("href"),
    ).toBe("/catalogo");
  });

  it("keeps the eyebrow's rule decorative", () => {
    const { container } = render(
      <SectionIntro id="rule-title" eyebrow="Stock" title="Buscá tu auto" />,
    );

    const decorative = container.querySelectorAll('[aria-hidden="true"]');
    expect(decorative).toHaveLength(1);
    expect(decorative[0].textContent).toBe("");
  });
});
