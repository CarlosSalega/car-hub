/** @type {import('next').NextConfig} */

const isProduction = process.env.NODE_ENV === "production";

const nextConfig = {
  /**
   * No `env` block any more, and that is the decision (S6).
   *
   * It existed to inline `SITE_SLUG`, which told the build which client package
   * to serve. The site is a row now (`src/lib/site/current.ts`), so no
   * environment variable chooses it and nothing has to be inlined into the
   * browser bundle on both sides of the build.
   */

  /**
   * No `redirects()` any more, and that is the decision (T7).
   *
   * This config used to redirect `/autos` -> `/catalogo`, which was right when a
   * deployment served one dealership at the domain root. The catalogue now lives
   * at `/catalogo` (S1), so the old destination is the page itself and a bare
   * `/autos` has no target: any destination this file picked would be a guess,
   * and redirecting a stranger's bookmark to a page they did not ask for is not
   * an improvement.
   *
   * Removal is honest because those URLs were never a published contract: the
   * route restructure is part of this pivot, and the repo is public without ever
   * having advertised `/autos` as a stable API. If a real deployment turns out to
   * have indexed URLs, the fix is a per-deployment redirect at the host, where
   * the old path is known.
   */
  async headers() {
    return [
      // No rule for `/_next/static/:path*`, and that is a measured decision.
      //
      // This config had one for a long time and it never did anything:
      // `headers()` does not apply to `/_next/static`, because Next serves those
      // files from a static handler that bypasses config headers. Measured
      // against `next start` with the old rule in place, a hashed chunk came
      // back as `max-age=3600`, which is the CSS/JS rule below matching it, not
      // this one. The Next.js warning that flagged it was correct.
      //
      // Chunks are content-hashed, so `immutable` would be the right cache for
      // them. It has to come from the host or CDN, not from here.
      {
        source: "/:path*\\.(jpg|jpeg|png|webp|avif|svg|gif|ico|woff|woff2|ttf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*\\.(css|js)",
        headers: [
          {
            key: "Cache-Control",
            // Production keeps the hour: chunk names are content-hashed there.
            //
            // Development must not, and this is why the cache felt impossible to
            // shake. `next dev` names a chunk after its module, not its content,
            // so `src_app_globals_css_<id>.css` keeps the same URL across every
            // rebuild. With `max-age=3600` the browser reuses its copy for an
            // hour without asking, so editing `globals.css`, deleting `.next` and
            // restarting the server all change nothing on screen: the old sheet
            // is already local. `no-store` makes every load revalidate.
            value: isProduction
              ? "public, max-age=3600"
              : "no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },

  // `eslint: { ignoreDuringBuilds: true }` was removed. Next.js 16 dropped the
  // `eslint` config key and no longer lints during `next build`, so the option
  // had no effect and only produced an "unrecognized key" warning. Linting is
  // enforced by `pnpm lint` and by the Husky `pre-commit` hook instead.
  //
  // `typescript.ignoreBuildErrors` is still supported and is kept deliberately:
  // `next build` does not typecheck in this project, so
  // `pnpm exec tsc --noEmit` is a required separate step.
  typescript: {
    ignoreBuildErrors: true,
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
