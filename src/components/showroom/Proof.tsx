interface ProofProps {
  brands: ReadonlyArray<{ id: string; name: string }>;
}

export function Proof({ brands }: ProofProps) {
  if (brands.length === 0) return null;

  return (
    <section aria-labelledby="marcas-title" className="sr-proof">
      <div className="sr-proof__row" data-reveal>
        <h2 id="marcas-title" className="sr-proof__heading">
          Las marcas del stock
        </h2>
        <ul className="sr-proof__names">
          {brands.map((brand) => (
            <li key={brand.id}>{brand.name}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
