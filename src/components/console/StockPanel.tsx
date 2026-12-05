import { StockLedger } from "./StockLedger";

export type ConsoleRow = {
  id: string;
  slug: string;
  title: string;
  version: string;
  year: number;
  kilometers: number;
  fuel: string;
  price: number;
  currency: string;
  image: string;
};

type StockPanelProps = {
  rows: ConsoleRow[];
  totalCars: number;
  zeroKmCars: number;
  address: string;
  phoneDisplay: string;
  telHref: string;
  mapsUrl: string | null;
};

export function StockPanel({
  rows,
  totalCars,
  zeroKmCars,
  address,
  phoneDisplay,
  telHref,
  mapsUrl,
}: StockPanelProps) {
  const usedCars = totalCars - zeroKmCars;
  return (
    <section className="cs-stock" aria-labelledby="cs-stock-title">
      <div className="cs-container">
        <div className="cs-stock__head">
          <h2 id="cs-stock-title" className="cs-stock__title">
            El stock, en lecturas
          </h2>
          <p className="cs-stock__line">
            {totalCars} publicadas: {zeroKmCars} de 0 km, {usedCars} usadas. El
            catálogo completo sigue en su página.
          </p>
        </div>
        <StockLedger rows={rows} />
        <p className="cs-stock__more">
          <a className="cs-more" href="/catalogo">
            Abrir el catálogo completo
          </a>
        </p>
        <p className="cs-sede">
          Sede: {address}. Tel: <a href={telHref}>{phoneDisplay}</a>
          {mapsUrl ? <a href={mapsUrl}>Cómo llegar</a> : null}
        </p>
      </div>
    </section>
  );
}
