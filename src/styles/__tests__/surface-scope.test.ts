import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

const STYLES = path.resolve(__dirname, "..");
const SRC = path.resolve(__dirname, "..", "..");
const PUBLIC_CSS = path.join(STYLES, "public.css");
const TOKENS_CSS = path.join(STYLES, "tokens.css");
const BASE_CSS = path.join(STYLES, "base.css");
const PRODUCT_CSS = path.join(SRC, "app", "globals.css");

function read(file: string): string {
  return fs.readFileSync(file, "utf8");
}

function strip(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
}

function unlayered(css: string): string {
  const source = strip(css);
  let out = "";
  let cursor = 0;
  const head = /@layer[^{;]*[;{]/g;
  let match: RegExpExecArray | null;
  while ((match = head.exec(source)) !== null) {
    out += source.slice(cursor, match.index);
    if (match[0].endsWith(";")) {
      cursor = match.index + match[0].length;
      continue;
    }
    let depth = 1;
    let index = match.index + match[0].length;
    while (index < source.length && depth > 0) {
      if (source[index] === "{") depth += 1;
      else if (source[index] === "}") depth -= 1;
      index += 1;
    }
    cursor = index;
    head.lastIndex = cursor;
  }
  out += source.slice(cursor);
  return out;
}

function rulePairs(css: string): Array<{ selector: string; body: string }> {
  return [...strip(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: match[1].trim().replace(/\s+/g, " "),
    body: match[2],
  }));
}

function collectTsx(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "generated") continue;
      collectTsx(full, found);
    } else if (
      entry.isFile() &&
      (full.endsWith(".tsx") || full.endsWith(".ts"))
    ) {
      found.push(full);
    }
  }
  return found;
}

async function compile(entry: string): Promise<string> {
  const result = await postcss([tailwind()]).process(read(entry), {
    from: entry,
  });
  return result.css;
}

function rootVars(css: string): Map<string, string> {
  const vars = new Map<string, string>();
  for (const block of css.matchAll(/:root[^{]*\{([^}]*)\}/g)) {
    for (const decl of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      vars.set(decl[1], decl[2].replace(/\s+/g, " ").trim());
    }
  }
  return vars;
}

describe("the public surface stays in its scope", () => {
  let compiledPublic = "";
  let publicRoot = new Map<string, string>();
  let productRoot = new Map<string, string>();

  beforeAll(async () => {
    compiledPublic = await compile(PUBLIC_CSS);
    publicRoot = rootVars(compiledPublic);
    productRoot = rootVars(await compile(PRODUCT_CSS));
  }, 180000);

  it("declares no :root rule in its own sources", () => {
    for (const file of [TOKENS_CSS, BASE_CSS, PUBLIC_CSS]) {
      expect(strip(read(file))).not.toMatch(/(^|[}\s]):root\s*\{/);
    }
  });

  it("reads both compiled roots", () => {
    expect(publicRoot.size).toBeGreaterThan(50);
    expect(productRoot.size).toBeGreaterThan(50);
    expect(publicRoot.get("--spacing")).toBe("0.25rem");
    expect(productRoot.get("--spacing")).toBe("0.25rem");
  });

  it("shares no root key with a different value than the product sheet", () => {
    const conflicts = [...publicRoot.keys()]
      .filter((key) => publicRoot.get(key) !== `var(${key})`)
      .filter(
        (key) =>
          productRoot.has(key) && productRoot.get(key) !== publicRoot.get(key),
      )
      .map(
        (key) =>
          `${key}: public=${publicRoot.get(key)} vs product=${productRoot.get(key)}`,
      );
    expect(conflicts).toEqual([]);
  });

  it("keeps the type scale and the easings on the surface", () => {
    const scoped = strip(read(TOKENS_CSS));
    for (const declaration of [
      "--text-xs: 0.8125rem",
      "--text-lg: 1.25rem",
      "--text-xl: 1.5625rem",
      "--text-2xl: 1.953rem",
      "--text-3xl: 2.441rem",
      "--ease-out: cubic-bezier(0.16, 1, 0.3, 1)",
      "--ease-in: cubic-bezier(0.7, 0, 0.84, 0)",
      "--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)",
    ]) {
      expect(scoped).toContain(declaration);
    }
    expect(publicRoot.get("--text-xs")).not.toBe("0.8125rem");
  });

  it("references no surface-only variable at the document level", () => {
    const offenders = rulePairs(read(BASE_CSS))
      .filter((rule) => !rule.selector.includes("[data-surface"))
      .flatMap((rule) =>
        [...rule.body.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]),
      )
      .filter((name) => !publicRoot.has(name));
    expect(offenders).toEqual([]);
  });

  it("lets utilities win over element defaults", () => {
    const offenders = rulePairs(unlayered(read(BASE_CSS)))
      .filter((rule) => rule.selector !== '[data-surface="public"]')
      .filter((rule) =>
        /(^|[;\s])(color|background|background-color|background-image|border|border-color|outline|outline-color)\s*:/.test(
          rule.body,
        ),
      )
      .map((rule) => rule.selector);
    expect(offenders).toEqual([]);
  });

  it("gives the surface paint one owner", () => {
    const layout = strip(read(path.join(SRC, "app", "(public)", "layout.tsx")));
    expect(layout).toContain('data-surface="public"');
    expect(layout).toContain("bg-background");
    expect(layout).toContain("text-foreground");
    const owner = rulePairs(unlayered(read(BASE_CSS))).filter(
      (rule) => rule.selector === '[data-surface="public"]',
    );
    expect(owner.length).toBe(1);
    expect(owner[0].body).toMatch(/(^|[;\s])background\s*:/);
    expect(owner[0].body).toMatch(/(^|[;\s])color\s*:/);
  });

  it("paints no bare slot", () => {
    const offenders = rulePairs(read(BASE_CSS))
      .filter((rule) => rule.selector.includes("[data-slot]"))
      .filter((rule) => !rule.selector.includes(":has("))
      .filter((rule) =>
        /(^|[;\s])(background|background-color|background-image|overflow|overflow-x|overflow-y)\s*:/.test(
          rule.body,
        ),
      )
      .map((rule) => rule.selector);
    expect(offenders).toEqual([]);
  });

  const primitives: Array<[string, string]> = [
    ["components/public/ui/Container.tsx", "container"],
    ["components/ui/skeleton.tsx", "skeleton"],
    ["components/ui/button.tsx", "button"],
    ["components/ui/card.tsx", "card"],
    ["components/ui/input.tsx", "input"],
  ];

  for (const [file, slot] of primitives) {
    it(`leaves data-slot="${slot}" without a picture of its own`, () => {
      const source = strip(read(path.join(SRC, file)));
      expect(source).not.toMatch(/<img\b/);
      expect(source).not.toContain("next/image");
    });
  }

  it("nests no bare picture directly in a shared slot", () => {
    const offenders: string[] = [];
    for (const file of collectTsx(SRC)) {
      if (file.includes(`${path.sep}__tests__${path.sep}`)) continue;
      const source = strip(read(file));
      for (const match of source.matchAll(
        /<(Container|Card)\b[^>]*?(?<!\/)>\s*<(img|Image)\b/g,
      )) {
        offenders.push(`${path.relative(SRC, file)}: ${match[0].slice(0, 60)}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  for (const token of [
    "decoration-ember",
    "paper-2",
    "text-stone",
    "font-display",
    "font-body",
    "tracking-display",
    "border-rule",
    "bg-plate",
    "text-ink",
    "border-ink",
    "bg-paper",
  ]) {
    it(`resolves ${token} in the real compile`, () => {
      expect(compiledPublic).toContain(token);
    });
  }

  it("keeps the old utilities on their old values", () => {
    expect(compiledPublic).toMatch(/\.bg-primary\s*\{[^}]*var\(--primary\)/);
    expect(compiledPublic).toContain("text-muted-foreground");
    expect(compiledPublic).toContain("bg-card");
  });
});
