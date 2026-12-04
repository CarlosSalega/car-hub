// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SiteDefinition, SiteIdentity } from "@/site/contract";

import Footer from "../Footer";

const HOURS = ["Lun a Vie 9–18 hs", "Sáb 9–13 hs"];

const NETWORK_URLS = {
  instagram: "https://www.instagram.com/autosdelsur/",
  facebook: "https://www.facebook.com/autosdelsur",
  tiktok: "https://www.tiktok.com/@autosdelsur",
  youtube: "https://www.youtube.com/@autosdelsur",
};

function makeSite(overrides: Partial<SiteIdentity> = {}): SiteDefinition {
  return {
    id: "site-test",
    url: "https://autosdelsur.example",
    identity: {
      name: "Autos del Sur",
      description: "Autos usados seleccionados.",
      dealerDescription: "Concesionaria multimarcas de usados y 0 km",
      contact: {
        phoneRaw: "+5491123456789",
        phoneDisplay: "+54 9 112 345 6789",
        whatsappMessage: "Hola, quiero consultar.",
        whatsappPrompt: "¿Consultás por un auto?",
      },
      address: {
        street: "San Martín 100",
        locality: "Santa Fe",
        region: "Santa Fe",
        country: "AR",
        display: "San Martín 100, Santa Fe",
      },
      geo: { latitude: -31.61, longitude: -60.7 },
      mapsUrl: "https://maps.example.com/autos-del-sur",
      hours: [{ days: ["Monday"], opens: "09:00", closes: "18:00" }],
      hoursDisplay: HOURS,
      social: { ...NETWORK_URLS },
      copyrightHolder: "Sur Motor S.A.",
      ...overrides,
    },
    seo: {
      locale: "es_AR",
      pages: {
        home: { title: "Inicio", description: "Inicio" },
        catalog: { title: "Catálogo", description: "Catálogo" },
      },
    },
    assets: {
      wordmark: { src: "/wordmark.png", width: 179, height: 19 },
      mark: { src: "/mark.png", width: 42, height: 18 },
      hero: { src: "/hero.webp", width: 1440, height: 1920 },
      preview: { src: "/preview.webp", width: 1200, height: 630 },
      favicon: "/favicon.ico",
      appleIcon: "/apple-touch-icon.png",
    },
    whatsapp: {
      digits: "5491123456789",
      telHref: "tel:+5491123456789",
      href: "https://api.whatsapp.com/send?phone=5491123456789&text=Hola",
    },
  };
}

const SITE = makeSite();

function renderFooter(site: SiteDefinition = SITE): HTMLElement {
  render(<Footer site={site} />);
  return screen.getByRole("contentinfo");
}

function hrefsIn(element: HTMLElement): string[] {
  return within(element)
    .getAllByRole("link")
    .map((link) => link.getAttribute("href") ?? "");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("the public footer", () => {
  it("is the page's contentinfo, inside the shared container and on the page's own background", () => {
    const footer = renderFooter();

    expect(footer.tagName).toBe("FOOTER");
    expect(footer.querySelector('[data-slot="container"]')).not.toBeNull();
    expect(within(footer).queryAllByRole("heading", { level: 1 })).toHaveLength(
      0,
    );
    expect(footer.getAttribute("class") ?? "").not.toMatch(/(^|\s)bg-/);
  });

  it("closes with the site's identity and one line about the business", () => {
    const footer = renderFooter();
    const name = within(footer).getByText("Autos del Sur");

    expect(name.className).toContain("text-heading");
    expect(
      name.compareDocumentPosition(
        within(footer).getByRole("navigation", { name: "Sitio" }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      within(footer).getByText("Concesionaria multimarcas de usados y 0 km"),
    ).toBeTruthy();
    expect(
      within(footer).getByText("San Martín 100, Santa Fe").className,
    ).toContain("wrap-anywhere");
  });

  it("is set as running text: no monospace, caps, rule, box, corner or shadow", () => {
    const footer = renderFooter();
    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
    ];

    for (const device of devices) {
      expect(footer.innerHTML, device).not.toContain(device);
    }

    expect(footer.querySelectorAll("svg, img")).toHaveLength(0);

    for (const link of within(footer).getAllByRole("link")) {
      expect(link.textContent?.trim()).not.toBe("");
    }
  });

  it("links the catalogue, its zero-kilometre filter and the sections that exist", () => {
    const footer = renderFooter();

    const nav = within(footer).getByRole("navigation", { name: "Sitio" });
    const links = within(nav).getAllByRole("link");

    expect(
      links.map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Catálogo", "/catalogo"],
      ["Autos 0 km", "/catalogo?maxKm=0"],
      ["Últimos ingresos", "/#ingresos"],
      ["Reservar", "/#reserva"],
      ["¿Cómo funciona?", "/#como-funciona"],
    ]);

    expect(links.every((link) => link.className.includes("min-h-9"))).toBe(
      true,
    );
  });

  it("points at nothing that has no owner", () => {
    const footer = renderFooter();

    const hrefs = hrefsIn(footer);

    expect(hrefs.filter((href) => /#(porque|pago)/.test(href))).toEqual([]);
    expect(footer.textContent ?? "").not.toContain("Por qué elegirnos");
    expect(footer.textContent ?? "").not.toContain("Formas de pago");
  });

  it("carries the phone, WhatsApp and the directions as real links", () => {
    const footer = renderFooter();

    const phone = within(footer).getByRole("link", {
      name: "+54 9 112 345 6789",
    });
    expect(phone.getAttribute("href")).toBe("tel:+5491123456789");

    const whatsapp = within(footer).getByRole("link", { name: "WhatsApp" });
    expect(whatsapp.getAttribute("href")).toBe(
      "https://api.whatsapp.com/send?phone=5491123456789&text=Hola",
    );
    expect(whatsapp.getAttribute("target")).toBe("_blank");
    expect(whatsapp.getAttribute("rel")).toBe("noopener noreferrer");

    const directions = within(footer).getByRole("link", {
      name: "Cómo llegar",
    });
    expect(directions.getAttribute("href")).toBe(
      "https://maps.example.com/autos-del-sur",
    );
    expect(directions.getAttribute("target")).toBe("_blank");
    expect(directions.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("summarises the opening hours", () => {
    const footer = renderFooter();

    for (const line of HOURS) {
      expect(within(footer).getByText(line)).toBeTruthy();
    }
  });

  it("leaves out a contact channel the site cannot fill", () => {
    const site = makeSite({
      contact: {
        phoneRaw: "",
        phoneDisplay: "",
        whatsappMessage: "",
        whatsappPrompt: "",
      },
      hoursDisplay: [],
    });

    const footer = renderFooter({
      ...site,
      whatsapp: {
        digits: "",
        telHref: "tel:",
        href: "https://api.whatsapp.com/send?phone=&text=",
      },
    });

    const hrefs = hrefsIn(footer);

    expect(hrefs).not.toContain("tel:");
    expect(hrefs.filter((href) => href.includes("whatsapp.com"))).toEqual([]);
    for (const link of within(footer).getAllByRole("link")) {
      expect(link.textContent?.trim()).not.toBe("");
    }
  });

  it("links every network the site carries, and each one opens out", () => {
    const footer = renderFooter();

    const networks = within(
      within(footer).getByRole("list", { name: "Redes" }),
    ).getAllByRole("link");

    expect(networks.map((link) => link.textContent)).toEqual([
      "Instagram",
      "Facebook",
      "TikTok",
      "YouTube",
    ]);
    expect(networks.map((link) => link.getAttribute("href"))).toEqual([
      NETWORK_URLS.instagram,
      NETWORK_URLS.facebook,
      NETWORK_URLS.tiktok,
      NETWORK_URLS.youtube,
    ]);
    expect(networks.map((link) => link.getAttribute("target"))).toEqual(
      networks.map(() => "_blank"),
    );
    expect(networks.map((link) => link.getAttribute("rel"))).toEqual(
      networks.map(() => "noopener noreferrer"),
    );
  });

  it("renders no network for a profile the site does not carry", () => {
    const footer = renderFooter(
      makeSite({
        social: {
          instagram: NETWORK_URLS.instagram,
          youtube: NETWORK_URLS.youtube,
        },
      }),
    );

    const networks = within(
      within(footer).getByRole("list", { name: "Redes" }),
    ).getAllByRole("link");

    expect(networks.map((link) => link.textContent)).toEqual([
      "Instagram",
      "YouTube",
    ]);
    expect(within(footer).queryByText("Facebook")).toBeNull();
    expect(within(footer).queryByText("TikTok")).toBeNull();
  });

  it("renders no network links, and no dead icon, when the site has no profile", () => {
    const footer = renderFooter(makeSite({ social: {} }));

    expect(within(footer).queryByRole("list", { name: "Redes" })).toBeNull();
    expect(
      within(footer).queryByRole("link", { name: "Instagram" }),
    ).toBeNull();
  });

  it("prints the copyright line from the identity", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-04T12:00:00.000Z"));

    const footer = renderFooter();

    expect(within(footer).getByText("© 2026 Sur Motor S.A.")).toBeTruthy();
  });

  it("keeps the panel entry apart from the public links", () => {
    const footer = renderFooter();

    const admin = within(footer).getByRole("link", { name: "Acceso" });

    expect(admin.getAttribute("href")).toBe("/admin");
    expect(admin.closest("nav")).toBeNull();
    expect(
      within(within(footer).getByRole("navigation", { name: "Sitio" }))
        .queryAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).not.toContain("/admin");
  });

  it("never leaves a link without a destination", () => {
    const footer = renderFooter();

    for (const href of hrefsIn(footer)) {
      expect(href).toMatch(/^(\/|https?:\/\/|tel:)/);
    }
    expect(footer.querySelectorAll('[href="#"], [href=""]')).toHaveLength(0);
  });
});
