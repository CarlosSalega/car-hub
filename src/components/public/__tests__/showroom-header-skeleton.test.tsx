import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The loading skeleton is the masthead's twin.
 *
 * `loading.tsx` used to sketch the deleted `SiteHeader` — 56/68px tall, its own
 * container width, an `xl` nav row — so every navigation flashed a header of the
 * wrong height and shape. The skeleton now carries the masthead's own classes,
 * and this guard keeps them together: an edit to the header the skeleton does
 * not follow fails here instead of drifting silently in the browser.
 *
 * The classes are read from the sources, comments stripped, because the property
 * is the class strings themselves and no rendered assertion can see a height
 * without a browser.
 */
const COMPONENTS = path.resolve(__dirname, "..");
const APP = path.resolve(COMPONENTS, "..", "..", "app");

function code(file: string): string {
  return fs
    .readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^[ \t]*\/\/.*$/gm, "");
}

function component(name: string): string {
  return code(path.join(COMPONENTS, name));
}

/** The masthead and the search form it composes. */
const header = [
  component("ShowroomHeader.tsx"),
  component("mobile-header-actions.tsx"),
].join("\n");
const skeleton = component("ShowroomHeaderSkeleton.tsx");

/**
 * One entry per block the skeleton mirrors, with the classes that decide it:
 * the container, the vertical padding, the row, the wordmark's block height,
 * the search field's height and the nav row's box.
 */
const STRUCTURE: Array<[string, string[]]> = [
  ["container", ["<Container"]],
  ["vertical padding", ["pt-4", "pb-4"]],
  [
    "two-row shape",
    ["flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"],
  ],
  ["wordmark block", ["min-h-9"]],
  ["search block", ["min-w-0 sm:w-full sm:max-w-[20rem]", "h-[38px]"]],
  [
    "nav row",
    ["border-border mt-3 border-t", "-ml-2 flex flex-wrap gap-x-4 sm:gap-x-6"],
  ],
];

describe("the loading skeleton is the masthead's twin", () => {
  for (const [block, utilities] of STRUCTURE) {
    it(`shares the ${block} with the header`, () => {
      for (const utility of utilities) {
        expect(header, `the header no longer carries \`${utility}\``).toContain(
          utility,
        );
        expect(
          skeleton,
          `the skeleton does not mirror \`${utility}\``,
        ).toContain(utility);
      }
    });
  }

  it("paints with the palette and the skeleton primitive only", () => {
    expect(skeleton).toContain("<Skeleton");
    expect(skeleton).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    // Both were written, neither token exists: they painted nothing.
    expect(skeleton).not.toContain("bg-surface");
    expect(skeleton).not.toContain("border-line-strong");
  });

  it("is what `loading.tsx` renders where the header goes", () => {
    const loading = code(path.join(APP, "(public)", "loading.tsx"));

    expect(loading).toContain(
      'from "@/components/public/ShowroomHeaderSkeleton"',
    );
    expect(loading).toContain("<ShowroomHeaderSkeleton");
  });
});
