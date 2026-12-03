import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * No page and no component offers registration (S9).
 *
 * The panel is private: before the single-tenant conversion a sign-up created an
 * owner with no dealership, so it was harmless; in the new shape every sign-up
 * would be a `COLLABORATOR` inside the catalogue. The endpoint is closed in
 * `src/lib/auth/server.ts` (`disableSignUp`), and the other half of the guarantee
 * is that nothing in the shipped UI invites somebody to try it: no route, no
 * form, no link.
 *
 * Structural on purpose. Rendering the login page proves that one screen has no
 * button today; a walk of the shipped tree also fails if a future screen adds one
 * back, and if a `/signup` route reappears under `src/app/`.
 */
const SRC = path.resolve(__dirname, "../..");

const SCANNED_DIRECTORIES = ["app", "components"].map((name) =>
  path.join(SRC, name),
);

function collectFiles(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "__tests__") continue;
      collectFiles(full, found);
      continue;
    }

    if (entry.name.includes(".test.")) continue;

    found.push(full);
  }

  return found;
}

describe("registration is not offered anywhere", () => {
  const files = collectFiles(SCANNED_DIRECTORIES[0]).concat(
    collectFiles(SCANNED_DIRECTORIES[1]),
  );

  it("sweeps the shipped tree, so an empty result means something", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("has no route or component named after sign-up", () => {
    const signupFiles = files
      .map((file) => path.relative(SRC, file))
      .filter((relative) => /sign-?up/i.test(relative));

    expect(signupFiles).toEqual([]);
  });

  it("links to no /signup route", () => {
    const linking = files.filter((file) =>
      fs.readFileSync(file, "utf8").includes("/signup"),
    );

    expect(linking.map((file) => path.relative(SRC, file))).toEqual([]);
  });
});
