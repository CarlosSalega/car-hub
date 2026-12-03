import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Fails when the previous project's identity comes back.
 *
 * This repository began as a copy of a parallel project. That identity was
 * removed from the code, the tests, the configuration and the documentation, and
 * the way it comes back is never one dramatic edit: it is a fixture pasted from
 * an old branch, a Cloudinary folder typed from muscle memory, a comment
 * explaining "as it was in ...". Each of those is invisible in review because it
 * reads like history rather than like a value.
 *
 * Three deliberate exclusions, each with its own reason:
 *
 * 1. **The ODD record** (`odd/`). It documents this removal, quotes the request
 *    verbatim and has to be able to name what was removed. Excluding it keeps
 *    the record honest instead of writing around its own subject.
 * 2. **`.env*`.** Deployment configuration belongs to whoever deploys, and a
 *    test has no business reading it — it holds secrets. The README states what
 *    has to be replaced there.
 * 3. **This file.** It contains the needles by construction.
 *
 * A positive control runs before the sweep: a matcher that finds nothing because
 * it is broken looks exactly like a clean repository, so the matcher is proven
 * against a synthetic line first.
 */

const ROOT = path.resolve(__dirname, "../..");
const SELF = path.resolve(__filename);

/** Lower-case on purpose: every match in this sweep is case-insensitive. */
const NEEDLES = ["car-agency", "car agency", "caragency"] as const;

/**
 * Directories skipped wherever they appear: installed code, build output and
 * tool-owned caches that this repository does not ship.
 */
const SKIP_DIRECTORY_NAMES = new Set([
  ".agents",
  ".atl",
  ".claude",
  ".codegraph",
  ".git",
  ".next",
  "coverage",
  "node_modules",
]);

/**
 * Paths skipped for what they are, not for their name. Skipping on the name
 * alone would also skip a `src/lib/odd/` or an `app/generated/` created later,
 * which is the kind of hole a guard rots through.
 *
 * - `odd/` is the removal record: it quotes the request and has to name what was
 *   removed.
 * - `prisma/generated/` is the Prisma client, written by `prisma generate`.
 */
const SKIP_PATHS = new Set([
  path.join(ROOT, "odd"),
  path.join(ROOT, "prisma", "generated"),
]);

/** Text files only: a `.webp` cannot carry a leak, and reading every image is slow. */
const TEXT_EXTENSIONS = new Set([
  ".bash",
  ".cjs",
  ".css",
  ".csv",
  ".graphql",
  ".html",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".prisma",
  ".sh",
  ".sql",
  ".svg",
  ".toml",
  ".ts",
  ".tsx",
  ".txt",
  ".xml",
  ".yaml",
  ".yml",
]);

/** Extensionless files worth scanning; anything else is binary by omission. */
const TEXT_FILENAMES = new Set([
  ".gitignore",
  ".npmrc",
  ".prettierignore",
  ".prettierrc",
  "LICENSE",
]);

interface Finding {
  file: string;
  line: number;
  needle: string;
  text: string;
}

/** Which needles one line carries. Empty for a clean line. */
function needlesIn(line: string): string[] {
  const haystack = line.toLowerCase();
  return NEEDLES.filter((needle) => haystack.includes(needle));
}

function collectFiles(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (SKIP_DIRECTORY_NAMES.has(entry.name)) continue;
      if (SKIP_PATHS.has(full)) continue;
      collectFiles(full, found);
      continue;
    }

    if (full === SELF) continue;
    // `.env`, `.env.local`, `.env.example`: owned by whoever deploys.
    if (entry.name.startsWith(".env")) continue;
    if (entry.name.endsWith(".tsbuildinfo")) continue;

    const isText =
      TEXT_EXTENSIONS.has(path.extname(entry.name)) ||
      TEXT_FILENAMES.has(entry.name);
    if (!isText) continue;

    found.push(full);
  }

  return found;
}

function findIdentity(files: readonly string[]): Finding[] {
  const findings: Finding[] = [];

  for (const file of files) {
    fs.readFileSync(file, "utf8")
      .split("\n")
      .forEach((line, index) => {
        for (const needle of needlesIn(line)) {
          findings.push({
            file: path.relative(ROOT, file),
            line: index + 1,
            needle,
            text: line.trim().slice(0, 100),
          });
        }
      });
  }

  return findings;
}

describe("the previous project's identity does not come back", () => {
  it("matches a line that carries it, so a clean sweep means something", () => {
    expect(needlesIn(`const folder = "car-agency-app";`)).toEqual([
      "car-agency",
    ]);
    expect(needlesIn(`const handle = "caragencyapp";`)).toEqual(["caragency"]);
    expect(needlesIn('const folder = "car-hub";')).toEqual([]);
  });

  it("sweeps the repository, so a broken walk cannot pass as a clean one", () => {
    const files = collectFiles(ROOT);

    expect(files.length).toBeGreaterThan(100);
    // The walk reaches the three places a leak has actually appeared: the
    // manifest, the docs and the source tree.
    expect(files).toContain(path.join(ROOT, "package.json"));
    expect(files).toContain(path.join(ROOT, "README.md"));
    expect(files).toContain(path.join(ROOT, "src", "site", "product.ts"));
    // And it does not walk into the one directory allowed to name the identity.
    expect(files.some((file) => file.startsWith(path.join(ROOT, "odd")))).toBe(
      false,
    );
  });

  it("finds no occurrence in source, tests, configuration or documentation", () => {
    expect(findIdentity(collectFiles(ROOT))).toEqual([]);
  });
});
