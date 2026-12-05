import { ConsultForm, type ConsultUnit } from "./ConsultForm";

type ConsultSectionProps = {
  units: ConsultUnit[];
  dealerName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
};

export function ConsultSection({
  units,
  dealerName,
  phoneDisplay,
  telHref,
  whatsappHref,
}: ConsultSectionProps) {
  return (
    <section
      id="consulta"
      aria-labelledby="consulta-title"
      className="cs-section cs-section--last"
    >
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="consulta-title" className="cs-head__title">
            Consultá por tu auto
          </h2>
          <p className="cs-head__line">
            La consulta llega al vendedor por escrito y te responde por WhatsApp
            o por teléfono.
          </p>
        </div>
        <ConsultForm
          units={units}
          dealerName={dealerName}
          phoneDisplay={phoneDisplay}
          telHref={telHref}
          whatsappHref={whatsappHref}
        />
      </div>
    </section>
  );
}
