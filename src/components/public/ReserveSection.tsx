import { LeadRequestForm } from "@/components/leads";
import type { LeadContact, LeadUnitOption } from "@/components/leads";

import { FLOW_PART } from "./flow";
import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

interface ReserveSectionProps {
  units: LeadUnitOption[];
  contact: LeadContact;
}

export function ReserveSection({ units, contact }: ReserveSectionProps) {
  return (
    <section
      id="reserva"
      aria-labelledby="reserva-title"
      data-flow=""
      className="bg-paper pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div
            data-flow-part=""
            className={`min-w-0 lg:col-span-5 ${FLOW_PART}`}
          >
            <SectionIntro
              id="reserva-title"
              title="Reservar vehículo"
              description="Elegí la unidad que viste y te contactamos para coordinar la visita al salón y la forma de pago. Si no la encontrás, contanos qué buscás y seguimos el stock para avisarte."
            />
          </div>

          <div
            data-flow-part=""
            className={`min-w-0 lg:col-span-7 ${FLOW_PART}`}
          >
            <LeadRequestForm units={units} contact={contact} />
          </div>
        </div>
      </Container>
    </section>
  );
}
