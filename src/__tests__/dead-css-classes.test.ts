import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Fails when a class that no `--color-*` token backs comes back.
 *
 * Such a class paints nothing, so the markup reads as styled while the page is
 * not: it is how "the text is subtle" became full-contrast text and "a strong
 * hairline" became whatever the browser default is.
 *
 * Test files are skipped because they name these classes on purpose, to assert
 * their absence.
 */

const ROOT = path.resolve(__dirname, "../..");
const SOURCE = path.join(ROOT, "src");
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".css"]);

const DEAD_CLASSES = [
  "border-line-strong",
  "border-ground",
  "bg-ground",
  "bg-surface",
  "text-subtle-foreground",
] as const;

function isTestFile(relativePath: string): boolean {
  return (
    /\.test\.tsx?$/.test(relativePath) ||
    relativePath.split(path.sep).includes("__tests__")
  );
}

function sourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(absolute);
    return SOURCE_EXTENSIONS.has(path.extname(entry.name)) ? [absolute] : [];
  });
}

describe("dead CSS classes", () => {
  it("reads the source tree", () => {
    expect(sourceFiles(SOURCE).length).toBeGreaterThan(100);
  });

  it("names no class that a token does not back", () => {
    const offenders: string[] = [];

    for (const file of sourceFiles(SOURCE)) {
      const relative = path.relative(ROOT, file);
      if (isTestFile(relative)) continue;

      fs.readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          for (const deadClass of DEAD_CLASSES) {
            if (line.includes(deadClass)) {
              offenders.push(`${relative}:${index + 1} ${deadClass}`);
            }
          }
        });
    }

    expect(offenders).toEqual([]);
  });
});
