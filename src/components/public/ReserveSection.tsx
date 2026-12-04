import { LeadRequestForm } from "@/components/leads";
import type { LeadContact, LeadUnitOption } from "@/components/leads";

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
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-24"
    >
      <Container>
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="min-w-0 lg:col-span-5">
            <SectionIntro
              id="reserva-title"
              title="Dejanos tus datos"
              description="Si querés reservar un auto, estás buscando uno que no ves o querés consultar financiación, completá el formulario y te contactamos."
            />
          </div>

          <div className="min-w-0 lg:col-span-7">
            <LeadRequestForm units={units} contact={contact} />
          </div>
        </div>
      </Container>
    </section>
  );
}
