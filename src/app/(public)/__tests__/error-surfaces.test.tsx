// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The public error surfaces (S1/S5/S7).
 *
 * An error boundary receives `error` and `reset` and nothing else: no route
 * params, and the site is not a param either — it is a row read on the server,
 * which a client boundary cannot await. What it must therefore never do is fall
 * back to the build-time demo pack, because that renders one business's phone and
 * address on a page that belongs to another deployment.
 *
 * The contract these tests pin:
 *
 * 1. Without a site, the surface renders **no chrome at all**: the message, the
 *    retry and a link home. A header naming nobody beats one naming the wrong
 *    business.
 * 2. With a site, it renders that site's own header and links back into
 *    `/catalogo`, so a caller that does hold the row never loses it.
 */

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element -- the mock stands in for next/image in jsdom
    <img src={typeof src === "string" ? src : ""} alt={alt} />
  ),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/autos",
}));

import type { Site } from "@generated/prisma/client";

import { PublicQueryError } from "@/components/public-query-error";
import { toSiteDefinition } from "@/lib/site/site-definition";
import { demo } from "@/site/demo";

import AutosError from "../autos/error";
import CarDetailError from "../autos/[slug]/error";

/** A site that is not the demo pack, so "which one rendered" is visible. */
const SITE_ROW = {
  id: "site-1",
  name: "Concesionaria del Sur",
  description: "Autos usados seleccionados.",
  phone: "+5491123456789",
  whatsappPhone: null,
  email: "ventas@example.com",
  addressStreet: "Av. Siempreviva 742",
  addressCity: "Springfield",
  geoLat: -34.6,
  geoLng: -58.4,
  mapsUrl: "https://maps.example.com/sur",
  instagramUrl: null,
  reviewUrl: null,
  hours: [],
  brand: "#ff5500",
  brandForeground: "#101010",
  logoPath: null,
  heroPath: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
} as unknown as Site;

/** Everything the demo pack prints, which an error surface must not. */
const DEMO_IDENTITY = [
  demo.identity.name,
  demo.identity.contact.phoneDisplay,
  demo.identity.contact.phoneRaw,
  demo.identity.address.street,
  demo.identity.address.display,
];

function bodyText(): string {
  return document.body.textContent ?? "";
}

beforeEach(() => {
  // The boundaries log the failure they caught; that is the point of them, and
  // it is not what this file asserts.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("a public error boundary, which cannot know the site", () => {
  it("names no business, least of all the demo pack's", () => {
    render(<AutosError error={new Error("query failed")} reset={vi.fn()} />);

    const text = bodyText();
    for (const identity of DEMO_IDENTITY) {
      if (!identity) continue;
      expect(text).not.toContain(identity);
    }

    // No header and no footer: the neutral shell is the honest default.
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });

  it("offers the way out it can address: the site's own home", () => {
    render(<AutosError error={new Error("query failed")} reset={vi.fn()} />);

    // `Button` renders the anchor it is given and keeps `role="button"` on it,
    // so the href is the assertion that matters.
    expect(
      screen
        .getByRole("button", { name: /volver al inicio/i })
        .getAttribute("href"),
    ).toBe("/");
    // `/catalogo` exists at the root now, but this boundary cannot claim it
    // without the site that owns it.
    expect(
      screen.queryByRole("button", { name: /volver al catálogo/i }),
    ).toBeNull();
  });

  it("still retries, which is the one action that needs no identity", async () => {
    const reset = vi.fn();
    render(<CarDetailError error={new Error("query failed")} reset={reset} />);

    const text = bodyText();
    for (const identity of DEMO_IDENTITY) {
      if (!identity) continue;
      expect(text).not.toContain(identity);
    }

    await userEvent.click(
      screen.getByRole("button", { name: /volver a intentar/i }),
    );
    expect(reset).toHaveBeenCalledTimes(1);
  });
});

describe("a public error surface whose caller knows the site", () => {
  it("renders that site and links back into its catalogue", () => {
    const site = toSiteDefinition(SITE_ROW);
    render(<PublicQueryError reset={vi.fn()} site={site} />);

    expect(bodyText()).toContain("Concesionaria del Sur");
    // `Button` renders the anchor it is given (base-ui keeps `role="button"` on
    // it), so the href is the assertion that matters: it points at the root
    // catalogue, with no slug in front of it.
    expect(
      screen
        .getByRole("button", { name: /volver al catálogo/i })
        .getAttribute("href"),
    ).toBe("/catalogo");

    // The demo pack is not what a known site falls back to either.
    for (const identity of DEMO_IDENTITY) {
      if (!identity) continue;
      expect(bodyText()).not.toContain(identity);
    }
  });
});
