import { describe, expect, it } from "vitest";

import { siteBasePath, sitePath } from "@/site/paths";

/**
 * The site lives at the root (S1/S5).
 *
 * There is no tenant segment to prefix and no slug to resolve, so the whole
 * contract is two pure answers. They exist — and every generated link, canonical,
 * JSON-LD `url` and admin href goes through them — so a header link, a car card
 * and a canonical tag cannot disagree about where a page lives, and so a prefix
 * cannot come back in one place without coming back in one place only.
 */
describe("siteBasePath", () => {
  it("is empty: the site is the domain root, not a slug", () => {
    expect(siteBasePath()).toBe("");
  });
});

describe("sitePath", () => {
  it("is the home for a missing path", () => {
    expect(sitePath()).toBe("/");
  });

  it("is the home for an empty path", () => {
    expect(sitePath("")).toBe("/");
  });

  it("returns a root-relative path unchanged", () => {
    expect(sitePath("/catalogo")).toBe("/catalogo");
    expect(sitePath("/autos/peugeot-208")).toBe("/autos/peugeot-208");
  });

  it("normalizes a path typed without its leading slash", () => {
    // Otherwise the link resolves relative to whatever page rendered it, which
    // is how a card on `/autos/x` ends up pointing at `/autos/autos/y`.
    expect(sitePath("catalogo")).toBe("/catalogo");
  });

  it("collapses repeated leading slashes instead of printing them", () => {
    expect(sitePath("//catalogo")).toBe("/catalogo");
  });

  it("never carries a site slug or an absolute URL", () => {
    for (const path of ["/", "/catalogo", "/autos/x", "catalogo"]) {
      const built = sitePath(path);

      expect(built.startsWith("/")).toBe(true);
      expect(built.startsWith("//")).toBe(false);
      expect(built).not.toMatch(/^https?:/);
    }
  });
});
