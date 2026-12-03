// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ShareCar } from "../share-car";

/**
 * The share trigger is a design-system control, not a button dressed by hand, and
 * it names itself for assistive technology.
 */
describe("the share trigger", () => {
  it("is drawn by the design system's button", () => {
    render(
      <ShareCar
        title="Volkswagen Taos 2025"
        url="https://autos.example/autos/volkswagen-taos-2025"
        siteName="Autos del Sur"
      />,
    );

    const trigger = screen.getByRole("button", { name: "Compartir este auto" });

    // The menu trigger owns the element, so `data-slot` stays its own; what says
    // the surface came from the shared `Button` is the variant it asks for.
    expect(trigger.className).toContain("inline-flex");
    expect(trigger.className).toContain("border-border");
    expect(trigger.className).toContain("size-9");
  });

  it("takes the site's small radius and no undefined classes", () => {
    render(
      <ShareCar
        title="Volkswagen Taos 2025"
        url="https://autos.example/autos/volkswagen-taos-2025"
        siteName="Autos del Sur"
      />,
    );

    const trigger = screen.getByRole("button", { name: "Compartir este auto" });

    expect(trigger.className).toContain("rounded-lg");
    expect(trigger.className).not.toContain("border-line-strong");
  });
});
