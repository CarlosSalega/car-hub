import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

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

const header = component("ShowroomHeader.tsx");
const skeleton = component("ShowroomHeaderSkeleton.tsx");

const STRUCTURE: Array<[string, string[]]> = [
  ["container", ["<Container"]],
  ["vertical padding", ["pt-6", "pb-2"]],
  ["one wrapping row", ["flex flex-wrap items-center gap-x-8 gap-y-3"]],
  [
    "wordmark block",
    ["inline-flex min-h-9 shrink-0 flex-col justify-center leading-none"],
  ],
  [
    "destinations row",
    ["mr-auto min-w-0", "flex flex-wrap items-center gap-x-5 gap-y-1"],
  ],
  ["search block", ["w-full min-w-0 sm:w-[18rem] sm:shrink-0"]],
  ["search row", ["flex w-full min-w-0 items-center gap-3"]],
];

describe("the loading skeleton is the header's twin", () => {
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
    expect(skeleton).not.toContain("bg-surface");
    expect(skeleton).not.toContain("border-line-strong");
  });

  it("draws no bar, no rule and no tracked label either", () => {
    for (const device of ["border", "bg-", "font-mono", "uppercase"]) {
      expect(skeleton, device).not.toContain(device);
    }
  });

  it("is what `loading.tsx` renders where the header goes", () => {
    const loading = code(path.join(APP, "loading.tsx"));

    expect(loading).toContain(
      'from "@/components/public/ShowroomHeaderSkeleton"',
    );
    expect(loading).toContain("<ShowroomHeaderSkeleton");
  });
});
