interface BroadsideSearchProps {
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

export function BroadsideSearch({ brands, totalCars }: BroadsideSearchProps) {
  return (
    <form className="bs-search" method="get" action="/catalogo">
      <p className="bs-search-head">El catálogo, por las buenas</p>
      <div className="bs-search-row">
        <p className="bs-field">
          <label htmlFor="bs-q">Marca, modelo o palabra</label>
          <input
            id="bs-q"
            name="q"
            type="search"
            autoComplete="off"
            placeholder="Hilux, Taos, automático"
          />
        </p>
        <p className="bs-field">
          <label htmlFor="bs-brand">Marca</label>
          <select id="bs-brand" name="brand" defaultValue="">
            <option value="">Todas las marcas</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </p>
        <p className="bs-field">
          <label htmlFor="bs-maxKm">Kilómetros</label>
          <select id="bs-maxKm" name="maxKm" defaultValue="">
            {KM_STEPS.map((step) => (
              <option key={step.label} value={step.value}>
                {step.label}
              </option>
            ))}
          </select>
        </p>
        <button className="bs-action" type="submit">
          Buscar entre {totalCars} unidades
        </button>
      </div>
    </form>
  );
}
