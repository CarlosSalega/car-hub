import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The upload folder is deployment configuration, not a fact about this app.
 *
 * `CLOUDINARY_UPLOAD_DEFAULTS` is a module-level constant, so the only way to
 * observe the environment it was built from is to import the module again with
 * a different environment. That is why every case resets the module registry
 * instead of importing the constant once at the top.
 *
 * The fallback matters as much as the override: an environment that never sets
 * the variable must still upload into one folder, and a key emptied on purpose
 * must not produce `folder: ""` and scatter assets at the account root.
 */
const ENV_KEY = "CLOUDINARY_FOLDER";
const ORIGINAL = process.env[ENV_KEY];

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env[ENV_KEY];
  else process.env[ENV_KEY] = ORIGINAL;

  vi.resetModules();
});

async function folderWith(value: string | undefined): Promise<string> {
  if (value === undefined) delete process.env[ENV_KEY];
  else process.env[ENV_KEY] = value;

  vi.resetModules();
  const loaded = await import("../cloudinary-config");

  return loaded.CLOUDINARY_UPLOAD_DEFAULTS.folder;
}

describe("the Cloudinary upload folder", () => {
  it("defaults to the neutral folder when the variable is unset", async () => {
    await expect(folderWith(undefined)).resolves.toBe("car-hub");
  });

  it("reads CLOUDINARY_FOLDER when it is set", async () => {
    await expect(folderWith("mi-cuenta")).resolves.toBe("mi-cuenta");
  });

  it("treats an empty value as unset", async () => {
    await expect(folderWith("   ")).resolves.toBe("car-hub");
  });

  it("strips surrounding slashes, because a path is not a folder", async () => {
    await expect(folderWith("/mi-cuenta/")).resolves.toBe("mi-cuenta");
  });

  it("treats a slash-only value as unset, never as the account root", async () => {
    await expect(folderWith("/")).resolves.toBe("car-hub");
    await expect(folderWith("///")).resolves.toBe("car-hub");
  });

  it("tags uploads with what the asset is, not who owns it", async () => {
    delete process.env[ENV_KEY];
    vi.resetModules();
    const loaded = await import("../cloudinary-config");

    // The tag used to carry the build-time site name. Identity is a database
    // row now, and a module-scope constant cannot read it: the folder names the
    // deployment, the tag names the asset.
    expect(loaded.CLOUDINARY_UPLOAD_DEFAULTS.tags).toEqual(["vehicle"]);
  });
});
