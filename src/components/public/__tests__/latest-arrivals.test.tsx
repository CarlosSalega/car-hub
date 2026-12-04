// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LatestArrivals } from "../LatestArrivals";

type Arrivals = ComponentProps<typeof LatestArrivals>["cars"];

const CARS: Arrivals = [
  {
    id: "car-1",
    title: "Volkswagen Taos",
    slug: "volkswagen-taos-highline",
    year: 2025,
    kilometers: 0,
    fuelType: "GASOLINE",
    price: 62000000,
    currency: "ARS",
    images: ["car-hub/dd4f70bd413b4b428c56"],
  },
  {
    id: "car-2",
    title: "Toyota Corolla",
    slug: "toyota-corolla-xei",
    year: 2024,
    kilometers: 18000,
    fuelType: "HYBRID",
    price: 38000000,
    currency: "ARS",
    images: [],
  },
];

function renderArrivals(totalCars = 18) {
  return render(<LatestArrivals cars={CARS} totalCars={totalCars} />);
}

const SIZES = { scrollWidth: 0, clientWidth: 0 };

afterEach(() => {
  for (const [property, value] of Object.entries(SIZES)) {
    Object.defineProperty(Element.prototype, property, {
      configurable: true,
      get: () => value,
    });
  }
});

function withTrackWiderThanItsBox() {
  for (const [property, value] of Object.entries({
    scrollWidth: 900,
    clientWidth: 300,
  })) {
    Object.defineProperty(Element.prototype, property, {
      configurable: true,
      get: () => value,
    });
  }
}

describe("the latest arrivals are a slider", () => {
  it("puts every car on one horizontal track with snap points", () => {
    const { container } = renderArrivals();
    const track = container.querySelector("#ingresos ul");

    expect(track?.className).toContain("flex");
    expect(track?.className).toContain("overflow-x-auto");
    expect(track?.className).toContain("snap-x");
    expect(track?.className).toContain("snap-mandatory");

    const slides = [...(track?.children ?? [])];
    expect(slides).toHaveLength(CARS.length);
    for (const slide of slides) {
      expect(slide.className).toContain("shrink-0");
      expect(slide.className).toContain("snap-start");
    }
  });

  it("sizes a slide so the beginning of the next car stays visible", () => {
    const { container } = renderArrivals();
    const [first] = [
      ...(container.querySelectorAll("#ingresos ul > li") ?? []),
    ];

    expect(first?.className).toContain("w-[78%]");
    expect(first?.className).toContain("sm:w-[46%]");
    expect(first?.className).toContain("lg:w-[30%]");
  });

  it("renders each car with the arrivals card, inside the section it belongs to", () => {
    renderArrivals();

    const cards = screen.getAllByRole("link", { name: /Volkswagen Taos/ });
    expect(cards[0].getAttribute("href")).toBe(
      "/autos/volkswagen-taos-highline",
    );
    expect(cards[0].querySelector("article")).not.toBeNull();
  });

  it("reads as Terrazzo: a plate card over an ink rule and a hard offset", () => {
    const { container } = renderArrivals();
    const [card] = [
      ...(container.querySelectorAll("#ingresos li article") ?? []),
    ];

    expect(card?.className).toContain("bg-plate");
    expect(card?.className).toContain("border-ink");
    expect(card?.className).toContain("shadow-card");
    expect(card?.className).not.toContain("rounded");
  });

  it("prints the card's own meta line and its published price", () => {
    const { container } = renderArrivals();
    const [first] = [...(container.querySelectorAll("#ingresos li") ?? [])];

    expect(first?.textContent).toContain("2025, Nafta, 0 km");
    expect(first?.textContent).not.toContain("·");
  });

  it("closes with the stock copy and a CTA under the track, never above it", () => {
    const { container } = renderArrivals();
    const track = container.querySelector("#ingresos ul");
    const cta = screen.getByRole("link", { name: "Ver todo el stock" });

    expect(cta.getAttribute("href")).toBe("/catalogo");
    expect(track?.compareDocumentPosition(cta)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("says how many units are on the track and where the rest lives", () => {
    const { container } = renderArrivals(18);

    expect(container.textContent).toContain("2 más recientes");
    expect(container.textContent).toContain("stock completo");
  });

  it("says so when the track already holds the whole stock", () => {
    const { container } = renderArrivals(CARS.length);

    expect(container.textContent).toContain("todas las unidades");
  });

  it("disables both arrows when the track fits its box", () => {
    renderArrivals();

    const previous = screen.getByRole("button", {
      name: "Ingresos anteriores",
    });
    const next = screen.getByRole("button", { name: "Ver más ingresos" });

    expect((previous as HTMLButtonElement).disabled).toBe(true);
    expect((next as HTMLButtonElement).disabled).toBe(true);
  });

  it("moves the track by a page when an arrow is pressed", () => {
    withTrackWiderThanItsBox();
    const scrollBy = vi.fn();
    Element.prototype.scrollBy = scrollBy;
    vi.stubGlobal("matchMedia", () => ({ matches: false }));

    renderArrivals();

    const next = screen.getByRole("button", { name: "Ver más ingresos" });
    expect((next as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(next);

    expect(scrollBy).toHaveBeenCalledWith({ left: 270, behavior: "smooth" });
  });
});
