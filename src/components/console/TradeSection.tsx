import { TradeCalculator, type TradeUnit } from "./TradeCalculator";

type TradeSectionProps = {
  units: TradeUnit[];
  consultHref: string;
};

export function TradeSection({ units, consultHref }: TradeSectionProps) {
  return (
    <section
      id="permuta"
      aria-labelledby="permuta-title"
      className="cs-section"
    >
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="permuta-title" className="cs-head__title">
            Tu usado como parte de pago
          </h2>
          <p className="cs-head__line">
            Elegí la unidad, escribí cuánto vale el tuyo y leé lo que queda.
          </p>
        </div>
        <TradeCalculator units={units} consultHref={consultHref} />
      </div>
    </section>
  );
}
