import Link from "next/link";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const RESERVE_HREF = "#reserva";

const STEPS = [
  {
    title: "Tasamos tu usado",
    body: "Traés el vehículo al salón, lo revisamos y te decimos cuánto vale como parte de pago: autos, motos, camionetas y utilitarios. Ese valor se descuenta del precio de la unidad que te llevás.",
    link: "Contanos qué usado querés entregar",
  },
  {
    title: "El saldo lo financiás",
    body: "Lo que queda después de tu parte de pago va a crédito: +Autos con BNA, prendario o una combinación de los dos. Te mostramos la cuota por escrito antes de firmar. Montos, plazos y tasas los define cada banco según la evaluación crediticia.",
    link: "Consultá la financiación",
  },
  {
    title: "Y los papeles los resolvemos nosotros",
    body: "Verificación del automotor, informe de dominio y revisión mecánica los coordinamos desde acá. La transferencia también la hacemos nosotros: te vas con el auto y con los papeles.",
    link: "Dejanos tus datos y coordinamos",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-title"
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-24"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="como-funciona-title"
          title="¿Cómo funciona?"
          description="Del usado que entregás al crédito del saldo y los papeles, en tres pasos."
          action={
            <Link
              href={RESERVE_HREF}
              className="bg-ink text-paper hover:bg-ink-2 inline-flex h-12 shrink-0 items-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
            >
              Reservar vehículo
            </Link>
          }
        />

        <ol className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="border-ink bg-plate shadow-card flex min-w-0 flex-col gap-2 border-2 p-6"
            >
              <p className="text-stone text-sm leading-relaxed">
                Paso {index + 1}
              </p>
              <h3 className="font-body text-[1.0625rem] leading-[1.35] font-medium text-balance wrap-anywhere">
                {step.title}
              </h3>
              <p className="text-stone max-w-[42ch] text-[0.9375rem] leading-[1.65] text-pretty">
                {step.body}
              </p>
              <Link
                href={RESERVE_HREF}
                className="font-body hover:decoration-ember mt-2 inline-flex min-h-11 items-center text-sm font-medium tracking-normal underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out motion-reduce:transition-none"
              >
                {step.link}
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
