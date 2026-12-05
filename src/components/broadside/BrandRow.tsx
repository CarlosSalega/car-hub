interface BrandRowProps {
  brands: Array<{ id: string; name: string }>;
}

export function BrandRow({ brands }: BrandRowProps) {
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="marcas-title" className="bs-brands">
      <div className="bs-container">
        <h2 id="marcas-title">Las marcas del stock</h2>
        <ul>
          {brands.map((brand) => (
            <li key={brand.id}>{brand.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
