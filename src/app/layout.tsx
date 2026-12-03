import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Viewport } from "next";
import { Afacad, Adamina, Fira_Code } from "next/font/google";
import Script from "next/script";

import { Toaster } from "@/components/ui/sonner";
import { AttributionCapture } from "@/components/leads";
import { MetaPixelProvider } from "@/lib/meta-pixel";
import { getSiteDefinition } from "@/lib/site/current";
import { buildProductMetadata } from "@/site/product";

import "./globals.css";

/**
 * Fonts come from the community theme. The previous pair was Geist Sans and
 * Geist Mono via the `geist` package, which is no longer referenced by
 * `globals.css`; `font-serif` is new and the theme uses it.
 *
 * `Adamina` publishes a single weight, so it has to be requested explicitly.
 * `Afacad` and `Fira_Code` are variable fonts and take the whole axis range.
 */
const fontSans = Afacad({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fontSerif = Adamina({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif",
});

const fontMono = Fira_Code({
  subsets: ["latin"],
  variable: "--font-mono",
});

/**
 * The document defaults are the **product's**: `/admin` and the auth screens are
 * the product's own surfaces, and inheriting the site's identity here is what
 * used to put one business's name on every page of the deployment.
 *
 * The public pages are the site's, and each one sets its own title, description,
 * canonical and social card from the `Site` row (`buildPageMetadata`), so nothing
 * on the public site depends on this object.
 */
export const metadata = {
  ...buildProductMetadata(),
  robots: {
    index: true,
    follow: true,
  },
};

/**
 * The app has a single dark mode, so the browser is told at the document level.
 * `colorScheme` also decides how the browser paints what CSS cannot reach:
 * scrollbars, date pickers, select popups and **autofill**. It said `dark` while
 * the page was near-black; the palette is light now, so a dark scheme painted
 * autofilled fields grey-blue on a white card. It has to follow the active
 * palette, and follow the class again if a theme toggle ever lands.
 */
export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#ffffff",
};

/**
 * The row this document belongs to, exposed as `data-site`.
 *
 * Colours do **not** come from here. The palette in `globals.css` is the single
 * source of truth for the whole product: `--primary` is the accent, and the
 * components read it through Tailwind (`bg-primary`, `text-primary`,
 * `border-primary`). The `--brand` custom property these components used to read
 * was per-deployment theming, and with one site and one palette there is nothing
 * left for it to choose.
 *
 * `data-site` stays because it answers "which row is this page rendered from?"
 * while debugging, and it is cheap. It carried `data-tenant` with a slug before
 * the site moved to the root (S1).
 *
 * **An unreadable row must not take the login screen with it.** A freshly
 * `db:push`ed database has no row until `db:seed` runs, and that state has one
 * documented fix (`SITE_MISSING_MESSAGE`, which is what `getSite` throws). The
 * failure is logged and the page renders anyway, instead of a 500 on every page
 * including the one that would let an operator fix it.
 */
async function SiteScope({ children }: { children: React.ReactNode }) {
  let siteId: string;

  try {
    siteId = (await getSiteDefinition()).id;
  } catch (error) {
    console.error("[LAYOUT] No se pudo leer el sitio:", error);

    return <>{children}</>;
  }

  return <div data-site={siteId}>{children}</div>;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (
    <html lang="es-AR">
      <body
        className={`font-sans antialiased ${fontSans.variable} ${fontSerif.variable} ${fontMono.variable}`}
      >
        {pixelId ? (
          <Script
            id="meta-pixel-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${pixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
        ) : null}
        <AttributionCapture />
        <MetaPixelProvider>
          <SiteScope>{children}</SiteScope>
        </MetaPixelProvider>
        <Toaster richColors />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
