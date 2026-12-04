import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Two palettes, one per surface, and neither may map a colour that resolves to
 * nothing.
 *
 * The product used to carry a per-deployment brand colour: `--brand` arrived in
 * an inline style from the `Site` row, `@theme inline` mapped it into Tailwind,
 * and 61 class usages painted with it. When that mapping disappeared the classes
 * kept being written and silently generated nothing — measured in the browser, an
 * element with `bg-brand` computed `rgba(0, 0, 0, 0)`. The UI lost every accent
 * and nothing failed.
 *
 * That trap is now the reason this file checks two files instead of one. The
 * product palette in `app/globals.css` serves `/admin` and the auth screens; the
 * public palette in `styles/public.css` serves the landing, `/catalogo` and
 * `/autos/<slug>`. Both are read by the same shadcn components under
 * `src/components/ui`, so both have to declare and map the same semantic names —
 * a sheet that skipped one would compile those classes to nothing on its own
 * surface, silently, exactly as before.
 *
 * Comments are stripped before matching. A guard that also fails on the sentence
 * explaining the trap teaches the next reader to delete the explanation.
 */
const SRC = path.resolve(__dirname, "..");
const PRODUCT_PALETTE = path.join(SRC, "app", "globals.css");
const PUBLIC_PALETTE = path.join(SRC, "styles", "public.css");

const SHEETS = [
  ["product", PRODUCT_PALETTE],
  ["public", PUBLIC_PALETTE],
] as const;

const CODE_EXTENSIONS = new Set([".ts", ".tsx"]);

/** `bg-brand`, `text-brand-foreground`, `ring-brand/20`, under any variant. */
const BRAND_UTILITY =
  /(?:^|[\s"'`:(-])(?:(?:[a-z-]+):)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow)-brand(?![\w-])/;

function code(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
}

function declared(source: string): Set<string> {
  return new Set(
    [...source.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((match) => match[1]),
  );
}

function lightPalette(source: string): string {
  const dark = source.indexOf(".dark {");

  return dark === -1 ? source : source.slice(0, dark);
}

function colourMappings(source: string): { name: string; target: string }[] {
  return [
    ...source.matchAll(/--color-([a-z0-9-]+):\s*var\(--([a-z0-9-]+)\)/g),
  ].map((match) => ({ name: `--color-${match[1]}`, target: `--${match[2]}` }));
}

function collect(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "generated") continue;
      collect(full, found);
      continue;
    }

    if (CODE_EXTENSIONS.has(path.extname(entry.name))) found.push(full);
  }

  return found;
}

describe.each(SHEETS)(
  "the %s palette maps what it declares",
  (_surface, file) => {
    const palette = code(fs.readFileSync(file, "utf8"));

    it("declares a primary colour and maps it for Tailwind", () => {
      const light = lightPalette(palette);

      expect(light).toMatch(/--primary:\s*oklch\([^)]+\)/);
      expect(light).toMatch(/--primary-foreground:\s*oklch\([^)]+\)/);
      // Without this mapping `bg-primary` compiles to nothing, which is exactly
      // how the previous accent became invisible.
      expect(palette).toMatch(/--color-primary:\s*var\(--primary\)/);
      expect(palette).toMatch(
        /--color-primary-foreground:\s*var\(--primary-foreground\)/,
      );
    });

    it("never maps a colour to a variable it does not declare", () => {
      // The mapped side is what Tailwind reads; the declared side is what the
      // browser resolves. A sheet missing either half paints nothing.
      const colours = declared(palette);
      const unresolved = colourMappings(palette)
        .filter((mapping) => !colours.has(mapping.target))
        .map((mapping) => `${mapping.name} -> ${mapping.target}`);

      expect(unresolved).toEqual([]);
    });

    it("does not declare a second brand colour anyone could paint with", () => {
      expect(palette).not.toMatch(/--brand:/);
      expect(palette).not.toMatch(/--color-brand:/);
    });

    it("maps every semantic colour the components paint with", () => {
      // The components write `bg-success`, `text-warning-foreground`, `bg-info`
      // and friends on both surfaces. A token without a `--color-*` mapping
      // compiles to nothing, which is how the brand accents vanished: no error,
      // no colour. This is the guard.
      const semantic = [
        "success",
        "success-foreground",
        "success-muted",
        "info",
        "info-foreground",
        "warning",
        "warning-foreground",
        "destructive",
        "destructive-foreground",
      ];

      for (const name of semantic) {
        expect(palette, `--${name} is declared`).toContain(`--${name}: oklch(`);
        expect(palette, `--color-${name} maps it`).toContain(
          `--color-${name}: var(--${name})`,
        );
      }
    });
  },
);

describe("the product palette", () => {
  const palette = code(fs.readFileSync(PRODUCT_PALETTE, "utf8"));

  it("keeps every chart series on the palette hue", () => {
    // Charts were the last place with foreign hues (red, yellow, cyan). A series
    // colour still has to be distinguishable on its own background, so the ramp
    // varies lightness and chroma and never the hue: one palette, five steps.
    // The public sheet is free to choose its own hues; the panel's charts are not.
    const series = [...palette.matchAll(/--chart-\d:\s*oklch\(([^)]+)\)/g)].map(
      (match) => match[1].trim().split(/\s+/),
    );

    expect(series.length).toBeGreaterThanOrEqual(5);
    for (const [, , hue] of series) {
      expect(hue).toBe("265.88");
    }
  });

  it("is the stylesheet the panel and the auth screens import", () => {
    const admin = fs.readFileSync(
      path.join(SRC, "app", "admin", "layout.tsx"),
      "utf8",
    );
    const auth = fs.readFileSync(
      path.join(SRC, "app", "(auth)", "layout.tsx"),
      "utf8",
    );

    expect(admin).toMatch(/import\s+"(?:\.\.\/)+globals\.css"/);
    expect(auth).toMatch(/import\s+"(?:\.\.\/)+globals\.css"/);
  });
});

describe("the public palette", () => {
  it("is imported by the public layout, and the root layout imports none", () => {
    const publicLayout = fs.readFileSync(
      path.join(SRC, "app", "(public)", "layout.tsx"),
      "utf8",
    );
    const rootLayout = fs.readFileSync(
      path.join(SRC, "app", "layout.tsx"),
      "utf8",
    );

    expect(publicLayout).toContain('"@/styles/public.css"');
    // A palette imported by the root layout reaches every route, which is what
    // the split exists to avoid.
    expect(rootLayout).not.toMatch(/import\s+"[^"]*\.css"/);
  });

  it("declares its scope on every root-segment screen that paints with a token", () => {
    // The root segment has no stylesheet and no `data-surface`, so a screen that
    // lives there paints with the palette it declares itself. The 404 and the
    // loading fallback are both rendered from there: the 404 inside the root
    // layout alone, and a root-level `loading.tsx` wraps nested layouts, so the
    // public layout is exactly what it does not have.
    const tokenUtility =
      /(?:bg|text|border|from|to)-(?:background|foreground|card|primary|muted|border)\b/;

    const unscoped = fs
      .readdirSync(path.join(SRC, "app"), { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isFile() &&
          entry.name.endsWith(".tsx") &&
          entry.name !== "layout.tsx",
      )
      .map((entry) => entry.name)
      .filter((name) => {
        const source = code(
          fs.readFileSync(path.join(SRC, "app", name), "utf8"),
        );

        return (
          tokenUtility.test(source) && !/data-surface="public"/.test(source)
        );
      });

    expect(unscoped).toEqual([]);
    expect(fs.existsSync(path.join(SRC, "app", "loading.tsx"))).toBe(false);
    expect(
      fs.existsSync(path.join(SRC, "app", "(public)", "loading.tsx")),
    ).toBe(true);
  });
});

describe("no per-deployment theme file", () => {
  it("is the only place a colour is chosen", () => {
    expect(fs.existsSync(path.join(SRC, "site", "theme.css"))).toBe(false);
    expect(fs.existsSync(path.join(SRC, "site", "demo", "theme.css"))).toBe(
      false,
    );
  });
});

describe("no component paints with a brand utility", () => {
  it("leaves every class on a token the sheets declare", () => {
    const offenders = collect(SRC)
      .filter((file) => !file.includes(`${path.sep}__tests__${path.sep}`))
      .flatMap((file) =>
        code(fs.readFileSync(file, "utf8"))
          .split("\n")
          .map((line, index) => ({ file, line, index }))
          .filter((entry) => BRAND_UTILITY.test(entry.line)),
      )
      .map((entry) => `${path.relative(SRC, entry.file)}:${entry.index + 1}`);

    expect(offenders).toEqual([]);
  });
});
