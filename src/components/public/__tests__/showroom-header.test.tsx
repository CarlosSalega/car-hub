// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { SiteDefinition } from "@/site/contract";

import { ShowroomHeader } from "../ShowroomHeader";

const SITE: SiteDefinition = {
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
    hoursDisplay: ["Lun a Vie 9–18 hs"],
    social: {
      instagram: "https://www.instagram.com/autosdelsur/",
      facebook: "",
      tiktok: "",
      youtube: "",
    },
    copyrightHolder: "Sur Motor S.A.",
  },
  seo: {
    locale: "es_AR",
    pages: {
      home: { title: "Inicio", description: "Inicio" },
      catalog: { title: "Catálogo", description: "Catálogo" },
    },
  },
  assets: {
    wordmark: { src: "/logo-wordmark.png", width: 179, height: 19 },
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

function renderHeader(): HTMLElement {
  render(<ShowroomHeader site={SITE} />);

  return screen.getByRole("banner");
}

function searchForm(header: HTMLElement): HTMLElement {
  return within(header).getByRole("search");
}

describe("the showroom header", () => {
  it("carries the wordmark and the three destinations the public surface has", () => {
    const header = renderHeader();

    expect(
      within(header)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "/", "#ingresos", "/catalogo"]);

    const nav = within(header).getByRole("navigation", { name: "Principal" });

    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Inicio", "Últimos ingresos", "Catálogo"]);

    expect(
      within(header)
        .getByRole("link", { name: "Autos del Sur" })
        .getAttribute("href"),
    ).toBe("/");

    const lines = [
      ...within(header)
        .getByRole("link", { name: "Autos del Sur" })
        .querySelectorAll("span"),
    ].map((line) => line.textContent);

    expect(lines).toEqual(["Autos", "del Sur"]);
    expect(
      within(header).getByRole("link", { name: "Autos del Sur" }).className,
    ).toContain("flex-col");
  });

  it("searches the catalogue through the field the catalogue reads", () => {
    const form = searchForm(renderHeader());

    expect(form.getAttribute("action")).toBe("/catalogo");

    const field = within(form).getByRole("searchbox", {
      name: "Buscar en el catálogo",
    });
    expect(field.getAttribute("name")).toBe("q");
    expect(field.getAttribute("type")).toBe("search");
    expect(field.getAttribute("placeholder")).toBe("Marca, modelo o versión");

    const submit = within(form).getByRole("button", { name: "Buscar" });
    expect(submit.getAttribute("type")).toBe("submit");
  });

  it("is the first line of the paper: no bar, no rule, no fixed position", () => {
    const header = renderHeader();
    const html = header.innerHTML;

    expect(header.className).not.toContain("bg-");

    for (const device of [
      "fixed",
      "sticky",
      "border",
      "rounded",
      "shadow",
      "backdrop",
    ]) {
      expect(header.className, device).not.toContain(device);
      expect(html, device).not.toContain(device);
    }

    expect(html).not.toContain("bg-");
    expect(header.querySelector("hr")).toBeNull();
  });

  it("is set as type, not as a tracked upper-case label in monospace", () => {
    const html = renderHeader().innerHTML;

    for (const device of ["font-mono", "uppercase", "tracking-"]) {
      expect(html, device).not.toContain(device);
    }
  });

  it("gives every control a 36px target and fits a 320px screen", () => {
    const header = renderHeader();
    const form = searchForm(header);
    const controls = [
      within(header).getByRole("link", { name: "Autos del Sur" }),
      ...within(
        within(header).getByRole("navigation", { name: "Principal" }),
      ).getAllByRole("link"),
      within(form).getByRole("searchbox"),
      within(form).getByRole("button", { name: "Buscar" }),
    ];

    for (const control of controls) {
      expect(control.className, control.outerHTML).toContain("min-h-9");
    }

    const row = header.querySelector<HTMLElement>(
      '[data-slot="container"] > div',
    );
    expect(row?.className).toContain("flex-wrap");

    const field = within(form).getByRole("searchbox");
    const block = field.closest("form")?.parentElement;
    expect(block?.className).toContain("w-full");
    expect(header.innerHTML).not.toContain("min-w-[");
  });
});
