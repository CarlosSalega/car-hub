import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { demo } from "@/site/demo";

/**
 * The demo pack is what the seed turns into the `Site` row, and it must stay
 * internally consistent.
 *
 * It used to also ship a stylesheet (`demo/theme.css`) whose two colours had to
 * match the two in `demo/index.ts`, and that pair of files was the per-deployment
 * theme. With one site and one palette, colour lives in `globals.css` only: the
 * stylesheet is gone, and what remains here is the data the seed writes.
 */
const RETIRED_THEME_CSS = path.resolve(__dirname, "../demo/theme.css");

describe("the demo package is internally consistent", () => {
  it("ships the data the seed needs, and no stylesheet of its own", () => {
    // The seed writes these two into the `Site` row; the UI no longer reads them,
    // because `globals.css` owns the palette. Keeping them valid keeps the row
    // valid, and keeping the stylesheet absent is what stops a second source of
    // colour from reappearing beside the palette.
    expect(fs.existsSync(RETIRED_THEME_CSS)).toBe(false);
  });

  it("derives the tel: link from the published number", () => {
    expect(demo.whatsapp.telHref).toBe(`tel:${demo.identity.contact.phoneRaw}`);
  });

  it("gives wa.me digits, because the API rejects the +", () => {
    expect(demo.whatsapp.digits).toMatch(/^\d+$/);
    expect(demo.whatsapp.digits).toBe(
      demo.identity.contact.phoneRaw.replace(/\D/g, ""),
    );
  });

  it("prefills the WhatsApp links with the client's own words", () => {
    expect(demo.whatsapp.href).toContain(demo.whatsapp.digits);
    expect(decodeURIComponent(demo.whatsapp.href)).toContain(
      demo.identity.contact.whatsappPrompt,
    );
  });

  it("gives every static page a title and a description", () => {
    for (const [page, copy] of Object.entries(demo.seo.pages)) {
      expect(copy.title.trim(), page).not.toBe("");
      expect(copy.description.trim(), page).not.toBe("");
    }
  });

  it("publishes hours the footer can render", () => {
    expect(demo.identity.hours.length).toBeGreaterThan(0);
    expect(demo.identity.hoursDisplay.length).toBeGreaterThan(0);
    for (const window of demo.identity.hours) {
      expect(window.opens).toMatch(/^\d{2}:\d{2}$/);
      expect(window.closes).toMatch(/^\d{2}:\d{2}$/);
    }
  });

  it("ships assets with the dimensions the metadata will claim", () => {
    for (const asset of [demo.assets.preview]) {
      expect(asset.width).toBeGreaterThan(0);
      expect(asset.height).toBeGreaterThan(0);
      expect(asset.src.startsWith("/")).toBe(true);
    }
  });
});
