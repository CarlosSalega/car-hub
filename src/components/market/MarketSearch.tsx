interface MarketSearchProps {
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

export function MarketSearch({ brands, totalCars }: MarketSearchProps) {
  return (
    <form className="mk-search" method="get" action="/catalogo" role="search">
      <p className="mk-search-head">Buscar en el stock</p>
      <div className="mk-search-row">
        <p className="mk-field">
          <label htmlFor="mk-q">Marca, modelo o palabra</label>
          <input
            id="mk-q"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="Hilux, Taos, automático"
          />
        </p>
        <p className="mk-field">
          <label htmlFor="mk-brand">Marca</label>
          <select id="mk-brand" name="brand" defaultValue="">
            <option value="">Todas las marcas</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </p>
        <p className="mk-field">
          <label htmlFor="mk-maxKm">Kilómetros</label>
          <select id="mk-maxKm" name="maxKm" defaultValue="">
            {KM_STEPS.map((step) => (
              <option key={step.label} value={step.value}>
                {step.label}
              </option>
            ))}
          </select>
        </p>
        <button className="mk-action" type="submit">
          Buscar entre {totalCars} unidades
        </button>
      </div>
    </form>
  );
}
