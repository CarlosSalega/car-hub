"use client";

import Link from "next/link";
import { useState } from "react";

import { FALLBACK_IMAGE } from "@/lib/constants/constants";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const HERO_IMAGE = "/hero.jpg";
const HERO_WIDTH = 1920;
const HERO_HEIGHT = 1080;

interface ShowroomHeroProps {
  totalCars: number;
}

export function ShowroomHero({ totalCars }: ShowroomHeroProps) {
  const [failed, setFailed] = useState(false);

  const description =
    totalCars === 0
      ? "Estamos cargando el stock. Escribinos y te avisamos."
      : `${totalCars} ${
          totalCars === 1 ? "unidad publicada" : "unidades publicadas"
        }: precio final y forma de pago a la vista.`;

  return (
    <section
      aria-labelledby="hero-title"
      className="border-rule bg-paper text-ink border-b"
    >
      <Container className="pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-14">
        <figure
          data-slot="hero"
          className="bg-plate border-ink shadow-card relative h-[200px] w-full overflow-hidden border-2 sm:h-[260px] lg:h-[300px]"
        >
          <img
            src={failed ? FALLBACK_IMAGE : HERO_IMAGE}
            alt="El salón con los autos del stock"
            width={HERO_WIDTH}
            height={HERO_HEIGHT}
            sizes="(max-width: 1320px) 100vw, 1320px"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onError={() => setFailed(true)}
            className="object-cover"
          />
        </figure>

        <div className="mt-6 min-w-0 sm:mt-8">
          <SectionIntro
            id="hero-title"
            titleAs="h1"
            title="Encontrá tu próximo auto"
            description={description}
            action={
              <Link
                href={sitePath("/catalogo")}
                className="font-body bg-ink text-paper hover:bg-ink-2 inline-flex h-12 items-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
              >
                Ver los autos
              </Link>
            }
          />
        </div>
      </Container>
    </section>
  );
}
