import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const STEPS = [
  {
    title: "Tasamos tu usado el mismo día",
    body: "Traés el vehículo, lo revisamos y te decimos cuánto vale como parte de pago ahí mismo. Ese número es el que descuenta del precio de la unidad que te llevás.",
  },
  {
    title: "El saldo lo financiás",
    body: "Lo que falta después de tu parte de pago va a crédito: +Autos con BNA, prendario o una combinación. Te mostramos la cuota antes de firmar, no después.",
  },
  {
    title: "Y los papeles los resolvemos nosotros",
    body: "Verificación del automotor, informe de dominio y revisión mecánica al día. La transferencia la coordinamos nosotros: te vas con el auto y con los papeles.",
  },
] as const;

const ROUTES = [
  {
    k: "Parte de pago",
    title: "Entregás tu vehículo",
    body: "Auto, moto, camioneta o utilitario. Lo tasamos y ese valor se descuenta del precio de la unidad que te llevás.",
  },
  {
    k: "Banco Nación",
    title: "+Autos con BNA",
    body: "Préstamo personal para comprar el auto: hasta $100.000.000, de 12 a 60 cuotas, sin prenda y sin ser cliente del banco. Te acompañamos con el trámite.",
  },
  {
    k: "Prendario",
    title: "Crédito con el auto en garantía",
    body: "Tasa fija en pesos y hasta 60 meses, sobre el saldo que queda después de la parte de pago.",
  },
  {
    k: "Llave por llave",
    title: "Si tu usado cubre el valor",
    body: "Entregás y te llevás sin financiación. Coordinamos las dos transferencias y las verificaciones.",
  },
] as const;

const RESERVE_HREF = "#reserva";

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-title"
      className="bg-background pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="como-funciona-title"
          title="¿Cómo funciona?"
          description="Los tres pasos, del usado a los papeles, y las cuatro formas de pago con su condición."
          action={
            <Link
              href={RESERVE_HREF}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Reservar vehículo
            </Link>
          }
        />

        <ol className="border-border mt-8 grid border-t sm:mt-10 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="border-border flex min-w-0 flex-col gap-2 border-b py-5 md:border-r md:border-b-0 md:px-7 md:py-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
            >
              <span
                aria-hidden="true"
                className="text-primary font-mono text-[0.6875rem] tracking-[0.16em] uppercase tabular-nums"
              >
                Paso {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[1.0625rem] leading-[1.35] font-bold tracking-[-0.01em] text-balance wrap-anywhere">
                {step.title}
              </h3>
              <p className="text-muted-foreground max-w-[42ch] text-[0.9375rem] leading-[1.65] text-pretty">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-4">
            <h3 className="text-[clamp(1.25rem,1.1rem+0.6vw,1.5rem)] leading-[1.2] font-bold tracking-[-0.02em] text-balance wrap-anywhere">
              Casi nadie paga la unidad entera.
            </h3>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <dl className="border-border border-t">
              {ROUTES.map((route) => (
                <div
                  key={route.k}
                  className="border-border grid gap-1.5 border-b py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5"
                >
                  <dt className="text-primary font-mono text-[0.6875rem] tracking-[0.16em] uppercase">
                    {route.k}
                  </dt>
                  <dd className="m-0 min-w-0">
                    <p className="text-base leading-[1.35] font-bold tracking-[-0.01em] text-pretty">
                      {route.title}
                    </p>
                    <p className="text-muted-foreground mt-1.5 max-w-[58ch] text-[0.9375rem] leading-[1.65] text-pretty">
                      {route.body}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="text-muted-foreground mt-4 max-w-[60ch] text-[0.8125rem] leading-[1.6] text-pretty">
              Sujeto a evaluación crediticia. Montos, plazos y tasas los define
              cada banco y te los confirmamos antes de avanzar.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
