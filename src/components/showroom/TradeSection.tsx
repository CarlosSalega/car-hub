import { TradeCalculator, type TradeUnit } from "./TradeCalculator";

export type { TradeUnit };

interface TradeSectionProps {
  units: TradeUnit[];
  consultHref: string;
}

export function TradeSection({ units, consultHref }: TradeSectionProps) {
  return (
    <section id="permuta" aria-labelledby="permuta-title" className="sr-trade">
      <h2 id="permuta-title" className="sr-trade__heading" data-reveal>
        <span>Tu usado como parte de pago</span>
      </h2>
      <p className="sr-trade__sentence" data-reveal>
        Elegí la unidad, usada o 0 km, escribí cuánto vale tu usado y leé el
        saldo por financiar.
      </p>
      <div data-reveal>
        <TradeCalculator units={units} consultHref={consultHref} />
      </div>
    </section>
  );
}
