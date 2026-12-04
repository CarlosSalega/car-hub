// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { formatPrice } from "@/lib/utils";

import { LatestArrivals } from "../LatestArrivals";

type Arrivals = ComponentProps<typeof LatestArrivals>["cars"];

const CARS: Arrivals = [
  {
    id: "car-amarok",
    slug: "volkswagen-amarok-2025",
    title: "Volkswagen Amarok 2025",
    year: 2025,
    kilometers: 0,
    fuelType: "GASOLINE",
    price: 62000000,
    currency: "ARS",
    images: ["car-hub/amarok"],
  },
  {
    id: "car-tracker",
    slug: "chevrolet-tracker-2025",
    title: "Chevrolet Tracker 2025",
    year: 2025,
    kilometers: 0,
    fuelType: "GASOLINE",
    price: 39900000,
    currency: "ARS",
    images: [],
  },
  {
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    year: 2025,
    kilometers: 12000,
    fuelType: "HYBRID",
    price: 39500000,
    currency: "ARS",
    images: ["car-hub/taos"],
  },
  {
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    year: 2022,
    kilometers: 60000,
    fuelType: "DIESEL",
    price: 45000000,
    currency: "ARS",
    images: ["car-hub/hilux"],
  },
  {
    id: "car-corolla-cross",
    slug: "toyota-corolla-cross-2023",
    title: "Toyota Corolla Cross 2023",
    year: 2023,
    kilometers: 32000,
    fuelType: "HYBRID",
    price: 41000000,
    currency: "ARS",
    images: ["car-hub/corolla-cross"],
  },
  {
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    year: 2021,
    kilometers: 78000,
    fuelType: "DIESEL",
    price: 38000000,
    currency: "ARS",
    images: ["car-hub/ranger"],
  },
];

const FIGURES = {
  count: 18,
  lowestPrice: 38000000,
  currency: "ARS",
};

function renderArrivals(
  overrides: Partial<ComponentProps<typeof LatestArrivals>> = {},
) {
  return render(
    <LatestArrivals cars={CARS} units={[]} {...FIGURES} {...overrides} />,
  );
}

function arrivalsSection(): HTMLElement {
  return screen.getByRole("region", { name: "Recién llegados al salón" });
}

function spreads(): HTMLElement[] {
  return [
    ...arrivalsSection().querySelectorAll<HTMLElement>('[data-slot="arrival"]'),
  ];
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the latest arrivals", () => {
  it("keeps the section's id, its name and its title", () => {
    renderArrivals();

    const section = arrivalsSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Recién llegados al salón",
    });

    expect(section.id).toBe("ingresos");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(heading.id).toBe("ingresos-title");
    expect(heading.className.split(/\s+/)).toContain("text-heading");
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
  });

  it("prints the six units in the read's order, each with its title and its price", () => {
    renderArrivals();

    const rows = spreads();

    expect(rows).toHaveLength(6);
    expect(
      rows.map(
        (row) => within(row).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual(CARS.map((car) => car.title));
    expect(
      rows.map((row) => row.querySelector("a")?.getAttribute("href")),
    ).toEqual(CARS.map((car) => `/autos/${car.slug}`));
    expect(
      rows.map(
        (row) => row.querySelector('[data-slot="arrival-price"]')?.textContent,
      ),
    ).toEqual(CARS.map((car) => formatPrice(car.price, car.currency)));
  });

  it("states each unit's year, kilometres and fuel as one short sentence", () => {
    renderArrivals();

    const [amarok, , , hilux] = spreads();

    expect(within(amarok).getByText("2025, 0 km, Nafta.")).toBeTruthy();
    expect(within(hilux).getByText("2022, 60.000 km, Diesel.")).toBeTruthy();
  });

  it("reads the unit's figures under its price, not above it as a kicker", () => {
    renderArrivals();

    for (const row of spreads()) {
      const price = row.querySelector('[data-slot="arrival-price"]');
      const figures = [...row.querySelectorAll("p")].find((element) =>
        /^\d{4}, [\d.]+ km, .+\.$/.test(element.textContent ?? ""),
      );

      if (!price || !figures) {
        throw new Error("the spread is missing its price or its figures");
      }

      expect(
        price.compareDocumentPosition(figures) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
  });

  it("is a list of spreads, not a grid of cards", () => {
    renderArrivals();

    const section = arrivalsSection();
    const list = section.querySelector('[data-slot="arrivals-list"]');

    expect(list?.tagName).toBe("UL");
    expect(list?.className).toContain("flex-col");
    expect(list?.className).not.toContain("grid");
    expect(list?.className).not.toContain("overflow-x-auto");
    expect(list?.className).not.toContain("snap-x");

    for (const row of spreads()) {
      expect(row.className).toContain("grid");
      expect(row.querySelector('[data-slot="parallax"]')).not.toBeNull();
    }

    const boxed = [...section.querySelectorAll("*")].filter((element) =>
      /(^|\s)(border-|rounded-|shadow-|bg-[a-z])/.test(
        element.getAttribute("class") ?? "",
      ),
    );

    expect(boxed).toHaveLength(0);
    expect(section.innerHTML).not.toContain("font-mono");
    expect(section.innerHTML).not.toContain("uppercase");
  });

  it("states the stock's real figures above the list", () => {
    renderArrivals();

    const section = arrivalsSection();
    const figures = section.querySelector('[data-slot="stock-figures"]');
    const list = section.querySelector('[data-slot="arrivals-list"]');

    expect(within(section).getByText("18 unidades publicadas")).toBeTruthy();
    expect(
      figures?.querySelector('[data-slot="stock-count"]')?.textContent,
    ).toBe("18 unidades publicadas");
    expect(
      figures?.querySelector('[data-slot="stock-price"]')?.textContent,
    ).toBe(formatPrice(38000000, "ARS"));
    expect(figures?.textContent).toContain("La más accesible");

    expect(figures?.compareDocumentPosition(list as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("says one unit, in the singular, when the stock holds just one", () => {
    renderArrivals({ cars: [CARS[0]], count: 1, lowestPrice: 62000000 });

    expect(
      within(arrivalsSection()).getByText("1 unidad publicada"),
    ).toBeTruthy();
  });

  it("offers one action to the whole catalogue, below the list", () => {
    renderArrivals();

    const section = arrivalsSection();
    const list = section.querySelector('[data-slot="arrivals-list"]');
    const actions = section.querySelectorAll('[data-slot="arrivals-action"]');

    expect(actions).toHaveLength(1);

    const links = within(actions[0] as HTMLElement).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("Ver todo el stock");
    expect(links[0].getAttribute("href")).toBe("/catalogo");
    expect(list?.compareDocumentPosition(links[0])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("closes with the gap band, after the action to the whole catalogue", () => {
    renderArrivals({
      units: [
        {
          id: "car-taos",
          slug: "volkswagen-taos-2025",
          title: "Volkswagen Taos 2025",
          year: 2025,
          kilometers: 12000,
          price: 39500000,
          currency: "ARS",
        },
      ],
    });

    const section = arrivalsSection();
    const band = section.querySelector('[data-slot="gap-band"]');
    const action = section.querySelector('[data-slot="arrivals-action"]');

    expect(band).not.toBeNull();
    expect(action?.compareDocumentPosition(band as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("moves each photograph inside its own column, within a bounded travel", () => {
    renderArrivals();

    for (const row of spreads()) {
      const frame = row.querySelector('[data-slot="parallax"]') as HTMLElement;
      const plate = frame.querySelector(
        '[data-slot="parallax-plate"]',
      ) as HTMLElement;
      const image = frame.querySelector("img");
      const travel = Number(frame.dataset.travel);

      expect(frame.className).toContain("aspect-4/3");
      expect(frame.className).toContain("overflow-hidden");
      expect(Number.isFinite(travel)).toBe(true);
      expect(travel).toBeGreaterThan(0);
      expect(travel).toBeLessThan(200);
      expect(plate.style.transform).toMatch(/^translate3d\(/);
      expect(image?.className).toContain("object-cover");
      expect(image?.getAttribute("loading")).toBe("eager");
    }
  });

  it("drops the travel to zero when the visitor asks for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    renderArrivals();

    for (const row of spreads()) {
      const plate = row.querySelector(
        '[data-slot="parallax-plate"]',
      ) as HTMLElement;

      expect(plate.style.transform).toBe("");
    }
  });

  it("keeps the stock figures still when the visitor asks for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private callback: (entries: { isIntersecting: boolean }[]) => void;

        constructor(
          callback: (entries: { isIntersecting: boolean }[]) => void,
        ) {
          this.callback = callback;
        }

        observe() {
          this.callback([{ isIntersecting: true }]);
        }

        disconnect() {}
      },
    );

    renderArrivals();

    expect(
      within(arrivalsSection()).getByText("18 unidades publicadas"),
    ).toBeTruthy();
    expect(
      arrivalsSection().querySelector('[data-slot="stock-price"]')?.textContent,
    ).toBe(formatPrice(38000000, "ARS"));
  });

  it("states the count, and no price, when the stock is empty", () => {
    renderArrivals({ cars: [], count: 0, lowestPrice: null });

    const section = arrivalsSection();

    expect(within(section).getByText("0 unidades publicadas")).toBeTruthy();
    expect(section.querySelector('[data-slot="stock-price"]')).toBeNull();
    expect(section.querySelector('[data-slot="arrivals-list"]')).toBeNull();
    expect(within(section).queryAllByRole("listitem")).toHaveLength(0);
    expect(section.querySelector("img")).toBeNull();
    expect(section.textContent).not.toContain("$");
    expect(
      within(section).getByRole("link", { name: "Ver todo el stock" }),
    ).toBeTruthy();
  });
});
