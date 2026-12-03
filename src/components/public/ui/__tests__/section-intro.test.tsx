// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SectionIntro } from "../SectionIntro";

/**
 * The one intro block the landing's sections share.
 *
 * Both design skills that shaped this page forbid a kicker above a heading, so
 * the eyebrow, its rule and its tracked capitals are gone: the heading carries
 * its own weight and the description is the only thing under it. What this file
 * pins is the contract the two call sites depend on — the id lands on the title
 * so the owning `<section>` can name itself with `aria-labelledby` (S9), the
 * level is the section's choice, and the layout is the section's choice too.
 */
describe("the shared section intro", () => {
  it("opens with the title, and prints no label above it", () => {
    const { container } = render(
      <SectionIntro
        id="intro-title"
        title="Recién llegados al salón"
        description="Las seis unidades más recientes."
      />,
    );

    // The intro's first element is the text block, and its first child is the
    // heading itself: no eyebrow, no rule, no numbering above the title.
    const intro = container.querySelector('[data-slot="section-intro"]');
    expect(intro?.firstElementChild?.firstElementChild).toBe(
      screen.getByRole("heading", { name: "Recién llegados al salón" }),
    );

    expect(screen.getByText("Las seis unidades más recientes.")).toBeTruthy();
  });

  it("puts the id on the title so its section can point at it", () => {
    render(<SectionIntro id="ingresos-title" title="Al salón" />);

    expect(
      screen.getByRole("heading", { name: "Al salón" }).getAttribute("id"),
    ).toBe("ingresos-title");
  });

  it("renders the title at the level the section asks for", () => {
    const { unmount } = render(
      <SectionIntro id="hero-title" titleAs="h1" title="Buscá tu auto" />,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Buscá tu auto",
    );
    unmount();

    // The default is the section title, not a second `h1`.
    render(<SectionIntro id="otros-title" title="Al salón" />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Al salón",
    );
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });

  it("renders neither a description nor an action when it has none", () => {
    const { container } = render(
      <SectionIntro id="simple-title" title="Buscá tu auto" />,
    );

    // The heading is the whole block: no empty description slot is printed.
    expect(container.querySelectorAll("p")).toHaveLength(0);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders the action it is given", () => {
    render(
      <SectionIntro
        id="action-title"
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

  it("keeps the layout the section asked for on the record", () => {
    const { container, unmount } = render(
      <SectionIntro
        id="split-title"
        title="Al salón"
        action={<a href="/catalogo">Ver el catálogo</a>}
      />,
    );

    // Stacked by default: the action follows the text.
    expect(
      container
        .querySelector('[data-slot="section-intro"]')
        ?.getAttribute("data-layout"),
    ).toBe("stack");
    unmount();

    const { container: split } = render(
      <SectionIntro
        id="split-title"
        title="Al salón"
        layout="split"
        action={<a href="/catalogo">Ver el catálogo</a>}
      />,
    );

    // `split` moves the action beside the text from `sm` up. The difference is a
    // CSS one, so the attribute is what makes it assertable — and what keeps a
    // call site from asking for a layout the component does not render.
    expect(
      split
        .querySelector('[data-slot="section-intro"]')
        ?.getAttribute("data-layout"),
    ).toBe("split");
    // DOM order does not change with the layout: the text is still read first.
    expect(
      split.querySelector('[data-slot="section-intro"]')?.firstElementChild
        ?.tagName,
    ).toBe("DIV");
  });
});
