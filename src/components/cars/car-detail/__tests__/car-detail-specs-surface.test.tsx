// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toSiteDefinition } from "@/lib/site/site-definition";
import type { Site } from "@generated/prisma/client";

import { CarDetailSpecs } from "../car-detail-specs";

/**
 * The spec card takes the site's corners — `rounded-xl` for the card-sized
 * surface, `rounded-lg` for the chips inside it — and every class it carries is
 * a class the palette actually defines.
 */
const site = toSiteDefinition({
  id: "site-1",
  name: "Autos del Sur",
  description: "Autos usados seleccionados.",
  phone: "+5491123456789",
  whatsappPhone: null,
  email: null,
  addressStreet: "San Martín 100",
  addressCity: "Santa Fe",
  geoLat: null,
  geoLng: null,
  mapsUrl: null,
  instagramUrl: null,
  reviewUrl: null,
  hours: null,
  brand: null,
  brandForeground: null,
  logoPath: null,
  heroPath: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
} as unknown as Site);

const car = {
  id: "car-1",
  title: "Volkswagen Taos 2025",
  slug: "volkswagen-taos-2025",
  version: "Highline 1.4 TSI",
  color: "Blanco",
  year: 2025,
  kilometers: 0,
  type: "SUV",
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  price: 39_500_000,
  currency: "ARS",
  description: "Único dueño.",
  images: [],
  status: "AVAILABLE",
  paymentMethods: ["CASH", "FINANCING"],
  brand: { name: "Volkswagen" },
  model: { name: "Taos" },
} as unknown as Parameters<typeof CarDetailSpecs>[0]["car"];

describe("the spec card", () => {
  it("rounds the card with the site's card step", () => {
    const { container } = render(<CarDetailSpecs car={car} site={site} />);
    const card = container.querySelector('[data-slot="card"]');

    expect(card?.className).toContain("rounded-xl");
    expect(card?.className).not.toContain("rounded-none");
  });

  it("rounds its chips with the small step", () => {
    const { container } = render(<CarDetailSpecs car={car} site={site} />);
    const badges = [...container.querySelectorAll('[data-slot="badge"]')];

    expect(badges.length).toBeGreaterThan(2);
    for (const badge of badges) {
      expect(badge.className).toContain("rounded-lg");
      expect(badge.className).not.toContain("rounded-none");
    }
  });

  it("keeps every label, value and price it printed before", () => {
    render(<CarDetailSpecs car={car} site={site} />);

    for (const label of ["Marca", "Modelo", "Versión", "Año", "Kilometraje"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    expect(screen.getByText("Highline 1.4 TSI")).toBeTruthy();
    expect(screen.getByText("$ 39.500.000")).toBeTruthy();
  });

  it("carries no class the palette does not define", () => {
    const { container } = render(<CarDetailSpecs car={car} site={site} />);

    for (const undefinedClass of [
      "border-line-strong",
      "bg-ground",
      "text-subtle-foreground",
    ]) {
      expect(container.innerHTML).not.toContain(undefinedClass);
    }
  });
});
