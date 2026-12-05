import { ConsultForm, type ConsultUnit } from "./ConsultForm";

interface ConsultSectionProps {
  units: ConsultUnit[];
  dealerName: string;
  whatsappHref: string;
  visitLine: string;
}

export function ConsultSection({
  units,
  dealerName,
  whatsappHref,
  visitLine,
}: ConsultSectionProps) {
  return (
    <section
      id="consulta"
      aria-labelledby="consulta-title"
      className="sr-consult"
    >
      <div className="sr-consult__grid">
        <div>
          <h2 id="consulta-title" className="sr-consult__heading" data-reveal>
            Consultá por tu auto
          </h2>
          <p className="sr-consult__sentence" data-reveal>
            Contanos qué unidad te interesa y te escribimos por WhatsApp o te
            llamamos. Sin vueltas.
          </p>
          <p className="sr-consult__alt" data-reveal>
            O <a href={whatsappHref}>escribinos por WhatsApp</a> · {visitLine}
          </p>
        </div>
        <div data-reveal>
          <ConsultForm units={units} dealerName={dealerName} />
        </div>
      </div>
    </section>
  );
}
