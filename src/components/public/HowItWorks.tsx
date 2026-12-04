import Link from "next/link";

import { FLOW_PART } from "./flow";
import { RevealPassage } from "./RevealPassage";
import { Container } from "./ui/Container";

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
      data-flow=""
      className="bg-paper pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-28"
    >
      <Container>
        <h2
          id="como-funciona-title"
          data-flow-part=""
          className={`text-heading max-w-[24ch] text-balance wrap-anywhere ${FLOW_PART}`}
        >
          ¿Cómo funciona?
        </h2>

        <p
          data-flow-part=""
          className={`text-lead text-muted-foreground mt-5 max-w-[52ch] text-pretty ${FLOW_PART}`}
        >
          Los tres pasos, del usado a los papeles, y las cuatro formas de pago
          con su condición.
        </p>

        <div data-flow-part="" className={`mt-8 ${FLOW_PART}`}>
          <Link
            href={RESERVE_HREF}
            className="text-lead inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
          >
            Reservar vehículo
          </Link>
        </div>

        <ol className="mt-16 flex list-none flex-col gap-14 sm:mt-20 sm:gap-20">
          {STEPS.map((step, index) => (
            <li key={step.title} className="min-w-0">
              <RevealPassage
                index={index}
                className="grid gap-3 lg:grid-cols-12 lg:items-baseline lg:gap-8"
              >
                <h3 className="text-heading min-w-0 text-balance wrap-anywhere lg:col-span-5">
                  {step.title}
                </h3>
                <p className="text-body text-muted-foreground max-w-[52ch] text-pretty lg:col-span-6 lg:col-start-7">
                  {step.body}
                </p>
              </RevealPassage>
            </li>
          ))}
        </ol>

        <div className="mt-20 sm:mt-28">
          <h3
            data-flow-part=""
            className={`text-lead max-w-[26ch] font-semibold text-balance wrap-anywhere ${FLOW_PART}`}
          >
            Casi nadie paga la unidad entera.
          </h3>

          <dl
            data-flow-part=""
            className={`mt-10 flex flex-col gap-8 sm:gap-10 ${FLOW_PART}`}
          >
            {ROUTES.map((route) => (
              <div
                key={route.k}
                className="grid gap-2 sm:grid-cols-12 sm:gap-8"
              >
                <dt className="text-body text-muted-foreground min-w-0 sm:col-span-3">
                  {route.k}
                </dt>
                <dd className="m-0 min-w-0 sm:col-span-8 sm:col-start-5">
                  <p className="text-body font-semibold text-pretty">
                    {route.title}
                  </p>
                  <p className="text-body text-muted-foreground mt-1.5 max-w-[58ch] text-pretty">
                    {route.body}
                  </p>
                </dd>
              </div>
            ))}
          </dl>

          <p
            data-flow-part=""
            className={`text-fine text-muted-foreground mt-8 max-w-[60ch] text-pretty ${FLOW_PART}`}
          >
            Sujeto a evaluación crediticia. Montos, plazos y tasas los define
            cada banco y te los confirmamos antes de avanzar.
          </p>
        </div>
      </Container>
    </section>
  );
}
