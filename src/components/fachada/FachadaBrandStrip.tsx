interface FachadaBrandStripProps {
  brands: Array<{ id: string; name: string }>;
}

export function FachadaBrandStrip({ brands }: FachadaBrandStripProps) {
  if (brands.length === 0) return null;
  return (
    <section aria-label="Las marcas del stock" className="dt-strip">
      <ul className="dt-strip-list">
        {brands.map((brand) => (
          <li key={brand.id} className="dt-strip-item">
            {brand.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
