import {
  DEFAULT_CLOUDINARY_UPLOAD_DEFAULTS,
  buildCloudinaryUploadOptions,
} from "@/modules/image-uploads/providers/cloudinary";
import type { CloudinaryUploadDefaults } from "@/modules/image-uploads/providers/cloudinary";

import { envOverride } from "@/site/deployment";

/**
 * The folder new uploads land in when the deployment names none.
 *
 * Neutral on purpose: no project's previous name, and no client's. A deployment
 * that already stores assets under another folder sets `CLOUDINARY_FOLDER`
 * instead of editing this constant, because the orphan sweep lists the same
 * folder and would otherwise treat every earlier asset as deletable.
 */
const DEFAULT_FOLDER = "car-hub";

/**
 * The configured folder, normalised, with the neutral default behind it.
 *
 * Slashes are stripped at both ends instead of being passed through. A folder of
 * `/` is the account root, which is exactly where the sweep's prefix composition
 * stops working, and a leading slash would make `composeStorageKey` build
 * `/folder/folder/id`. All-slash input collapses to empty and therefore to the
 * default, the same way `envOverride` treats an emptied key.
 */
function resolveUploadFolder(): string {
  const configured = envOverride("CLOUDINARY_FOLDER")?.replace(
    /^\/+|\/+$/g,
    "",
  );

  return configured ? configured : DEFAULT_FOLDER;
}

/**
 * The two client-identifying upload settings, and the only place they live.
 *
 * `image-uploads` must stay deployment-agnostic, so `folder` and `tags` are
 * injected from here: the module never reads a site name, and the next
 * deployment changes them in its environment, not in the dependency.
 *
 * `folder` comes from `CLOUDINARY_FOLDER` and falls back to a neutral default.
 * An empty value counts as unset, and so does a slash-only value: `folder: ""`
 * or `folder: "/"` would place assets at the account root, where the sweep's
 * prefix composition no longer matches them.
 *
 * The tags used to carry the site's name, read from the build-time
 * `activeSite`. That was a second identity surface — one deployment's name
 * baked into the module every upload goes through — and reading the row
 * instead would mean threading an async read through an option object the
 * seed and the provider both import at module scope. The folder already
 * identifies the deployment, so the tag says what the asset *is* and nothing
 * about who it belongs to.
 */
export const CLOUDINARY_UPLOAD_DEFAULTS = {
  folder: resolveUploadFolder(),
  tags: ["vehicle"],
  // The app's image policy, not the module's: Cloudinary stores the original
  // size-optimised and in the format the browser asked for. Dropping either key
  // changes what is stored, so they stay here rather than becoming a dependency
  // default that another consumer would inherit.
  quality: "auto",
  fetchFormat: "auto",
} satisfies CloudinaryUploadDefaults;

/**
 * The option set every upload in this app sends.
 *
 * Derived from the module's builder so the security- and storage-relevant keys
 * (`resource_type`, `overwrite`, `invalidate`, `folder`, `tags`, `eager`,
 * `quality`, `fetch_format`) stay the module's decision.
 *
 * The module's defaults go in first and this deployment's on top, so the
 * effective object is the one this app has always sent — `prisma/seed` spreads
 * it verbatim.
 */
export const CLOUDINARY_UPLOAD_OPTIONS = buildCloudinaryUploadOptions({
  ...DEFAULT_CLOUDINARY_UPLOAD_DEFAULTS,
  ...CLOUDINARY_UPLOAD_DEFAULTS,
});
