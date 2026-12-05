type BrandsProps = {
  brands: ReadonlyArray<{ id: string; name: string }>;
};

export function Brands({ brands }: BrandsProps) {
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="marcas-title" className="cs-section">
      <div className="cs-container">
        <div className="cs-brands">
          <h2 id="marcas-title" className="cs-brands__title">
            Las marcas del stock
          </h2>
          <ul className="cs-brands__names">
            {brands.map((brand) => (
              <li key={brand.id}>{brand.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
