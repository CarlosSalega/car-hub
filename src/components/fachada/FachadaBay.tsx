interface FachadaBayProps {
  siteName: string;
  addressDisplay: string;
  brands: Array<{ id: string; name: string }>;
  totalCars: number;
}

const KM_STEPS = [
  { value: "", label: "Cualquiera" },
  { value: "0", label: "0 km" },
  { value: "30000", label: "Hasta 30.000 km" },
  { value: "60000", label: "Hasta 60.000 km" },
  { value: "100000", label: "Hasta 100.000 km" },
];

export function FachadaBay({
  siteName,
  addressDisplay,
  brands,
  totalCars,
}: FachadaBayProps) {
  return (
    <section aria-label="El vano" className="dt-bay">
      <div className="dt-container">
        <div className="dt-bay-frame">
          <div className="dt-pillar" aria-hidden="true" />
          <figure className="dt-opening">
            <img
              src="/hero.jpg"
              alt={`El salón de ${siteName}`}
              width={1920}
              height={1080}
              fetchPriority="high"
            />
            <figcaption className="dt-bay-plate">
              <span>{addressDisplay}</span>
              <span>{siteName}</span>
            </figcaption>
          </figure>
          <div className="dt-pillar" aria-hidden="true" />
        </div>
        <form
          className="dt-search"
          method="get"
          action="/catalogo"
          role="search"
        >
          <p className="dt-search-head">Buscá en el stock</p>
          <div className="dt-search-row">
            <p className="dt-field">
              <label htmlFor="dt-q">Marca, modelo o palabra</label>
              <input
                id="dt-q"
                name="q"
                type="search"
                autoComplete="off"
                placeholder="Hilux, Taos, automático"
              />
            </p>
            <p className="dt-field">
              <label htmlFor="dt-brand">Marca</label>
              <select id="dt-brand" name="brand" defaultValue="">
                <option value="">Todas las marcas</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </p>
            <p className="dt-field">
              <label htmlFor="dt-maxKm">Kilómetros</label>
              <select id="dt-maxKm" name="maxKm" defaultValue="">
                {KM_STEPS.map((step) => (
                  <option key={step.label} value={step.value}>
                    {step.label}
                  </option>
                ))}
              </select>
            </p>
            <button className="dt-action" type="submit">
              Buscar entre {totalCars} unidades
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
