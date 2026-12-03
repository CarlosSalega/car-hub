import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The login page must not be a child of the gate that redirects to it.
 *
 * This is a structural assertion because the defect it prevents is structural.
 * `/admin/login` used to live under the layout that guards all of `/admin`: that
 * layout recognised the login page by reading the `x-pathname` header the proxy
 * injects, and redirected anything without a session to `/admin/login`. A
 * request for the login page therefore redirected to itself, and the browser
 * followed it forever — a wall of `GET /admin/login 200` in the dev log, each one
 * a 200 because the RSC response carried the redirect instead of a status code.
 *
 * The fix moved the guard onto the `(panel)` route group, which wraps every admin
 * page except `login/`. Nothing in the code prevents someone from moving it back
 * up, so this file does: it fails if the gate reappears on the segment layout, if
 * the panel layout stops guarding, or if a `login` route shows up inside the
 * guarded group.
 */
const ADMIN = path.resolve(__dirname, "..");
const SEGMENT_LAYOUT = path.join(ADMIN, "layout.tsx");
const PANEL = path.join(ADMIN, "(panel)");
const PANEL_LAYOUT = path.join(PANEL, "layout.tsx");
const LOGIN_PAGE = path.join(ADMIN, "login", "page.tsx");

function read(file: string): string {
  return fs.readFileSync(file, "utf8");
}

/**
 * Comments are stripped before asserting, because a comment that *explains* the
 * trap has to be able to name it: a guard that also fails on its own warnings
 * teaches the next reader to delete the warning.
 */
function code(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

/** Directory names under `(panel)`, so a misplaced login route is caught. */
function panelDirectories(dir: string = PANEL, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    found.push(path.relative(PANEL, path.join(dir, entry.name)));
    panelDirectories(path.join(dir, entry.name), found);
  }

  return found;
}

describe("the admin login route is outside the session gate", () => {
  it("keeps the login page where it is, next to the guarded group", () => {
    expect(fs.existsSync(LOGIN_PAGE)).toBe(true);
    expect(panelDirectories()).not.toContain("login");
  });

  it("puts the gate on the panel layout", () => {
    const source = read(PANEL_LAYOUT);

    expect(source).toContain("getSession");
    expect(source).toContain('redirect("/admin/login")');
  });

  it("leaves the segment layout unable to redirect anybody", () => {
    const source = code(read(SEGMENT_LAYOUT));

    // The two halves of the old defect: deciding who is on which page from the
    // request path, and redirecting when the answer is "not the login page".
    // `headers()` itself is allowed — it is what keeps `/admin` dynamic — but the
    // header must not be read, and nothing here may answer with a redirect.
    expect(source).not.toContain("x-pathname");
    expect(source).not.toContain("isLoginPage");
    expect(source).not.toContain("getSession");
    expect(source).not.toContain("redirect(");
  });
});
