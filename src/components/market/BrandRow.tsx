interface BrandRowProps {
  brands: Array<{ id: string; name: string }>;
}

export function BrandRow({ brands }: BrandRowProps) {
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="mk-brands-title" className="mk-brands">
      <div className="mk-container">
        <h2 id="mk-brands-title">Las marcas del stock</h2>
        <ul className="mk-brand-row" aria-label="Las marcas del stock">
          {brands.map((brand) => (
            <li key={brand.id}>{brand.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
