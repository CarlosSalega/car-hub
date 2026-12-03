import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { whatsappHref } from "@/site/whatsapp";

/** The only split on the page: the unit on the left, the offer on the right. */

interface HeroProps {
  site: SiteDefinition;
  totalCars: number;
}

export function Hero({ site, totalCars }: HeroProps) {
  const { identity, whatsapp } = site;

  return (
    <section className="border-border grid border-b xl:grid-cols-2">
      <div className="bg-ground border-border relative min-h-[56svh] overflow-hidden border-b xl:min-h-[calc(100svh-62px)] xl:border-r xl:border-b-0">
        <Image
          src={site.assets.hero.src}
          alt={`El equipo de ${identity.name} en ${identity.address.display}`}
          width={site.assets.hero.width}
          height={site.assets.hero.height}
          sizes="(max-width: 1280px) 100vw, 50vw"
          priority
          className="absolute inset-0 h-full w-full object-cover object-[50%_42%]"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 from-45% to-transparent p-5">
          <div className="text-muted-foreground font-mono text-[11px] tracking-[0.16em] uppercase">
            <span className="whitespace-nowrap">
              <b className="text-foreground font-medium">
                El equipo de {identity.name}
              </b>
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center px-7 py-12 xl:px-14">
        <p className="text-muted-foreground mb-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] uppercase sm:gap-3 sm:text-[11px] sm:tracking-[0.16em]">
          <s
            aria-hidden="true"
            className="bg-primary block h-px w-4 shrink-0 sm:w-7"
          />
          <span className="whitespace-nowrap">
            {identity.address.locality} · {identity.address.street}
          </span>
        </p>

        <h1 className="text-[clamp(34px,3.9vw,62px)] leading-[0.96] font-black tracking-[-0.035em] text-balance">
          Vos traés lo que tenés.{" "}
          <em className="text-primary not-italic">
            Te llevás un buen negocio.
          </em>
        </h1>

        <p className="text-subtle-foreground mt-6 max-w-[46ch] text-[17px] leading-relaxed">
          Tasamos tu auto, moto o camioneta el mismo día y financiamos la
          diferencia con banco o prendario. El precio de cada unidad está
          publicado, y la verificación y la transferencia las hacemos nosotros.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href={sitePath("/catalogo")}
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-11 w-full items-center justify-center px-5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition-colors"
          >
            Mirá nuestro stock
          </Link>
          <a
            href={whatsappHref(
              whatsapp.digits,
              "Hola! Quiero tasar mi vehículo y ver qué me conviene.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line-strong hover:bg-accent flex h-11 w-full items-center justify-center border px-5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors"
          >
            Quiero tasar mi usado
          </a>
        </div>

        <dl className="border-border mt-9 grid grid-cols-3 border-t">
          {[
            { k: String(totalCars), label: "Unidades" },
            { k: "24 h", label: "Entrega" },
            { k: "60", label: "Cuotas" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`pt-4 pr-4 ${index < 2 ? "border-border border-r" : ""} ${index > 0 ? "pl-4" : ""}`}
            >
              <dd className="font-mono text-2xl font-medium tracking-tight">
                {item.k}
              </dd>
              <dt className="text-muted-foreground mt-0.5 font-mono text-[10px] tracking-[0.16em] uppercase">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>

        <a
          href={whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground mt-7 flex flex-wrap items-baseline gap-x-1.5 font-mono text-[11px] tracking-[0.16em] uppercase underline-offset-4 transition-colors hover:underline"
        >
          <span>o escribinos:</span>
          <span className="whitespace-nowrap">
            {identity.contact.phoneDisplay} →
          </span>
        </a>
      </div>
    </section>
  );
}
