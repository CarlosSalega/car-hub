import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * One palette, in one file.
 *
 * The product used to carry a per-deployment brand colour: `--brand` arrived in
 * an inline style from the `Site` row, `@theme inline` mapped it into Tailwind,
 * and 61 class usages painted with it. When that mapping disappeared the classes
 * kept being written and silently generated nothing — measured in the browser, an
 * element with `bg-brand` computed `rgba(0, 0, 0, 0)`. The UI lost every accent
 * and nothing failed.
 *
 * So this guard asserts the property that makes accents work at all: the palette
 * declares a `primary` colour, maps it for Tailwind, and no component reaches for
 * a second brand variable that nothing defines.
 *
 * Comments are stripped before matching. A guard that also fails on the sentence
 * explaining the trap teaches the next reader to delete the explanation.
 */
const SRC = path.resolve(__dirname, "..");
const PALETTE = path.join(SRC, "app", "globals.css");

const CODE_EXTENSIONS = new Set([".ts", ".tsx"]);

/** `bg-brand`, `text-brand-foreground`, `ring-brand/20`, under any variant. */
const BRAND_UTILITY =
  /(?:^|[\s"'`:(-])(?:(?:[a-z-]+):)*(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow)-brand(?![\w-])/;

function code(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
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

describe("the palette is the only source of colour", () => {
  const palette = code(fs.readFileSync(PALETTE, "utf8"));

  it("declares a primary colour and maps it for Tailwind", () => {
    expect(palette).toMatch(/--primary:\s*oklch\([^)]+\)/);
    expect(palette).toMatch(/--primary-foreground:\s*oklch\([^)]+\)/);
    // Without this mapping `bg-primary` compiles to nothing, which is exactly
    // how the previous accent became invisible.
    expect(palette).toMatch(/--color-primary:\s*var\(--primary\)/);
    expect(palette).toMatch(
      /--color-primary-foreground:\s*var\(--primary-foreground\)/,
    );
  });

  it("does not declare a second brand colour anyone could paint with", () => {
    expect(palette).not.toMatch(/--brand:/);
    expect(palette).not.toMatch(/--color-brand:/);
  });

  it("is the only stylesheet: no per-deployment theme file", () => {
    expect(fs.existsSync(path.join(SRC, "site", "theme.css"))).toBe(false);
    expect(fs.existsSync(path.join(SRC, "site", "demo", "theme.css"))).toBe(
      false,
    );
  });

  it("keeps every chart series on the palette hue", () => {
    // Charts were the last place with foreign hues (red, yellow, cyan). A series
    // colour still has to be distinguishable on its own background, so the ramp
    // varies lightness and chroma and never the hue: one palette, five steps.
    const series = [...palette.matchAll(/--chart-\d:\s*oklch\(([^)]+)\)/g)].map(
      (match) => match[1].trim().split(/\s+/),
    );

    expect(series.length).toBeGreaterThanOrEqual(5);
    for (const [, , hue] of series) {
      expect(hue).toBe("265.88");
    }
  });

  it("maps every semantic colour the components paint with", () => {
    // The components write `bg-success`, `text-warning-foreground`, `bg-info` and
    // friends. A token without a `--color-*` mapping compiles to nothing, which is
    // how the brand accents vanished: no error, no colour. This is the guard.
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

  it("leaves no component painting with a brand utility", () => {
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
